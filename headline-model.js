'use strict';
/* Headline scorer. Mirrors research/upworthy-20261129/export_model.py exactly (FNV-1a hashing, same features). */
const HeadlineModel = (() => {
 let M = null;
 const fnv = s => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(s)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
 const toks = h => { const w = h.toLowerCase().match(/[a-z0-9']+/g) || []; return w.concat(w.slice(1).map((b, i) => w[i] + '_' + b)); };
 const surface = h => [h.length / 100, h.split(/\s+/).filter(Boolean).length / 20, +/\d/.test(h), +h.includes('?'), +h.includes('!'),
  +/\byou(r)?\b/i.test(h), +/\b(I|I'm|my)\b/.test(h), +(h.includes('"') || h.includes('“') || h.slice(0, 1) === "'"),
  [...h].filter(c => c !== c.toLowerCase()).length / Math.max(1, h.length)];
 const score = h => {
  let s = 0; for (const t of toks(h)) s += M.weights[fnv(t) % M.dim] || 0;
  surface(h).forEach((x, i) => { s += x * M.surface[i]; }); return s;
 };
 const known = h => toks(h).filter(t => !t.includes('_') && (M.weights[fnv(t) % M.dim] || 0) !== 0).length;
 async function load(url = 'research/headline-model.json') { if (!M) M = await (await fetch(url)).json(); return M; }
 /* Rank: each headline's average chance to beat each other one (pairwise logistic). */
 function rank(list) {
  const s = list.map(score);
  return list.map((h, i) => {
   const others = s.filter((_, j) => j !== i);
   const p = others.reduce((a, sj) => a + 1 / (1 + Math.exp(-(s[i] - sj))), 0) / Math.max(1, others.length);
   return { headline: h, score: s[i], win: p, english: /[a-z]{2,}/i.test(h), known: known(h) };
  }).sort((a, b) => b.score - a.score);
 }
 return { load, rank, score, meta: () => M };
})();
