const {test}=require('node:test');
const assert=require('node:assert/strict');
const {forecast,evaluateTrial}=require('../virtual_trade_lab/web/profit-model.js');
const plan={budget:100,cpc:1,rate:10,price:50,cost:10,fee:10,refund:20,returnCost:5,lift:50,fixed:10,hours:2,wage:10};
test('incremental profit charges every order fulfillment and refund handling',()=>{
 const v=forecast(plan);
 assert.equal(v.margin,24);assert.equal(v.incrementalOrders,5);assert.equal(v.profit,-10);
 assert.ok(Math.abs(forecast({...plan,cpc:v.maxCpc}).profit)<1e-9);
 assert.ok(Math.abs(forecast(plan,v.breakEvenRate).profit)<1e-9);
});
test('no incrementality yields full loss of campaign spend',()=>{
 const v=forecast({...plan,lift:0});assert.equal(v.profit,-130);assert.equal(v.breakEvenRate,null);
});
test('normalize unequal randomized groups before comparing contribution',()=>{
 const observed=evaluateTrial({exposed:200,control:100,sales:600,refunds:50,variable:150,baseSales:180,baseRefunds:10,baseVariable:50,spend:100,overhead:30},-10);
 assert.equal(observed.baseline,240);assert.equal(observed.profit,30);assert.equal(observed.error,40);
});
