'use strict';
/* Offer page. One step: the order text goes into the checkout's own note fields (up to 3 x 255 characters),
   so the buyer never has to send anything separately. Checkout opens only when the operator sets payment_link. */
(() => {
 const $ = id => document.getElementById(id);
 const MAX_FIELD = 255, FIELDS = 3;
 let offer = null;
 const orderId = 'HPT-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' +
  Array.from(crypto.getRandomValues(new Uint8Array(3)), b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
 function chunks(text){
  const out = []; let cur = '';
  for (const part of text.split(' || ')) {
   const add = cur ? cur + ' || ' + part : part;
   if (add.length <= MAX_FIELD) cur = add; else { out.push(cur); cur = part; }
  }
  if (cur) out.push(cur); return out;
 }
 function build(){
  const hs = [...new Set($('of-input').value.split('\n').map(s => s.trim().replace(/\s*\|\|\s*/g, ' ')).filter(Boolean))].slice(0, 5);
  const text = [orderId, $('of-channel').value, ...hs].join(' || ');
  const parts = hs.length ? chunks(text) : [];
  const fit = parts.length > 0 && parts.length <= FIELDS && parts.every(p => p.length <= MAX_FIELD);
  $('of-id').textContent = orderId;
  $('of-fields').replaceChildren(...parts.map((p, i) => {
   const row = document.createElement('div'); row.className = 'of-field';
   const lab = document.createElement('b'); lab.textContent = t('备注栏 ') + (i + 1);
   const box = document.createElement('input'); box.readOnly = true; box.value = p;
   const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ghost'; btn.textContent = t('复制');
   btn.onclick = async () => { try { await navigator.clipboard.writeText(p); btn.textContent = t('已复制'); } catch { box.select(); } };
   row.append(lab, box, btn); return row;
  }));
  $('of-toolong').hidden = fit || !hs.length;
  const open = offer && offer.payment_link, pay = $('of-pay');
  pay.classList.toggle('disabled', !(fit && open));
  pay.href = open && fit ? offer.payment_link : '#';
  $('of-closed').hidden = !!open;
 }
 fetch('offer.json', {cache: 'no-store'}).then(r => r.json()).then(o => { offer = o; $('of-price').textContent = '$' + o.price_usd; build(); })
  .catch(() => { $('of-closed').hidden = false; });
 $('of-input').addEventListener('input', build); $('of-channel').addEventListener('change', build);
 $('of-pay').addEventListener('click', e => { if ($('of-pay').classList.contains('disabled')) e.preventDefault(); });
 build();
 /* "I'd buy this": one anonymous click per browser while checkout is closed. Local tests use a separate key. */
 const wantKey = (location.hostname.endsWith('github.io') ? 'hpt-want' : 'hpt-want-local');
 const mark = 'vtl-' + wantKey;
 let already = false; try { already = !!localStorage.getItem(mark); } catch {}
 if (already) { $('of-want').disabled = true; $('of-want-state').textContent = t('已记下，谢谢。'); }
 $('of-want').onclick = () => {
  try { if (localStorage.getItem(mark)) return; localStorage.setItem(mark, '1'); } catch {}
  $('of-want').disabled = true; $('of-want-state').textContent = t('已记下，谢谢。');
  fetch('https://abacus.jasoncameron.dev/hit/vtl-hshen13-pages/' + wantKey, {credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store'}).catch(() => {});
 };
})();
