'use strict';
/* Shared header search + product cards + compare tray (index.html and product.html). */
const $ = id => document.getElementById(id);
if (location.hash.startsWith('#plan1=')) location.replace(pageLink('seller.html') + location.hash);

function card(p){
 const a = document.createElement('article'); a.className = 'card';
 const link = document.createElement('a'); link.href = pageLink('product.html',{id:p.id}); link.className = 'card-link';
 const img = new Image(); img.src = p.image; img.alt = ''; img.loading = 'lazy';
 const body = document.createElement('div'); body.className = 'card-body';
 const title = document.createElement('h3'); title.textContent = L(p.name);
 const price = document.createElement('div'); price.className = 'price'; price.textContent = priceText(p.price);
 const shop = document.createElement('div'); shop.className = 'shop'; shop.textContent = L(shops[p.shop]);
 const tags = document.createElement('div'); tags.className = 'tags';
 for (const tag of p.tags){ const s = document.createElement('span'); s.textContent = L(tag); tags.append(s); }
 body.append(title, price, shop, tags); link.append(img, body);
 const cmp = document.createElement('button'); cmp.type = 'button'; cmp.className = 'compare-toggle'; cmp.dataset.id = p.id;
 cmp.onclick = () => toggleCompare(p.id);
 a.append(link, cmp); return a;
}

function toggleCompare(id){
 let list = compareList();
 if (list.includes(id)) list = list.filter(x => x !== id);
 else { if (list.length >= compareMax) list.shift(); list.push(id); }
 setCompare(list); syncCompare();
}

function syncCompare(){
 const list = compareList();
 for (const b of document.querySelectorAll('.compare-toggle')){
  const on = list.includes(b.dataset.id); b.classList.toggle('on', on);
  b.textContent = on ? t('✓ 已加入对比') : t('+ 对比');
 }
 const tray = $('tray'); if (!tray) return;
 tray.hidden = list.length === 0;
 const thumbs = $('tray-items'); thumbs.replaceChildren();
 for (const id of list){ const img = new Image(); img.src = findProduct(id).image; img.alt = L(findProduct(id).name); thumbs.append(img); }
 $('tray-count').textContent = list.length + ' / ' + compareMax;
}

function openCompare(){
 const list = compareList().map(findProduct), table = $('compare-table');
 table.replaceChildren();
 const rows = [
  ['', p => { const i = new Image(); i.src = p.image; i.alt = ''; return i; }],
  [t('商品'), p => { const a = document.createElement('a'); a.href = pageLink('product.html',{id:p.id}); a.textContent = L(p.name); return a; }],
  [t('价格'), p => priceText(p.price)],
  [t('店铺'), p => L(shops[p.shop])],
  [t('分类'), p => L(categories.find(c => c.id === p.cat).name)],
  [t('配送'), p => L(p.ship)],
  [t('售后'), p => L(p.returns)],
  [t('卖点'), p => p.specs.map(L).join(' · ')]
 ];
 const cheapest = Math.min(...list.map(p => p.price));
 for (const [label, value] of rows){
  const tr = table.insertRow(); const th = document.createElement('th'); th.textContent = label; tr.append(th);
  for (const p of list){
   const td = tr.insertCell(), v = value(p); td.append(v);
   if (label === t('价格') && p.price === cheapest && list.length > 1) td.classList.add('best');
  }
 }
 $('compare').showModal();
}

for (const f of document.querySelectorAll('form.search:not(#search)')) f.onsubmit = e => { e.preventDefault(); location.href = pageLink('index.html',{q:f.q.value.trim()}); };
if ($('tray')){
 $('tray-open').onclick = openCompare;
 $('tray-clear').onclick = () => { setCompare([]); syncCompare(); };
 $('compare-close').onclick = () => $('compare').close();
}

