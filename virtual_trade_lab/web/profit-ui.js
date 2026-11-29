'use strict';
const byId = id => document.getElementById(id);
const money = n => n.toLocaleString('zh-CN',{style:'currency',currency:'USD'});
const planFields = [
 ['budget','广告预算',0.01],['cpc','每次点击成本',0.01],['rate','点击后购买率 %',0,100],
 ['price','客单价',0.01],['cost','每单履约成本',0],['fee','成交额手续费 %',0,100],
 ['refund','预计退款率 %',0,100],['returnCost','每笔退单附加成本',0],['lift','归因订单中由广告新增 %',0,100],
 ['fixed','本次固定支出',0],['hours','本次额外工时',0],['wage','每小时人工成本',0]];
const actualFields = [
 ['exposed','可投广告组人数',1],['sales','该组销售额（退款前）',0],['refunds','该组实际退款',0],['variable','该组实际变动成本',0],
 ['control','留白组人数',1],['baseSales','留白组销售额（退款前）',0],['baseRefunds','留白组实际退款',0],['baseVariable','留白组实际变动成本',0],
 ['spend','实际广告费',0],['overhead','本次额外人工及固定支出',0]];
const examples = [[300,1.5,2,400,100,10,5,10,70,0,4,37.5],[150,.6,3,19,0,12,4,0,75,0,2,25],[500,.9,4,65,24,5,12,8,65,30,3,25]];
function fields(container, schema) {
 for (const [key,title,min,max] of schema) {
  const label=document.createElement('label'), input=document.createElement('input');
  label.append(title); input.type='number'; input.id=key; input.min=min;
  input.max=max ?? 1e10; input.step=['exposed','control'].includes(key)?'1':'any';
  input.required=true; label.append(input); byId(container).append(label);
 }
}
function read(schema){return Object.fromEntries(schema.map(([key])=>[key,byId(key).valueAsNumber]));}
function showExample(){planFields.forEach(([key],i)=>{byId(key).value=examples[byId('preset').selectedIndex][i];});render();}
function render(){
 const valid=byId('plan').checkValidity(), p=read(planFields);
 byId('metrics').replaceChildren();byId('scenarios').replaceChildren();
 byId('net').textContent='—';byId('verdict').textContent='请补全有效参数。';
 if(!valid)return;
 const v=forecast(p);
 byId('net').textContent=money(v.profit);
 byId('verdict').textContent=v.profit>0?'按当前假设，本次投放有正贡献。':v.profit<0?'按当前假设，本次投放亏损。':'按当前假设，本次投放持平。';
 const stats=['预计点击 '+v.clicks.toFixed(1),'归因订单 '+v.orders.toFixed(1),'新增订单 '+v.incrementalOrders.toFixed(1),'每单贡献 '+money(v.margin),'保本点击价 '+money(v.maxCpc),'保本购买率 '+(v.breakEvenRate===null||v.breakEvenRate>100?'无法达到':v.breakEvenRate.toFixed(2)+'%')];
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
 byId('observed').textContent=!r?'先锁定投放前的预测。':'已锁定预算 '+money(r.plan.budget)+'，预计利润 '+money(r.expected)+'。';
 if(r?.actual){
  const v=evaluateTrial(r.actual,r.expected);
  byId('observed').textContent+=' 核账增量利润 '+money(v.profit)+'；实际减预测 '+money(v.error)+'；折算自然贡献 '+money(v.baseline)+'。';
  if(r.actual.spend!==r.plan.budget)byId('observed').textContent+=' 实际支出偏离预算，差额包含预算变化。';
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
 const persisted=save();history();byId('observed').textContent+=persisted?' 预测已保存。':' 浏览器存储不可用，仅本次页面有效。';};
byId('actual').onsubmit=e=>{e.preventDefault();const a=read(actualFields);
 if(a.refunds>a.sales||a.baseRefunds>a.baseSales){byId('observed').textContent='同批订单的退款不可超过该组销售额。';return;}
 selected().actual=a;const persisted=save();selectRun();if(!persisted)byId('observed').textContent+=' 浏览器存储不可用，仅本次页面有效。';};
history();showExample();
