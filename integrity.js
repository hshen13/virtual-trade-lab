'use strict';
// Canonical field order keeps the forecast digest stable when JSON is reformatted.
function normalized(value){
 if(Array.isArray(value))return value.map(normalized);
 if(value && typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,normalized(value[k])]));
 return value;
}
async function digest(value){
 const bytes=new TextEncoder().encode(JSON.stringify(normalized(value)));
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}
async function snapshot(run){
 const plan={version:1,type:'forecast',recorded:run.time,plan:run.plan,expected:run.expected};
 const planHash=await digest(plan);
 const records=[{data:plan,hash:planHash}];
 if(run.actual){
  const entry={version:1,type:'operator-reported-aggregates',previous:planHash,values:run.actual};
  records.push({data:entry,hash:await digest(entry)});
 }
 return {format:'vtl-snapshot-v1',records};
}
async function verifySnapshot(s,anchor){
 if(s?.format!=='vtl-snapshot-v1'||!Array.isArray(s.records)||![1,2].includes(s.records.length))return false;
 for(const [i,r] of s.records.entries()){
  if(!r?.data||r.hash!==await digest(r.data)||r.data.version!==1)return false;
  if(i===0 && (r.data.type!=='forecast'||r.hash!==anchor))return false;
  if(i===1 && (r.data.type!=='operator-reported-aggregates'||r.data.previous!==anchor))return false;
 }
 return true;
}
if(typeof module!=='undefined')module.exports={snapshot,verifySnapshot,digest};
