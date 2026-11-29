'use strict';
(() => {
 const $ = id => document.getElementById(id);
 const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
 HeadlineModel.load().then(() => { $('pt-run').disabled = false; $('pt-state').textContent = ''; })
  .catch(() => { $('pt-state').textContent = t('模型加载失败'); });
 $('pt-run').onclick = () => {
  const list = [...new Set($('pt-input').value.split('\n').map(s => s.trim()).filter(Boolean))].slice(0, 10);
  if (list.length < 2) { $('pt-state').textContent = t('至少输入两个标题，每行一个。'); return; }
  $('pt-state').textContent = '';
  const ranked = HeadlineModel.rank(list);
  const ol = el('ol', 'pt-list');
  ranked.forEach((r, i) => {
   const li = el('li', i === 0 ? 'top' : '');
   li.append(el('span', 'pt-h', r.headline), el('span', 'pill', Math.round(r.win * 100) + '%'));
   if (!r.english) li.append(el('small', 'warn', t('非英文：模型无法判断')));
   else if (r.known < 2) li.append(el('small', 'warn', t('词汇陌生：结果不可靠')));
   ol.append(li);
  });
  $('pt-out').replaceChildren(el('p', 'small-note', t('百分比 = 和其他每个候选比，被更多人点击的平均概率。')), ol);
 };
})();
