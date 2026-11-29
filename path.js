'use strict';
/* Our path: timeline of results and 264 lessons. Plain text only. */
(() => {
 const $ = id => document.getElementById(id);
 const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
 const EN = siteLanguage === 'en';
 if (EN) for (const a of document.querySelectorAll('a[href="research/pitfalls.md"]')) a.href = 'research/pitfalls.en.md';
 fetch('research/timeline.json').then(r => r.json()).then(items => {
  $('timeline').replaceChildren(...items.map(x => { const li = el('li'); li.append(el('time',null,x.date), el('p',null,EN && x.en ? x.en : x.text)); return li; }));
 }).catch(() => { $('timeline').textContent = t('读取失败'); });
 let lessons = [];
 const draw = () => {
  const q = $('lesson-q').value.trim().toLowerCase();
  const list = lessons.filter(x => !q || ((EN && x.en) ? x.en : x.text).toLowerCase().includes(q));
  $('lessons').replaceChildren(...list.map(x => { const li = el('li'); li.append(el('span','n',String(x.n)), el('span',null,EN && x.en ? x.en : x.text)); return li; }));
  $('lesson-count').textContent = list.length + ' / ' + lessons.length;
 };
 fetch('research/lessons.json').then(r => r.json()).then(items => { lessons = items; $('lesson-q').oninput = draw; draw(); })
  .catch(() => { $('lesson-count').textContent = t('读取失败'); });
})();
