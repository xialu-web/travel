(function(root){
'use strict';
const categories=['机票','交通','门票','餐饮','购物','其他','住宿'];
const dates=['行前','2.6','2.7','2.8','其他'];
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
const txt=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'';
const photo=v=>typeof v==='string'&&v.length<=350000&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v)?v:null;
function normalize(x){
  if(!record(x)||!record(x.checks)||!Array.isArray(x.ledger)||('notes' in x&&!Array.isArray(x.notes)))throw Error('这不是有效的首尔旅行日志备份。');
  if(x.ledger.length>4000||(x.notes||[]).length>2000)throw Error('记录数超过支持上限。');
  const checks={};
  for(const [k,v] of Object.entries(x.checks))if(/^c\d{1,2}-\d{1,2}$/.test(k)&&v)checks[k]=1;
  const keys=new Set();
  function checkId(r){
    if(!record(r)||typeof r.id!=='string'||!(/^[a-zA-Z0-9_-]{1,80}$/).test(r.id)||keys.has(r.id))throw Error('备份中含有无效或重复的记录编号。');
    keys.add(r.id);
  }
  const ledger=x.ledger.map(r=>{
    checkId(r);
    if(!Number.isFinite(r.a)||r.a<=0)throw Error('备份中含有无效的记账金额。');
    return {id:r.id,d:dates.includes(r.d)?r.d:'其他',c:categories.includes(r.c)&&r.c!=='住宿'?r.c:'其他',item:r.c==='住宿'?'其他':txt(r.item,150),n:txt(r.n,250),a:r.a,cur:r.cur==='KRW'?'KRW':'CNY',photo:photo(r.photo)};
  });
  const notes=(x.notes||[]).map(r=>{
    checkId(r);
    if(!date(r.date)||!txt(r.title,80).trim())throw Error('备份中有手记缺少日期或标题。');
    return {id:r.id,date:r.date,title:txt(r.title,80),body:txt(r.body,3000),photo:photo(r.photo)};
  });
  const num=x.budget?.flight;
  return {checks,ledger,notes,people:Math.min(Number.MAX_SAFE_INTEGER,Math.max(1,Math.trunc(Number(x.people)||1))),budget:{flight:typeof num==='number'&&Number.isFinite(num)?String(num):txt(num,32)}};
}
if(typeof module==='object'&&module.exports){module.exports={normalize};return;}
const key='seoul_journal_v2';
const doc={checks:{},ledger:[],notes:[],people:1,budget:{flight:''}};
const state={...doc,fx:null,rate:193};
const useNet=/^https?:$/.test(location.protocol);
const serverURL=useNet?new URL('api/journal',location.href).href:'';
let revision=null, pending=false, server=false, conflict=null, busy=false, again=false, edits=0, problem='', timer, corrupt=false;
const project=()=>normalize(state);
function cache(){localStorage.setItem(key,JSON.stringify({data:project(),revision,pending}));}
try{
  const raw=localStorage.getItem(key);
  if(raw){
    const obj=JSON.parse(raw);
    Object.assign(state,normalize(obj.data));
    revision=Number.isSafeInteger(obj.revision)&&obj.revision>=0?obj.revision:null;
    pending=Boolean(obj.pending);
  }else{
    const old=localStorage.getItem('seoul_trip_v1');
    if(old){Object.assign(state,normalize(JSON.parse(old))); pending=true;cache();}
  }
}catch(err){problem='旧数据暂时无法读取，原备份已保留。';corrupt=true;}
try{
  const fx=JSON.parse(localStorage.getItem('seoul_exchange')||'null');
  if(fx&&Number.isFinite(fx.rate)&&fx.rate>0){state.fx=fx;state.rate=fx.rate;}
}catch{}
function publish(){window.dispatchEvent(new Event('seoul-sync'));}
function rerender(){window.dispatchEvent(new Event('seoul-state'));}
function save(){
  const before=pending;pending=true;
  try{cache();}catch{pending=before;return false;}
  corrupt=false;edits++;
  if(useNet){clearTimeout(timer);timer=setTimeout(()=>sync(server),450);}
  publish();return true;
}
async function request(method,data){
  const ctrl=new AbortController();
  const id=setTimeout(()=>ctrl.abort(),8000);
  try{
    const res=await fetch(serverURL,{method,cache:'no-store',credentials:'same-origin',signal:ctrl.signal,
      ...(data?{body:JSON.stringify(data),headers:{'Content-Type':'application/json','X-Seoul-Journal':'1'}}:{headers:{'X-Seoul-Journal':'1'}})});
    if(res.status===401){server=true;throw Error('服务器会话不可用，请刷新网页并登录。');}
    if(res.status===413)throw Error('服务器的备份空间不足，可以先导出备份。');
    if(res.status===404||res.status===405||!res.headers.get('content-type')?.includes('application/json'))return null;
    if(!res.ok&&res.status!==409)throw Error('暂时连不上同步服务。');
    const j=await res.json();
    if(!Number.isSafeInteger(j.revision)||j.revision<0||!('data' in j))return null;
    return {revision:j.revision,data:j.data===null?null:normalize(j.data),conflict:res.status===409};
  }finally{clearTimeout(id);}
}
function take(snap){
  const prev={...state},r=revision,p=pending;
  Object.assign(state,snap.data||normalize(doc));revision=snap.revision;pending=false;
  try{cache();}
  catch(err){Object.assign(state,prev);revision=r;pending=p;throw Error('设备存储空间不足，无法在本机缓存服务器记录。');}
  corrupt=false;conflict=null;edits++;rerender();
}
async function sync(showError=false){
  if(!useNet||corrupt)return;
  if(busy){again=true;return;}
  if(conflict){publish();return;}
  busy=true;problem='';publish();
  try{
    const remote=await request('GET');
    if(!remote){server=false;return;}
    server=true;
    if(!pending){
      if(remote.revision!==revision)take(remote);
      return;
    }
    if(remote.revision!==revision&&!(revision===null&&remote.data===null)){conflict=remote;return;}
    const at=edits;
    const put=await request('PUT',{revision:remote.revision,data:project()});
    if(!put)throw Error('此地址没有启用保存接口。');
    if(put.conflict){conflict=put;return;}
    revision=put.revision;
    if(at===edits)pending=false;
    else again=true;
    try{cache();}catch{throw Error('服务器已收到记录，本机同步状态暂时无法更新。');}
  }catch(err){if(server||showError)problem=(err instanceof TypeError||err.name==='AbortError')?'连接已断开，未同步的记录仍保存在本机。':err.message;}
  finally{busy=false;publish();if(again){again=false;queueMicrotask(()=>sync(server));}}
}
function resolve(keepLocal){
  if(!conflict)return;
  if(keepLocal){revision=conflict.revision;pending=true;cache();conflict=null;sync(true);}
  else{take(conflict);publish();}
}
function restore(data){
  const next=normalize(data?.format==='seoul-journal-2'?data.data:data);
  const previous={...state};Object.assign(state,next);
  if(!save()){Object.assign(state,previous);throw Error('本机存储空间不足，备份尚未导入。');}
  rerender();
}
window.SeoulTrip={state,save,restore,resolve,sync,project,useNet,
  saveRate(){try{localStorage.setItem('seoul_exchange',JSON.stringify(state.fx));}catch{}},
  status:()=>({server,busy,pending,conflict:Boolean(conflict),problem,corrupt})};
if(useNet){
  if('serviceWorker' in navigator)navigator.serviceWorker.register(new URL('sw.js',location.href)).catch(()=>{});
  window.addEventListener('online',()=>sync(server));
  window.addEventListener('focus',()=>sync(server));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync(server);});
  setInterval(()=>{if(!document.hidden)sync(server);},20000);
}
})(globalThis);
