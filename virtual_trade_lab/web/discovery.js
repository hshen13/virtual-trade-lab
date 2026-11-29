'use strict';
(() => {
 const el=id=>document.getElementById(id);
 const stages=[t('待核实'),t('已核实需求'),t('已答复'),t('对方已试算'),t('自报站外成交（未核验）'),t('不匹配')];
 const storage='vtl.public-questions.v1';
 let leads=[],busy=false;
 try{const data=JSON.parse(localStorage.getItem(storage)||'[]');if(Array.isArray(data))leads=data;}catch{}
 function canonical(raw){
  const u=new URL(raw);
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw Error(t('请输入公开网页链接。'));
  for(const k of [...u.searchParams.keys()])if(/^utm_|^fbclid$|^gclid$/.test(k))u.searchParams.delete(k);
  u.searchParams.sort();return u.href;
 }
 function store(){
  try{localStorage.setItem(storage,JSON.stringify(leads));}
  catch{el('search-state').textContent=t('浏览器无法保存记录，当前记录仅在本页有效。');}
 }
 function node(tag,text){const n=document.createElement(tag);n.textContent=text;return n;}
 function link(item){const a=node('a',item.title);a.href=canonical(item.url);a.target='_blank';a.rel='noopener noreferrer';return a;}
 function add(item){
  const url=canonical(item.url);
  if(!leads.some(l=>l.url===url)){leads.unshift({...item,url,stage:0,note:''});store();}
  drawLeads();
 }
 function drawLeads(){
  const list=el('lead-list');list.replaceChildren();
  el('lead-count').textContent=stages.map((s,i)=>s+' '+leads.filter(x=>x.stage===i).length).join(' · ');
  for(const l of leads){
   const card=node('article','');card.append(link(l));
   const label=node('label',t('当前阶段 ')), select=document.createElement('select');
   stages.forEach((s,i)=>select.add(new Option(s,i,i===l.stage,i===l.stage)));
   select.onchange=()=>{l.stage=Number(select.value);store();drawLeads();};label.append(select);
   const note=node('label',t('原文数字、发帖规则或实际回复 '));
   const input=document.createElement('textarea');input.value=l.note;input.maxLength=1500;input.rows=2;
   input.oninput=()=>{l.note=input.value;store();};note.append(input);
   const draft=node('button',t('按当前计划生成答题草稿')),out=node('output','');
   draft.onclick=()=>{
    const form=document.getElementById('plan');
    if(!form.reportValidity())return;
    const p=read(planFields),v=forecast(p);
    out.textContent=v.margin>0?t('按当前页面的假设，每单扣退款、手续费与履约后剩 ')+money(v.margin)+t('。广告加额外人工和固定支出合计 ')+money(p.budget+v.overhead)+t('，至少需要 ')+Math.ceil((p.budget+v.overhead)/v.margin)+t(' 笔新增订单才能保本。哪些成本来自原帖、哪些仍未知？请核对后再回复。'):t('按当前页面的假设，每单贡献不大于零。请先核对售价、退款和履约成本。');
   };
   card.append(label,note,draft,out);list.append(card);
  }
 }
 async function json(url){
  const r=await fetch(url,{signal:AbortSignal.timeout(15000),credentials:'omit'});
  if(!r.ok)throw Error('HTTP '+r.status);return r.json();
 }
 async function search(e){
  e?.preventDefault();const q=el('query').value.trim();if(!q||busy)return;
  busy=true;el('search-state').textContent=t('正在查询两个公开来源…');el('hits').replaceChildren();
  const cutoff=new Date(Date.now()-90*86400000);
  try{
   const sources=[
    ['Hacker News',json('https://hn.algolia.com/api/v1/search_by_date?tags=ask_hn&hitsPerPage=20&numericFilters=created_at_i%3E'+Math.floor(+cutoff/1000)+'&query='+encodeURIComponent(q)).then(d=>d.hits.map(h=>({url:'https://news.ycombinator.com/item?id='+h.objectID,title:h.title,date:h.created_at})))],
    ['GitHub',json('https://api.github.com/search/issues?per_page=20&sort=created&order=desc&q='+encodeURIComponent('"'+q.replace(/"/g,'')+'" is:issue is:open created:>='+cutoff.toISOString().slice(0,10))).then(d=>d.items.map(x=>({title:x.title,url:x.html_url,date:x.created_at})))]
   ];
   const result=await Promise.allSettled(sources.map(s=>s[1]));const seen=new Set(), status=[];
   result.forEach((r,i)=>{
    const source=sources[i][0];
    if(r.status==='rejected'){status.push(source+t(' 暂不可用'));return;}
    status.push(source+t(' 返回 ')+r.value.length+t(' 条'));
    for(const item of r.value){
     const url=canonical(item.url);if(seen.has(url))continue;seen.add(url);
     const card=node('div','');card.append(link(item),node('small',source+' · '+item.date.slice(0,10)+t(' · 待核实')));
     const b=node('button',leads.some(l=>l.url===url)?t('已加入'):t('加入记录'));b.disabled=leads.some(l=>l.url===url);
     b.onclick=()=>{add(item);b.disabled=true;b.textContent=t('已加入');};card.append(b);el('hits').append(card);
    }
   });
   el('search-state').textContent=status.join('；')+t('。每来源最多 20 条。')+(!seen.size?t('可改用买方原话或手动添加链接。'):'');
  }finally{busy=false;}
 }
 el('discovery').onsubmit=search;
 el('manual-lead').onsubmit=e=>{e.preventDefault();try{
  const title=el('lead-title').value.trim();if(!title)return;
  add({title,url:el('lead-url').value});e.target.reset();el('search-state').textContent=t('已加入记录，重复链接只保留一次。');
 }catch{el('search-state').textContent=t('请输入有效的 http 或 https 网页链接。');}};
 setInterval(()=>{if(!document.hidden&&el('cold').open&&el('auto-search').checked)search();},600000);
 drawLeads();
})();
