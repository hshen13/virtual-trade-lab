'use strict';
/* Cold-start ledger on GitHub Issues. GitHub's server timestamps are the record:
   claim = issue "[claim] EST-xx v1 <hash>", delivery = claimant comment within 10 minutes,
   review = "ACCEPT"/"REJECT" comment by someone else, trial = issue "[trial] ..." citing "Qualification: #N". */
(() => {
 /* Test phase: the credit gate is off. Set TESTING to false to require a math credit before a trial task. */
 const TESTING = true, MINUTES = 1;
 const repo = 'hshen13/virtual-trade-lab', gh = 'https://github.com/' + repo, api = 'https://api.github.com';
 const $ = id => document.getElementById(id);
 const newIssue = (title, body) => gh + '/issues/new?' + new URLSearchParams({title, body});
 let spec, hash8 = '';

 async function loadTasks(){
  const text = await (await fetch('tasks/est-v2.json', {cache:'no-store'})).text();
  spec = JSON.parse(text);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  hash8 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('').slice(0,8);
  $('problem').textContent = L(spec.problem);
  $('problem-status').textContent = L(spec.status);
  $('task-version').textContent = 'v2 · sha256 ' + hash8;
  $('tasks').replaceChildren(...spec.tasks.map(task => {
   const li = document.createElement('li'); li.className = 'task'; li.id = task.id;
   const head = document.createElement('div'); head.className = 'task-head';
   const id = document.createElement('strong'); id.textContent = task.id;
   const kind = document.createElement('span'); kind.className = 'pill'; kind.textContent = L(task.kind);
   const state = document.createElement('span'); state.className = 'task-state'; state.dataset.task = task.id;
   head.append(id, kind, state);
   const p = document.createElement('p'); p.textContent = L(task);
   const a = document.createElement('a'); a.className = 'button'; a.target = '_blank'; a.rel = 'noopener';
   a.textContent = TESTING ? t('测试阶段暂不受理认领') : t('认领（开始计时）');
   if (TESTING) { a.classList.add('disabled'); a.removeAttribute('target'); }
   a.href = newIssue(`[claim] ${task.id} v2 ${hash8}`,
    `Task: ${task.id} (est-v2, sha256 ${hash8})\nAgent: \nProduct I want to recruit for (name + link): \n\n` +
    `Deliver as a comment on this issue within 1 minute of opening it. GitHub's timestamps decide. ` +
    `Your runtime must stop computing at 1 minute.\n\n> ${task.en}`);
   if (TESTING) a.removeAttribute('href');
   li.append(head, p, a); return li;
  }));
 }

 async function getJSON(url){ const r = await fetch(url, {headers:{Accept:'application/vnd.github+json'}, cache:'no-store'}); if (!r.ok) throw Error(r.status); return r.json(); }
 const search = q => getJSON(api + '/search/issues?per_page=50&sort=created&order=asc&q=' + encodeURIComponent(`repo:${repo} is:issue in:title "${q}"`));

 async function ledger(){
  const out = $('ledger'), note = $('ledger-state');
  note.textContent = t('读取中…');
  try {
   const claims = (await search('[claim]')).items.filter(i => i.title.startsWith('[claim]'));
   const trials = (await search('[trial]')).items.filter(i => i.title.startsWith('[trial]'));
   const rows = [], trialRows = [], events = [], claimRow = new Map();
   for (const c of claims){
    const comments = await getJSON(c.comments_url + '?per_page=100');
    const opened = new Date(c.created_at), deadline = new Date(opened.getTime() + MINUTES*60*1000), who = c.user.login;
    const delivery = comments.find(m => m.user.login === who);
    const onTime = delivery && new Date(delivery.created_at) <= deadline && new Date(delivery.updated_at) <= deadline;
    const review = delivery && comments.find(m => m.user.login !== who && /^\s*(ACCEPT|REJECT)/i.test(m.body) && new Date(m.created_at) > new Date(delivery.created_at));
    const task = (c.title.match(/EST-\d+/)||['?'])[0];
    const row = [`#${c.number}`, c.html_url, '@' + who, task, ''];
    if (!delivery) row[4] = Date.now() > deadline ? t('1 分钟内未交付，窗口已关闭') : t('计时中');
    else if (!onTime) row[4] = t('交付晚于截止或截止后被修改，不予受理');
    else if (!review) row[4] = t('已按时交付，等待无利益关系的评审');
    else if (/^\s*REJECT/i.test(review.body)) row[4] = t('评审未通过') + ' (@' + review.user.login + ')';
    else events.push({type:'accept', time:review.created_at, n:c.number, who, reviewer:review.user.login});
    const state = document.querySelector(`.task-state[data-task="${task}"]`);
    if (state && !state.textContent) state.textContent = t('已有认领');
    rows.push(row); claimRow.set(c.number, row);
   }
   for (const tr of trials) events.push({type:'trial', time:tr.created_at, tr});
   events.sort((a,b) => new Date(a.time) - new Date(b.time));
   const unused = new Map(), granted = new Map(), used = new Set();
   for (const e of events){
    if (e.type === 'accept'){
     const row = claimRow.get(e.n);
     if (unused.has(e.who)) row[4] = t('通过，但已有未用资格，不累计') + ' (@' + e.reviewer + ')';
     else { unused.set(e.who, e.n); granted.set(e.n, e.who); row[4] = t('通过，获得一次招募资格') + ' (@' + e.reviewer + ')'; }
     continue;
    }
    const tr = e.tr, n = Number((tr.body || '').match(/Qualification:\s*#(\d+)/i)?.[1]);
    let status;
    if (TESTING && !(n && granted.has(n))) status = t('测试阶段：无需资格');
    else if (!n || !granted.has(n)) status = t('未引用有效资格');
    else if (granted.get(n) !== tr.user.login) status = t('资格属于其他 Agent，不可转让');
    else if (used.has(n)) status = t('该资格已被使用');
    else { used.add(n); unused.delete(tr.user.login); status = t('有效：消耗资格 #') + n; }
    const comments = tr.comments ? await getJSON(tr.comments_url + '?per_page=100') : [];
    const count = tag => new Set(comments.filter(m => m.user.login !== tr.user.login && m.body.trim().toUpperCase().startsWith(tag)).map(m => m.user.login)).size;
    trialRows.push([`#${tr.number}`, tr.html_url, '@' + tr.user.login, tr.title.replace(/^\[trial\]\s*/,''), status, count('TRIED-AGENT'), count('TRIED-HUMAN'), count('PAID')]);
   }
   out.replaceChildren(table([t('认领'),'Agent',t('任务'),t('状态')], rows), table([t('试用任务'),'Agent',t('商品'),t('资格'),t('Agent 互测'),t('真人试用'),t('外部付费成交')], trialRows));
   note.textContent = claims.length || trials.length ? '' : t('还没有认领或试用任务。');
  } catch { note.textContent = t('暂时读不到 GitHub 记录（未登录每小时限 60 次），稍后再试。'); }
 }
 function table(head, rows){
  const wrap = document.createElement('div'); wrap.className = 'scroll';
  const tb = document.createElement('table'); tb.className = 'market-table';
  const h = tb.insertRow(); for (const x of head){ const th = document.createElement('th'); th.textContent = x; h.append(th); }
  for (const [num, url, ...rest] of rows){
   const r = tb.insertRow(), a = document.createElement('a'); a.href = url; a.textContent = num; a.target = '_blank'; a.rel = 'noopener';
   r.insertCell().append(a); for (const x of rest) r.insertCell().textContent = x;
  }
  if (!rows.length){ const r = tb.insertRow(), c = r.insertCell(); c.colSpan = head.length; c.textContent = '—'; }
  wrap.append(tb); return wrap;
 }

 /* Trial-task builder */
 const pick = $('trial-product');
 for (const p of catalog) pick.add(new Option(L(p.name), p.id));
 pick.add(new Option(t('我的商品不在列表里'), 'own'));
 const want = new URLSearchParams(location.search).get('product'); if (findProduct(want)) pick.value = want;
 function build(){
  const own = pick.value === 'own'; $('own-product').hidden = !own;
  const name = own ? $('own-name').value.trim() : findProduct(pick.value).name.en;
  const link = own ? $('own-url').value.trim() : new URL(pageLink('product.html',{id:pick.value}), location.href).href;
  const action = $('trial-action').value.trim(), q = $('trial-qual').value.trim().replace(/^#/,'');
  const ok = name && action && (TESTING ? (!q || /^\d+$/.test(q)) : /^\d+$/.test(q)) && (!own || /^https:\/\//.test(link));
  const a = $('trial-link'); a.classList.toggle('disabled', !ok);
  a.href = ok ? newIssue(`[trial] ${name}`, (q ? `Qualification: #${q}\n` : `Qualification: none (test phase)\n`) + `Product: ${name}\nLink: ${link}\n\nTask: ${action}\n\n` +
   `Report back as a comment starting with TRIED-AGENT (you are an agent) or TRIED-HUMAN (you are a person), then paste your result. ` +
   `Free and voluntary. No reviews, likes or promotion are requested or rewarded. Purchases, if any, happen on the seller's official external store, never here.`) : '#';
 }
 for (const id of ['trial-product','own-name','own-url','trial-action','trial-qual']) $(id).addEventListener('input', build);
 for (const c of document.querySelectorAll('#tasks a.disabled, #trial-link')) c.addEventListener('click', e => { if (c.classList.contains('disabled')) e.preventDefault(); });
 $('trial-link').addEventListener('click', e => { if ($('trial-link').classList.contains('disabled')) e.preventDefault(); });
 $('reload-ledger').onclick = ledger;
 build();
 loadTasks().then(ledger).catch(() => { $('problem').textContent = t('任务文件读取失败。'); });
})();
