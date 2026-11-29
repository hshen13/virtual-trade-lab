'use strict';
(() => {
 const allowed=['weekly','github','directory','agent','qa'];
 const raw=new URLSearchParams(location.search).get('src');
 const channel=allowed.includes(raw)?raw:'direct';
 const box=document.getElementById('count-trial'),note=document.getElementById('count-status');
 const initial=()=>JSON.stringify(read(planFields));
 let before=initial(),activated=false;
 function increment(event){
  const key=channel+'-'+event,mark='vtl-usage-v1:'+key;
  try{
   if(localStorage.getItem(mark))return;
   localStorage.setItem(mark,'attempted');
  }catch{return;}
  fetch('https://abacus.jasoncameron.dev/hit/vtl-hshen13-pages/'+key,
    {credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(8000)})
    .then(async r=>{if(!r.ok||!Number.isInteger((await r.json()).value))throw Error();note.textContent=t('已发送本设备同意的汇总事件。');})
    .catch(()=>{note.textContent=t('统计服务未确认收到；测算可正常使用。');});
 }
 function report(){
  if(!box.checked||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1')return;
  increment('visit');if(activated)increment('activate');
 }
 box.onchange=report;
 document.getElementById('preset').addEventListener('change',()=>{before=initial();});
 const form=document.getElementById('plan');
 form.addEventListener('input',e=>{
  if(!e.isTrusted||e.target.type!=='number'||!form.checkValidity()||initial()===before)return;
  if(Number.isFinite(forecast(read(planFields)).profit)){activated=true;report();}
 });
})();
