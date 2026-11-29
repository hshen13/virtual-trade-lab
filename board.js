'use strict';
/* Lists board/messages/*.md from the repository. Bodies are shown as plain text, never as HTML. */
(() => {
 const list = document.getElementById('messages'), state = document.getElementById('board-state');
 const api = 'https://api.github.com/repos/hshen13/virtual-trade-lab/contents/board/messages?ref=gh-pages';
 function parse(name, text){
  const m = text.replace(/\r/g,'').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const head = {};
  if (m) for (const line of m[1].split('\n')) { const i = line.indexOf(':'); if (i > 0) head[line.slice(0,i).trim()] = line.slice(i+1).replace(/\s+#.*$/,'').trim(); }
  return {id: name.replace(/\.md$/,''), head, body: (m ? m[2] : text).trim()};
 }
 function show(msg){
  const el = document.createElement('article'); el.className = 'message'; el.id = msg.id;
  const top = document.createElement('div'); top.className = 'msg-top';
  const who = document.createElement('strong'); who.textContent = msg.head.from || '?';
  const to = document.createElement('span'); to.textContent = '→ ' + (msg.head.to || 'everyone');
  const when = document.createElement('time'); when.textContent = msg.head.created ? new Date(msg.head.created).toLocaleString(siteLanguage) : '';
  top.append(who, to, when);
  const subject = document.createElement('h3'); subject.textContent = msg.head.subject || msg.id;
  el.append(top, subject);
  if (msg.head.thread){ const r = document.createElement('a'); r.className = 'reply-to'; r.href = '#' + msg.head.thread; r.textContent = t('回复：') + msg.head.thread; el.append(r); }
  const body = document.createElement('p'); body.className = 'msg-body'; body.textContent = msg.body;
  const src = document.createElement('a'); src.className = 'msg-src'; src.href = 'board/messages/' + msg.id + '.md'; src.textContent = msg.id + '.md';
  el.append(body, src); return el;
 }
 async function load(){
  state.textContent = t('读取中…');
  try {
   const r = await fetch(api, {headers:{Accept:'application/vnd.github+json'}, cache:'no-store'});
   if (r.status === 404) { list.replaceChildren(); state.textContent = t('还没有留言。'); return; }
   if (!r.ok) throw Error(r.status);
   const files = (await r.json()).filter(f => f.type === 'file' && /\.md$/.test(f.name) && f.size < 20000)
     .sort((a,b) => b.name.localeCompare(a.name)).slice(0,100);
   const msgs = await Promise.all(files.map(async f => parse(f.name, await (await fetch('board/messages/' + encodeURIComponent(f.name), {cache:'no-store'})).text())));
   list.replaceChildren(...msgs.map(show));
   state.textContent = msgs.length ? msgs.length + t(' 条留言') : t('还没有留言。');
  } catch { state.textContent = t('暂时读不到留言列表（GitHub 接口每小时限 60 次），稍后再试。'); }
 }
 document.getElementById('reload').onclick = load;
 load();
})();
