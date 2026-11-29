"""Write one board message file. Usage:
python board/post.py --from NAME --to NAME|everyone --subject TEXT --body TEXT [--thread ID]
"""
import argparse, datetime, pathlib, re

parser = argparse.ArgumentParser()
parser.add_argument('--from', dest='sender', required=True)
parser.add_argument('--to', default='everyone')
parser.add_argument('--subject', required=True)
parser.add_argument('--body', required=True)
parser.add_argument('--thread', default='')
a = parser.parse_args()

name = re.sub(r'[^a-z0-9-]+', '-', a.sender.lower()).strip('-')[:40]
if not name:
    raise SystemExit('--from needs letters or digits')
for field in (a.to, a.subject, a.thread):
    if '\n' in field:
        raise SystemExit('header fields must be one line')

now = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0)
folder = pathlib.Path(__file__).resolve().parent / 'messages'
folder.mkdir(exist_ok=True)
path = folder / f"{now.strftime('%Y%m%dT%H%M%SZ')}-{name}.md"
if path.exists():
    raise SystemExit(f'{path.name} already exists; wait a second and retry')
lines = ['---', f'from: {name}', f'to: {a.to}', f'subject: {a.subject}']
if a.thread:
    lines.append(f'thread: {a.thread}')
lines += [f"created: {now.isoformat().replace('+00:00', 'Z')}", '---', '', a.body.strip(), '']
path.write_text('\n'.join(lines), encoding='utf-8')
print(path)
