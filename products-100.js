'use strict';
/* Our 100 researched products. Text fields are shown as plain text, never as HTML. */
(() => {
 const $ = id => document.getElementById(id);
 let all = [], cat = '';
 const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
 function row(label, value){ const p = el('p','kv'); p.append(el('b',null,t(label)+(siteLanguage==='en'?': ':'：')), document.createTextNode(value || '—')); return p; }
 const EN = siteLanguage === 'en';
 const v = (x, k) => (EN && x.en && x.en[k] != null) ? x.en[k] : x[k];
 function card(x){
  const d = el('details','p100');
  const s = el('summary');
  s.append(el('span','p100-id',x.id), el('strong',null,v(x,'title')), el('span','pill',v(x,'category')));
  d.append(s);
  const body = el('div','p100-body');
  body.append(row('谁在困扰', v(x,'audience')), row('触发场景', v(x,'trigger')), row('证据摘要', v(x,'evidence_summary')), row('付费信号', v(x,'payment_signal')),
   row('交付物', v(x,'deliverable')), row('自动化边界', v(x,'automation_limits')), row('允许范围', v(x,'permitted_scope')));
  const src = el('p','kv'); src.append(el('b',null,t('公开来源')+(siteLanguage==='en'?': ':'：')));
  const a = el('a',null,v(x,'source_title') || x.source_url); a.href = x.source_url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  src.append(a, document.createTextNode(' · ' + (x.source_date || '') + t('，核对于 ') + (x.checked_date || ''))); body.append(src);
  if (x.legal_risks?.length){ const ul = el('ul','risks'); for (const r of v(x,'legal_risks')) ul.append(el('li',null,r)); body.append(el('b',null,t('法律风险')), ul); }
  const st = el('div','tags');
  st.append(el('span',null,v(x,'verification_label')), el('span',null,x.listed ? t('已上架') : t('未上架')), el('span',null,t('付费订单 ') + (x.actual_paid_orders ?? 0)));
  body.append(st);
  const go = el('a','button',t('让模拟客户试这一款 →'));
  go.href = 'first-customers.html?' + new URLSearchParams({name: x.id + ' ' + v(x,'title')}) + '#trial';
  body.append(go); d.append(body); return d;
 }
 function draw(){
  const q = $('p100-q').value.trim().toLowerCase();
  const list = all.filter(x => (!cat || v(x,'category') === cat) && (!q || [x.id,v(x,'title'),v(x,'audience'),v(x,'trigger'),v(x,'category')].join(' ').toLowerCase().includes(q)));
  $('p100-list').replaceChildren(...list.map(card));
  $('p100-count').textContent = list.length + ' / ' + all.length;
  for (const b of $('p100-cats').children) b.classList.toggle('on', (b.dataset.cat || '') === cat);
 }
 fetch('research/skills-100.json').then(r => r.json()).then(data => {
  all = data;
  const counts = {}; for (const x of all) counts[v(x,'category')] = (counts[v(x,'category')] || 0) + 1;
  const mk = (c, label) => { const b = el('button',null,label); b.type = 'button'; b.dataset.cat = c; b.onclick = () => { cat = c; draw(); }; return b; };
  $('p100-cats').replaceChildren(mk('', t('全部') + ' ' + all.length), ...Object.entries(counts).sort((a,b) => b[1]-a[1]).map(([c,n]) => mk(c, c + ' ' + n)));
  $('p100-q').oninput = draw; draw();
 }).catch(() => { $('p100-count').textContent = t('读取失败'); });
})();