/* Market listing */
if ($('grid')){
 const params = new URLSearchParams(location.search);
 let cat = categories.some(c => c.id === params.get('cat')) ? params.get('cat') : 'all';
 $('q').value = params.get('q') || '';
 const nav = $('cats');
 for (const c of categories){
  const b = document.createElement('button'); b.type = 'button'; b.textContent = L(c.name); b.dataset.cat = c.id;
  b.onclick = () => { cat = c.id; draw(); }; nav.append(b);
 }
 function draw(){
  const q = $('q').value.trim().toLowerCase();
  let items = catalog.filter(p => (cat === 'all' || p.cat === cat) &&
   (!q || [p.name.zh,p.name.en,shops[p.shop].zh,shops[p.shop].en,categories.find(c=>c.id===p.cat).name.zh,categories.find(c=>c.id===p.cat).name.en].join(' ').toLowerCase().includes(q)));
  const sort = $('sort').value;
  if (sort === 'low') items = [...items].sort((a,b) => a.price - b.price);
  if (sort === 'high') items = [...items].sort((a,b) => b.price - a.price);
  $('grid').replaceChildren(...items.map(card));
  $('count').textContent = items.length + t(' 件商品');
  $('empty').hidden = items.length > 0;
  for (const b of nav.children) b.classList.toggle('on', b.dataset.cat === cat);
  syncCompare();
 }
 $('search').onsubmit = e => { e.preventDefault(); draw(); };
 $('q').oninput = draw; $('sort').onchange = draw;
 draw();
}

/* Product detail */
if ($('detail')){
 const p = findProduct(new URLSearchParams(location.search).get('id')) || catalog[0];
 document.title = L(p.name) + ' · Virtual Trade Lab';
 $('d-img').src = p.image; $('d-img').alt = L(p.name);
 $('d-cat').textContent = L(categories.find(c => c.id === p.cat).name);
 $('d-cat').href = pageLink('index.html',{cat:p.cat});
 $('d-name').textContent = L(p.name);
 $('d-shop').textContent = L(shops[p.shop]);
 $('d-price').textContent = priceText(p.price);
 $('d-ship').textContent = L(p.ship);
 $('d-returns').textContent = L(p.returns);
 $('d-tags').replaceChildren(...p.tags.map(tag => { const s = document.createElement('span'); s.textContent = L(tag); return s; }));
 $('d-specs').replaceChildren(...p.specs.map(s => { const li = document.createElement('li'); li.textContent = L(s); return li; }));
 $('d-compare').dataset.id = p.id; $('d-compare').onclick = () => toggleCompare(p.id);
 $('d-seller').href = pageLink('seller.html',{product:p.id});
 $('d-fc').href = pageLink('first-customers.html',{product:p.id}) + '#trial';
 const keys = ['budget','cpc','rate','price','cost','fee','refund','returnCost','lift','fixed','hours','wage'];
 const plan = Object.fromEntries(keys.map((k,i) => [k, p.plan[i]]));
 $('c-budget').value = plan.budget; $('c-cpc').value = plan.cpc; $('c-rate').value = plan.rate;
 const est = () => {
  const b = $('c-budget').valueAsNumber, c = $('c-cpc').valueAsNumber, r = $('c-rate').valueAsNumber;
  if (!(b > 0 && c > 0 && r >= 0 && r <= 100)) { $('c-orders').textContent = $('c-profit').textContent = '—'; return; }
  const v = forecast({...plan, budget:b, cpc:c, rate:r});
  $('c-orders').textContent = v.orders.toFixed(1) + ' ' + t('单，其中广告新增') + ' ' + v.incrementalOrders.toFixed(1);
  $('c-profit').textContent = priceText(Math.round(v.profit*100)/100);
  $('c-profit').parentElement.classList.toggle('loss', v.profit < 0);
 };
 for (const id of ['c-budget','c-cpc','c-rate']) $(id).oninput = est;
 est();
 const related = catalog.filter(x => x.id !== p.id && (x.cat === p.cat || x.shop === p.shop));
 const more = related.length ? related : catalog.filter(x => x.id !== p.id).slice(0,4);
 $('related').replaceChildren(...more.slice(0,4).map(card));
 syncCompare();
}
