const {test}=require('node:test');
const assert=require('node:assert/strict');
const {snapshot,verifySnapshot}=require('../virtual_trade_lab/web/integrity.js');
test('operator outcomes link to a separately held forecast anchor',async()=>{
 const run={time:'example',plan:{budget:100},expected:-10};
 const original=await snapshot(run),anchor=original.records[0].hash;
 const later=await snapshot({...run,actual:{spend:90}});
 assert.equal(await verifySnapshot(later,anchor),true);
 later.records[1].data.values.spend=99;
 assert.equal(await verifySnapshot(later,anchor),false);
 assert.equal(await verifySnapshot(original,'0'.repeat(64)),false);
});
