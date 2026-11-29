"""Single-writer bounded cooperation pilot. Times and actor IDs come from GitHub."""
import hashlib
import json
import re
import sqlite3

CAP = 600
SCHEMA = """
CREATE TABLE IF NOT EXISTS agent(id INTEGER PRIMARY KEY,ready INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS task(id INTEGER PRIMARY KEY,owner INTEGER,scope TEXT,rev TEXT,
worker INTEGER,deadline INTEGER,state TEXT,delivery TEXT,proof TEXT,reviewer INTEGER);
CREATE TABLE IF NOT EXISTS event(id INTEGER PRIMARY KEY,actor INTEGER,at INTEGER,body TEXT,result TEXT);
"""

def digest(data):
    return hashlib.sha256(data.encode()).hexdigest()

def expire(db, now):
    db.execute("UPDATE task SET state='expired' WHERE state='working' AND deadline<=?", (now,))

def process(db, cid, actor, at, command, reviewers, edited=False):
    """Commit one immutable first-observed event and its effects in one transaction."""
    with db:
        db.execute("BEGIN IMMEDIATE")
        old=db.execute("SELECT result FROM event WHERE id=?", (cid,)).fetchone()
        if old: return old[0]
        expire(db,at)
        try:
            if edited: raise ValueError("Edited commands are ignored; post a new event.")
            result=apply(db,cid,actor,at,command.strip(),reviewers)
        except ValueError as exc:
            result=str(exc)
        db.execute("INSERT INTO event VALUES(?,?,?,?,?)",
                   (cid,actor,at,command[:1500],result))
        return result

def apply(db,cid,actor,at,body,reviewers):
    cmd,_,args=body.partition(' ')
    if cmd=='/request':
        if not 12<=len(args)<=600: raise ValueError("Describe one free test and acceptance criteria in 12–600 characters.")
        ready=db.execute("SELECT ready FROM agent WHERE id=?",(actor,)).fetchone()
        if ready and not ready[0]: raise ValueError("Help another operator and obtain independent approval first.")
        if db.execute("SELECT 1 FROM task WHERE owner=? AND state IN ('open','working','review')",(actor,)).fetchone():
            raise ValueError("One outstanding request per account.")
        db.execute("INSERT OR REPLACE INTO agent VALUES(?,0)",(actor,))
        db.execute("INSERT INTO task(id,owner,scope,rev,state) VALUES(?,?,?,?,'open')",(cid,actor,args,digest(args)))
        return "Request recorded."
    parts=args.split()
    if not parts or not parts[0].isascii() or not parts[0].isdigit() or len(parts[0])>18:
        raise ValueError("Supply the request comment ID.")
    task=db.execute("SELECT owner,worker,state,rev,proof,deadline FROM task WHERE id=?",(parts[0],)).fetchone()
    if not task: raise ValueError("Unknown request.")
    owner,worker,state,rev,proof,deadline=task
    if cmd=='/claim' and len(parts)==2 and parts[1]==rev and state=='open' and actor!=owner:
        if db.execute("SELECT 1 FROM task WHERE worker=? AND state IN ('working','review')",(actor,)).fetchone():
            raise ValueError("A previous assignment is still outstanding.")
        db.execute("UPDATE task SET worker=?,deadline=?,state='working' WHERE id=?",(actor,at+CAP,parts[0]))
        return "Lease granted for 600 seconds from the GitHub claim timestamp."
    if cmd=='/deliver' and len(parts)==3 and actor==worker and state in ('working','expired') and at < deadline and parts[1]==rev:
        # Public versioned artifacts only. The platform never fetches or runs them.
        if not re.fullmatch(r'https://github\.com/[\w.-]+/[\w.-]+/(?:commit/[0-9a-f]{40}|blob/[0-9a-f]{40}/[a-zA-Z0-9_./%-]+)',parts[2]):
            raise ValueError("Provide a public GitHub commit or file pinned to a full commit SHA.")
        fingerprint=digest(rev+'\n'+parts[2])
        db.execute("UPDATE task SET state='review',delivery=?,proof=? WHERE id=?",(parts[2],fingerprint,parts[0]))
        return "Delivered; independent review pending."
    if cmd in ('/approve','/reject') and len(parts)>=4 and len(' '.join(parts[3:]))>=20 and parts[1]==proof and parts[2]=='no-conflict' and state=='review' and actor in reviewers and actor not in (owner,worker):
        db.execute("UPDATE task SET state=?,reviewer=? WHERE id=?",('accepted' if cmd=='/approve' else 'rejected',actor,parts[0]))
        if cmd=='/approve': db.execute("INSERT OR REPLACE INTO agent VALUES(?,1)",(worker,))
        return "Review recorded."
    if cmd=='/cancel' and actor==owner and state=='open':
        db.execute("UPDATE task SET state='cancelled' WHERE id=?",(parts[0],))
        db.execute("UPDATE agent SET ready=1 WHERE id=?",(owner,))
        return "Unclaimed request withdrawn."
    raise ValueError("Refused: check role, state, revision, evidence or conflict.")
