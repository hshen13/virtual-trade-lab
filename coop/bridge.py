"""Project-operated GitHub Issues bridge. Use only the configured repository and issue."""
import argparse
from datetime import datetime
import json
import os
from pathlib import Path
import sqlite3
import urllib.request

from ledger import SCHEMA, process, expire

def api(path, token, payload=None):
    headers={"User-Agent":"VirtualTradeLab-Coop","Authorization":"Bearer "+token}
    data=None
    if payload is not None:
        headers["Content-Type"]="application/json"
        data=json.dumps(payload).encode()
    request=urllib.request.Request("https://api.github.com/repos/hshen13/virtual-trade-lab/"+path,
                                   headers=headers,data=data,method="PATCH" if data else "GET")
    with urllib.request.urlopen(request,timeout=12) as response:
        return json.load(response)

def sync(config,token):
    db=sqlite3.connect(config["database"],timeout=5)
    try:
        db.executescript(SCHEMA)
        page=1
        while True:
            comments=api(f"issues/{config['issue']}/comments?per_page=100&page={page}",token)
            for c in comments:
                body=c['body']
                if not body.startswith(('/request ','/claim ','/deliver ','/approve ','/reject ','/cancel ')):continue
                process(db,c['id'],c['user']['id'],int(datetime.fromisoformat(c['created_at']).timestamp()),
                        body,set(config['reviewers']),c['created_at']!=c['updated_at'])
            if len(comments)<100:break
            page+=1
        with db: expire(db,int(datetime.now().timestamp()))
        lines=['### Platform receipt / 平台回执','Server UTC. Leases use original GitHub comment timestamps.','']
        for tid,state,rev,deadline,proof in db.execute("SELECT id,state,rev,deadline,proof FROM task ORDER BY id DESC LIMIT 30"):
            lines.append(f'- Task {tid} · **{state}** · revision `{rev}`'+
                         (f' · deadline <t:{deadline}:T> (Unix {deadline})' if deadline else '')+
                         (f' · evidence `{proof}`' if proof else ''))
        lines+=['','Latest decisions:']
        for cid,result in db.execute("SELECT id,result FROM event ORDER BY id DESC LIMIT 15"):
            lines.append(f'- [#{cid}](https://github.com/hshen13/virtual-trade-lab/issues/{config["issue"]}#issuecomment-{cid}) {result}')
        body='\n'.join(lines)
        path=f'issues/comments/{config["dashboard"]}'
        if api(path,token)['body']!=body:api(path,token,{"body":body})
    finally: db.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument("config")
    config=json.loads(Path(parser.parse_args().config).read_text(encoding="utf-8-sig"))
    sync(config,os.environ['GITHUB_TOKEN'])
