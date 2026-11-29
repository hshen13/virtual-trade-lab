'use strict';
const byId = id => document.getElementById(id);
const money = n => n.toLocaleString(siteLanguage,{style:'currency',currency:'USD'});
const planFields = [
 ['budget',t('广告预算'),0.01],['cpc',t('每次点击成本'),0.01],['rate',t('点击后购买率 %'),0,100],
 ['price',t('客单价'),0.01],['cost',t('每单履约成本'),0],['fee',t('成交额手续费 %'),0,100],
 ['refund',t('预计退款率 %'),0,100],['returnCost',t('每笔退单附加成本'),0],['lift',t('归因订单中由广告新增 %'),0,100],
 ['fixed',t('本次固定支出'),0],['hours',t('本次额外工时'),0],['wage',t('每小时人工成本'),0]];
const actualFields = [
 ['exposed',t('可投广告组人数'),1],['sales',t('该组销售额（退款前）'),0],['refunds',t('该组实际退款'),0],['variable',t('该组实际变动成本'),0],
 ['control',t('留白组人数'),1],['baseSales',t('留白组销售额（退款前）'),0],['baseRefunds',t('留白组实际退款'),0],['baseVariable',t('留白组实际变动成本'),0],
 ['spend',t('实际广告费'),0],['overhead',t('本次额外人工及固定支出'),0]];
const examples = [[300,1.5,2,400,100,10,5,10,70,0,4,37.5],[150,.6,3,19,0,12,4,0,75,0,2,25],[500,.9,4,65,24,5,12,8,65,30,3,25]];
if (typeof productPlan !== 'undefined' && productPlan) examples.unshift(productPlan);
function fields(container, schema) {
 for (const [key,title,min,max] of schema) {
  const label=document.createElement('label'), input=document.createElement('input');
  label.append(title); input.type='number'; input.id=key; input.min=min;
  input.max=max ?? 1e10; input.step=['exposed','control'].includes(key)?'1':'any';
  input.required=true; label.append(input); byId(container).append(label);
 }
}
function read(schema){return Object.fromEntries(schema.map(([key])=>[key,byId(key).valueAsNumber]));}
function showExample(){if(byId('preset').value==='shared')return;planFields.forEach(([key],i)=>{byId(key).value=examples[byId('preset').selectedIndex][i];});render();}
function render(){
 const valid=byId('plan').checkValidity(), p=read(planFields);
 byId('metrics').replaceChildren();byId('scenarios').replaceChildren();
 for(const k of ['kpi-spend','kpi-orders','kpi-profit','kpi-orders-note'])if(byId(k))byId(k).textContent=k==='kpi-orders-note'?'':'—';
 byId('net').textContent='—';byId('verdict').textContent=t('请补全有效参数。');
 if(!valid)return;
 const v=forecast(p);
 byId('net').textContent=money(v.profit);
 if(byId('kpi-spend')){byId('kpi-spend').textContent=money(p.budget);byId('kpi-orders').textContent=v.orders.toFixed(1)+t(' 单');byId('kpi-orders-note').textContent=t('其中广告新增 ')+v.incrementalOrders.toFixed(1)+t(' 单');byId('kpi-profit').textContent=money(v.profit);byId('kpi-profit').parentElement.classList.toggle('loss',v.profit<0);}
 byId('verdict').textContent=v.profit>0?t('按当前假设，本次投放有正贡献。'):v.profit<0?t('按当前假设，本次投放亏损。'):t('按当前假设，本次投放持平。');
 const stats=[t('预计点击 ')+v.clicks.toFixed(1),t('归因订单 ')+v.orders.toFixed(1),t('新增订单 ')+v.incrementalOrders.toFixed(1),t('每单贡献 ')+money(v.margin),t('保本点击价 ')+money(v.maxCpc),t('保本购买率 ')+(v.breakEvenRate===null||v.breakEvenRate>100?t('无法达到'):v.breakEvenRate.toFixed(2)+'%')];
 for(const s of stats){const el=document.createElement('span');el.textContent=s;byId('metrics').append(el);}
 for(const factor of [.5,1,1.5]){
  const rate=Math.min(100,p.rate*factor), el=document.createElement('div');
  el.className='scenario';el.textContent=rate.toFixed(2)+'%  →  '+money(forecast(p,rate).profit);byId('scenarios').append(el);
 }
}
const storeKey='vtl.ad-profit.v1';
let runs=[];
try {runs=JSON.parse(localStorage.getItem(storeKey)||'[]');if(!Array.isArray(runs))runs=[];}catch{runs=[];}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(runs));return true;}catch{return false;}}
function selected(){return runs[byId('history').selectedIndex];}
function selectRun(){
 const r=selected(); byId('actual').reset();
 for(const [k] of actualFields)byId(k).value=r?.actual?.[k]??'';
 byId('confirm').checked=Boolean(r?.actual);
 byId('observed').textContent=!r?t('先锁定投放前的预测。'):t('已锁定预算 ')+money(r.plan.budget)+t('，预计利润 ')+money(r.expected)+'。';
 if(r?.actual){
  const v=evaluateTrial(r.actual,r.expected);
  byId('observed').textContent+=t(' 核账增量利润 ')+money(v.profit)+t('；实际减预测 ')+money(v.error)+t('；折算自然贡献 ')+money(v.baseline)+'。';
  if(r.actual.spend!==r.plan.budget)byId('observed').textContent+=t(' 实际支出偏离预算，差额包含预算变化。');
 }
 byId('actual').querySelector('button').disabled=!r;
}
function history(){
 byId('history').replaceChildren(...runs.map(r=>new Option(r.name+' · '+new Date(r.time).toLocaleString(),r.time)));selectRun();
}
fields('inputs',planFields);fields('actuals',actualFields);
byId('plan').oninput=render;byId('preset').onchange=showExample;byId('history').onchange=selectRun;
byId('plan').onsubmit=e=>{e.preventDefault();const plan=read(planFields);
 runs.unshift({time:new Date().toISOString(),name:byId('preset').selectedOptions[0].text,plan,expected:forecast(plan).profit});
 const persisted=save();history();byId('observed').textContent+=persisted?t(' 预测已保存。'):t(' 浏览器存储不可用，仅本次页面有效。');};
byId('actual').onsubmit=e=>{e.preventDefault();const a=read(actualFields);
 if(a.refunds>a.sales||a.baseRefunds>a.baseSales){byId('observed').textContent=t('同批订单的退款不可超过该组销售额。');return;}
 selected().actual=a;const persisted=save();selectRun();if(!persisted)byId('observed').textContent+=t(' 浏览器存储不可用，仅本次页面有效。');};
history();showExample();
const strategyInputs=[['rounds',t('计划轮数'),1,24],['audience',t('可触达独立人数'),1,1e9],['response',t('竞争跟进涨价幅度 %'),0,100],['pressure',t('每轮外部点击价涨幅 %'),0,100]];
const policies={wait:t('不投放'),pilot:t('试投，按反馈加码'),steady:t('直接分期投放')};
fields('strategy-inputs',strategyInputs);
for(const [i,field] of strategyInputs.entries())byId(field[0]).value=[6,1000,8,5][i];
for(const k of ['rounds','audience'])byId(k).step='1';
function drawStrategies(){
 const area=byId('strategies'), log=byId('round-log');
 area.replaceChildren();log.replaceChildren();byId('strategy-result').textContent='';
 if(!byId('market').checkValidity()||!byId('plan').checkValidity()){
  byId('strategy-result').textContent=t('请补全投放计划和市场条件。');return;
 }
 const p=read(planFields),m=read(strategyInputs);
 const pressures=[0,m.pressure,Math.min(200,m.pressure*2)];
 const results=Object.keys(policies).map(key=>({key,paths:pressures.map(v=>campaignPath(p,m,key,v))}));
 const best=Math.max(...results.map(r=>r.paths[1].profit));
 byId('strategy-result').textContent=t('按基准假设，利润最高的做法是')+results.filter(r=>Math.abs(r.paths[1].profit-best)<1e-8).map(r=>policies[r.key]).join(' / ')+'。';
 function row(parent,values,header=false){
  const tr=parent.insertRow();
  for(const v of values){const cell=document.createElement(header?'th':'td');cell.textContent=v;tr.append(cell);}
 }
 row(area,[t('策略'),t('外部不涨价'),t('基准'),t('双倍涨幅'),t('基准花费')],true);
 for(const r of results)row(area,[policies[r.key],...r.paths.map(v=>money(v.profit)),money(r.paths[1].spent)]);
 const path=results.find(r=>r.key===byId('trace').value).paths[1];
 row(log,[t('轮次 / 决定'),t('广告费'),t('点击价'),t('首次触达'),t('新增订单'),t('累计利润')],true);
 for(const r of path.rows)row(log,[r.round+' · '+t(r.action),money(r.spend),money(r.cpc),r.fresh.toFixed(1),r.orders.toFixed(2),money(r.total)]);
 byId('trace-note').textContent=t('已用 ')+money(path.spent)+t('，剩余预算 ')+money(path.unused)+'。'+(path.rows.length<m.rounds&&path.spent<p.budget-0.01?t('后续不再投放。'):'');
}
byId('market').oninput=drawStrategies;byId('plan').addEventListener('input',drawStrategies);
byId('preset').addEventListener('change',drawStrategies);byId('trace').onchange=drawStrategies;drawStrategies();
const evidenceFields=[['pastSpend',t('同批广告实付'),.01],['pastClicks',t('有效点击数'),1],['pastBuyers',t('发生购买的点击数'),0]];
fields('evidence-inputs',evidenceFields);
for(const key of ['pastClicks','pastBuyers'])byId(key).step='1';
byId('history-input').onsubmit=e=>{
 e.preventDefault();
 const a=read(evidenceFields);
 if(a.pastBuyers>a.pastClicks){byId('evidence-note').textContent=t('购买点击不能超过有效点击。');return;}
 byId('cpc').value=a.pastSpend/a.pastClicks;byId('rate').value=100*a.pastBuyers/a.pastClicks;
 byId('evidence-note').textContent=t('已应用 ')+a.pastClicks+t(' 次点击、')+a.pastBuyers+t(' 次购买。请另核受众规模和新增比例。');
 render();drawStrategies();
};
byId('share-tool').onclick=async()=>{
 let url;try{url=shareUrl();}catch(e){byId("share-status").textContent=e.message;return;}
 const status=byId('share-status');
 try {
  if(navigator.share){await navigator.share({title:t('广告利润实验室'),url});status.textContent=t('已打开系统分享。');}
  else {await navigator.clipboard.writeText(url);status.textContent=t('已复制公开链接。');}
 } catch(e){status.textContent=e.name==='AbortError'?t('分享已取消。'):url;}
};
const publicHome='https://hshen13.github.io/virtual-trade-lab/seller.html';
const sharedFields=[...planFields,...strategyInputs];
function shareUrl(){
 if(!byId('include-plan').checked)return publicHome;
 if(!byId('plan').reportValidity()||!byId('market').reportValidity())throw Error(t('请先补全有效参数'));
 return publicHome+'#plan1='+sharedFields.map(([k])=>String(byId(k).valueAsNumber)).join(',');
}
function restoreShared(){
 if(!location.hash.startsWith('#plan1='))return;
 const raw=location.hash.slice(7).split(',');
 const valid=raw.length===sharedFields.length&&sharedFields.every(([key,,min,max],i)=>{
  const v=Number(raw[i]);
  return raw[i].trim()!==''&&Number.isFinite(v)&&v>=min&&v<=(max??1e10)&&(!['rounds','audience'].includes(key)||Number.isInteger(v));
 });
 if(!valid){byId('share-status').textContent=t('分享参数不完整，已保留默认示例。');return;}
 sharedFields.forEach(([key],i)=>{byId(key).value=Number(raw[i]);});
 const shared=byId('preset');shared.add(new Option(t('分享的自定义方案'),'shared',true,true));shared.onchange=()=>{if(shared.value!=='shared'){shared.querySelector('[value=shared]')?.remove();showExample();}};
 byId('evidence-note').textContent=t('当前参数由分享者输入，尚未核验其来源。');
 render();drawStrategies();
}
restoreShared();
byId('save-card').onclick=()=>{
 if(!byId('plan').reportValidity()||!byId('market').reportValidity())return;
 const p=read(planFields),m=read(strategyInputs),v=forecast(p);
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=650;
 const g=canvas.getContext('2d');
 g.fillStyle='#143d32';g.fillRect(0,0,1000,650);g.fillStyle='#dceadd';
 g.font='26px sans-serif';g.fillText(t('Virtual Trade Lab  /  广告利润实验室'),50,68);
 g.fillStyle='white';g.font='bold 48px sans-serif';g.fillText(t('投 ')+money(p.budget)+t('，点击价多少会亏？'),50,169,895);
 g.font='30px sans-serif';g.fillText(t('静态保本点击价  ')+money(v.maxCpc)+t('    当前  ')+money(p.cpc),50,250);
 g.fillText(t('考虑竞争与受众饱和后的增量利润'),50,340);
 g.fillStyle='#bce1bb';g.fillText(t('直接分期  ')+money(campaignPath(p,m,'steady',m.pressure).profit),50,404);
 g.fillText(t('小额试投  ')+money(campaignPath(p,m,'pilot',m.pressure).profit),50,457);
 g.font='22px sans-serif';g.fillStyle='white';g.fillText(t('情景推演 · 税前 · 外部点击价每轮涨 ')+m.pressure+t('% · 非实测收益'),50,545);
 g.fillText('hshen13.github.io/virtual-trade-lab/',50,599);
 canvas.toBlob(blob=>{
  if(!blob){byId('share-status').textContent=t('无法生成图片，请使用链接分享。');return;}
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=t('广告盈亏结果卡.png');a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 },'image/png');
};
byId('export-record').onclick=async()=>{
 const run=selected(),out=byId('proof-status');if(!run){out.textContent=t('先锁定一份预测。');return;}
 try{
  const s=await snapshot(run);
  const url=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='vtl-forecast-snapshot.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
  out.textContent=t('请独立保存预测指纹：')+s.records[0].hash;
 }catch{out.textContent=t('导出失败，请在支持 SHA-256 的浏览器中打开 HTTPS 页面。');}
};
byId('verify-record').onclick=async()=>{
 const file=byId('proof-file').files[0],out=byId('proof-status'),anchor=byId('proof-anchor').value.trim().toLowerCase();
 if(!file||file.size>100000||!/^[a-f0-9]{64}$/.test(anchor)){out.textContent=t('请选择小于 100 KB 的摘要文件，并输入先前独立保存的预测指纹。');return;}
 try{const ok=await verifySnapshot(JSON.parse(await file.text()),anchor);
 out.textContent=ok?t('预测与留存指纹一致；文件内记录的摘要一致。'):t('校验失败：摘要、预测指纹或记录链接不一致。');}
 catch{out.textContent=t('文件格式或校验异常。');}
};
const switchDraftKey = 'vtl-language-switch:' + location.pathname + location.hash;
for (const link of document.querySelectorAll('.language a')) {
 link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const values = {};
  for (const [key] of sharedFields) values[key] = byId(key).value;
  try { sessionStorage.setItem(switchDraftKey, JSON.stringify(values)); } catch {}
 });
}
try {
 const values = JSON.parse(sessionStorage.getItem(switchDraftKey) || 'null');
 if (values) {
  sessionStorage.removeItem(switchDraftKey);
  for (const [key] of sharedFields) {
   if (typeof values[key] === 'string') byId(key).value = values[key];
  }
  render();
  drawStrategies();
 }
} catch {}
