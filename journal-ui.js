(function(){
'use strict';
const app=window.SeoulTrip,$=id=>document.getElementById(id);
const tabs=[...document.querySelectorAll('#mainTabs [data-p]')],pages=[...document.querySelectorAll('.page')];
function go(id,updateHash){
 const entry={p0:'',p1:'prep',p2:'plan',p3:'ledger',p4:'places',p5:'journal',p6:'airport'};
 const target=document.getElementById(id);if(!target)return;
 tabs.forEach(b=>{const active=b.dataset.p===id;b.classList.toggle('on',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 pages.forEach(p=>p.classList.toggle('on',p.id===id));
 if(id==='p3')window.dispatchEvent(new CustomEvent('seoul-page',{detail:'ledger'}));
 if(updateHash&&location.protocol!=='file:')history.replaceState(null,'',entry[id]?'#'+entry[id]:'/');
 window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
const hashMap={'#home':'p0','#prep':'p1','#plan':'p2','#ledger':'p3','#places':'p4','#journal':'p5','#airport':'p6'};
document.querySelector('#mainTabs').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)go(b.dataset.p,true);});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a)return;
 const id=hashMap[a.getAttribute('href')];if(id){e.preventDefault();go(id,true);}
});
if(hashMap[location.hash])go(hashMap[location.hash],false);

function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const places=[
 ['경복궁','景福宫','朝鲜王朝的正宫。院落、殿阁与北侧山景相接，可以把古宫和光化门一带安排在上午慢慢逛。','韩服体验、檐角和宫墙','光化门站 · 5号线','https://english.visitseoul.net/attractions/GyeongbokgungPalace_/294','景福宫','linear-gradient(145deg,#dbe5d2,#f1e7ce)'],
 ['북촌한옥마을','北村韩屋村','位于景福宫与昌德宫之间的韩屋街区。这里也是居民生活的地方，请保持安静，并注意现场开放时段。','屋瓦、小巷与远处山线','安国站 · 3号线','https://english.visitseoul.net/attractions/BukchonHanokVillage_/288','北村韩屋村','linear-gradient(145deg,#e6ddc6,#d5dfcd)'],
 ['인사동','仁寺洞','从传统画廊、纸品小店到茶馆，街巷里可以看到更生活化的首尔，也适合选一份轻巧的旅行纪念。','茶香、手作和巷弄小店','安国站 / 钟路3街站','https://english.visitseoul.net/shopping/Insadong_/320','仁寺洞','linear-gradient(145deg,#eee2cd,#f0e9d9)'],
 ['남산서울타워','N首尔塔','上南山看城市展开。可以搭缆车或步行登山，黄昏到入夜的城市灯光最有旅行氛围。','南山步道与城市夜景','明洞站出发 · 步行 / 缆车','https://www.nseoultower.co.kr/eng/','南山塔','linear-gradient(145deg,#d7e3d6,#e7e6d5)'],
 ['홍대','弘大','独立音乐、买手店、画廊、街头表演和小餐馆聚在一起，适合作为这趟首尔的落脚点和夜晚散步路线。','街头演出与小店街巷','弘大入口站 · 2号线 / AREX','https://english.visitseoul.net/area/Hongdae_/315','弘大街区','linear-gradient(145deg,#e9d9ce,#f2e4d2)'],
 ['성수동','圣水洞','由旧厂房与仓库街区慢慢生长出的咖啡和设计空间。快闪店与独立店铺营业时间变化较快，出门前再查一次。','咖啡馆、橱窗与仓库砖墙','圣水站 · 2号线','https://english.visitseoul.net/area/Seongsu-dong_/','圣水街区','linear-gradient(145deg,#d9e3d4,#ede6d4)']];
const skyline='<svg viewBox="0 0 140 100" role="img" aria-label=""><path d="M70 8v22M64 34h12l-3 6h-6zM65 43h10l-2 7h-6zM68 52h4l3 32H65zM61 84h18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M22 87h96M35 87V67h13v20m4 0V74h11v13m39 0V61h14v26" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
$('placeGrid').innerHTML=places.map(p=>'<article class="place-card"><div class="place-art" style="--place-bg:'+p[7]+'">'+skyline+'<span>'+esc(p[0])+'</span></div><div class="place-copy"><h2>'+esc(p[1])+'</h2><p>'+esc(p[2])+'</p><small>'+esc(p[3])+'</small><br><small>'+esc(p[4])+'</small><a target="_blank" rel="noopener" href="'+esc(p[5])+'">查看介绍 ↗</a></div></article>').join('');

let airport={terminal:'T1',direction:'arrival',ride:'rail',step:0};
let arrival=[
 {title:'下飞机 · Arrival',sign:'ARRIVAL / 到达',body:'跟着 Arrival / Arrivals 指示牌前往主楼。如果停靠卫星厅，先乘旅客捷运到主楼。'},
 {title:'入境检查',sign:'IMMIGRATION / 入境审查',body:'查看外国旅客排队标志，依现场要求准备护照和入境文件。'},
 {title:'领取托运行李',sign:'BAGGAGE CLAIM / 行李提取',body:'在航班信息屏查行李转盘。行李遗失或损坏请在行李厅联系航空公司服务柜台。'},
 {title:'海关检查',sign:'CUSTOMS / 海关',body:'按申报情况走相应通道。具体免税和申报要求请出发前看韩国海关最新说明。'},
 {title:'到达大厅 · 1层',sign:'ARRIVAL HALL / 到达',body:'确认手机网络、领取或购买交通卡、准备少量现金。电话卡柜台和营业时间可能变化，以现场为准。'}];
let departure=[
 {title:'抵达值机大厅',sign:'DEPARTURES / 出发',body:'按航班确认所在航站楼和航司值机区。国际航班预留充足时间，以航司通知为准。'},
 {title:'办理值机与托运行李',sign:'CHECK-IN / BAG DROP',body:'核对航班信息与行李托运情况。需要办理退税商品查验时，先询问值机或机场海关工作人员。'},
 {title:'出境查验与安检',sign:'DEPARTURE / 出境',body:'跟着出发、安检指示前往出境检查。随身行李按安检要求整理。'},
 {title:'免税区与登机口',sign:'GATES / 登机口',body:'查看屏幕确认登机口和登机时间。登机口可能临时调整，留意航班广播和机场屏幕。'}];
function taxiTerminal(){return airport.terminal==='T1'?'T1 · 1层指定出租车站':'T2 · 1层出租车站（按现场编号）';}
function arrivalRoute(){
 const base=arrival.slice();base[base.length-1]={title:'到达大厅 · 1层',sign:'ARRIVAL HALL / 到达',body:'确认手机网络、领取或购买交通卡、准备少量现金。电话卡柜台和营业时间可能变化，以现场为准。'};
 if(airport.ride==='rail')base.push({title:'下楼 · B1 机场铁路站',sign:'AIRPORT RAILROAD / 공항철도',body:'沿 Airport Railroad / 공항철도 标志下至 B1。T1、T2 方向及列车类型以站内屏幕为准。'});
 else if(airport.ride==='taxi')base.push({title:'上出租车',sign:taxiTerminal(),body:'跟着 Taxi / 택시 标志到 1 层有编号的出租车排队区。先确认目的地，勿搭乘招揽客人的车辆。'});
 else base.push({title:'机场巴士站',sign:airport.terminal==='T1'?'1层机场巴士乘车处':'1层机场巴士乘车处',body:'跟着 Bus / 버스 标志到巴士乘车区，按目的地选择线路并向售票处确认站点。'});
 if(airport.ride==='rail')base.push({title:'选普通车或直达车',sign:'ALL STOP / EXPRESS',body:'普通车可以前往弘大入口、孔德、首尔站等站点，按车站屏幕确认停靠和票价。直达车为单独购票，出发前核对票面车站。'});
 else if(airport.ride==='bus')base.push({title:'确认线路与下车站',sign:'AIRPORT LIMOUSINE / 공항버스',body:'根据住宿附近的站点核实线路、售票方式和首末班车。车票及到站信息以机场和巴士运营方为准。'});
 base.push({title:'按站名到住宿附近',sign:airport.ride==='rail'?'弘大入口 / 弘大입구':'호텔 / 住宿地址',body:airport.ride==='rail'?'去弘大请先核对列车停靠站和方向。普通车各站停靠，留意电子屏上的列车信息。':'上车前把酒店韩文地址和地图位置准备好。到站后用地图确认最后一段步行路线。'});
 return base;
}
function route(){
 if(airport.direction==='departure')return departure;
 return arrivalRoute();
}
function renderRoute(){
 const r=route(),list=$('routeMap');
 airport.step=Math.min(airport.step,r.length-1);
 const labels=airport.direction==='departure'?['值机','托运','安检','登机']:['飞机','入境','行李','海关','到达',airport.ride==='taxi'?'出租车':airport.ride==='bus'?'巴士':'B1车站',airport.ride==='rail'?'列车':'市区','住宿'];
 list.style.setProperty('--steps',r.length);
 list.innerHTML=r.map((x,i)=>'<li><button type="button" data-step="'+i+'" aria-current="'+(i===airport.step?'step':'false')+'"><span>'+(i+1)+'</span><b>'+esc(labels[i]||x.title.split(' · ')[0])+'</b></button></li>').join('');
 const x=r[airport.step];
 $('currentStep').innerHTML='<div class="step-kicker">'+esc(airport.terminal+' · '+(airport.direction==='arrival'?'抵达后':'准备返程')+' · 第 '+(airport.step+1)+' 步 / '+r.length+' 步')+'</div><h2>'+esc(x.title)+'</h2><span class="sign">'+esc(x.sign)+'</span><p>'+esc(x.body)+'</p>';
 $('airportTitle').textContent=airport.terminal+' · '+(airport.direction==='arrival'?'到达':'返程');
 $('airportSubtitle').textContent=airport.direction==='arrival'?(airport.ride==='rail'?'从飞机到机场铁路站':'从飞机到市区交通'):'从值机到登机口';
 $('nextStep').textContent=airport.step===r.length-1?'完成路线 ✓':'下一步 →';
 $('prevStep').disabled=airport.step===0;
 const branches=$('airportBranches');branches.hidden=airport.direction!=='arrival';
}
$('routeMap').addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b){airport.step=+b.dataset.step;renderRoute();}});
$('nextStep').addEventListener('click',()=>{airport.step=Math.min(airport.step+1,route().length-1);renderRoute();});
$('prevStep').addEventListener('click',()=>{airport.step=Math.max(0,airport.step-1);renderRoute();});
document.querySelectorAll('[data-terminal]').forEach(b=>b.addEventListener('click',()=>{airport.terminal=b.dataset.terminal;airport.step=0;document.querySelectorAll('[data-terminal]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderRoute();}));
document.querySelectorAll('[data-direction]').forEach(b=>b.addEventListener('click',()=>{airport.direction=b.dataset.direction;airport.step=0;document.querySelectorAll('[data-direction]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderRoute();}));
document.querySelectorAll('[data-ride]').forEach(b=>b.addEventListener('click',()=>{airport.ride=b.dataset.ride;airport.step=Math.min(airport.step,4);document.querySelectorAll('[data-ride]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderRoute();}));
renderRoute();

const strip=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
function open(d){if(d.showModal)d.showModal();else d.setAttribute('open','');}
function close(d){if(d.close)d.close();else d.removeAttribute('open');}
document.addEventListener('click',e=>{const b=e.target.closest('[data-close]');if(b)close($(b.dataset.close));});
document.querySelector('#openData').addEventListener('click',()=>{updateStatus();open($('dataDialog'));});
function updateStatus(){
 const s=app.status(),dot=$('syncDot'),line=$('syncStatus');
 dot.className='status-dot'+(s.server?' online':'')+(s.pending||s.problem||s.conflict||s.corrupt?' warn':'');
 $('syncConflict').hidden=!s.conflict;
 $('syncNow').hidden=!app.useNet;
 if(!app.useNet)line.textContent='当前用本地文件打开。勾选、记账和手记保存在这台设备的浏览器里，使用“导出备份”转到另一台设备。';
 else if(s.problem)line.textContent=s.problem;
 else if(s.conflict)line.textContent='手机和其他设备上的内容有更新冲突，请选一份保留。两边原数据都可以先导出。';
 else if(s.pending)line.textContent='已有尚未同步的修改，仍在本机保存，联网后会继续尝试。';
 else if(s.server&&s.busy)line.textContent='正在连接同步服务…';
 else if(s.server)line.textContent='服务器和本机内容已同步。';
 else line.textContent='记录在本机安全保存中，网页暂未配置同步服务。';
}
window.addEventListener('seoul-sync',updateStatus);
$('exportData').addEventListener('click',()=>{
 const data={format:'seoul-journal-2',exportedAt:new Date().toISOString(),data:app.project()};
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='seoul-trip-journal-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
});
$('importData').addEventListener('change',async e=>{
 const f=e.target.files?.[0];if(!f)return;
 if(f.size>8_000_000){alert('备份文件超过 8 MB。');e.target.value='';return;}
 try{app.restore(JSON.parse(await f.text()));close($('dataDialog'));if(hashMap[location.hash])go(hashMap[location.hash],false);}
 catch(err){alert('导入失败。'+err.message)}
 e.target.value='';
});
$('syncNow').addEventListener('click',()=>app.sync(true));
$('keepRemote').addEventListener('click',()=>app.resolve(false));
$('keepLocal').addEventListener('click',()=>app.resolve(true));

const dialog=$('noteDialog'),form=$('noteForm'),imgInput=$('notePhoto'),preview=$('notePreview');
let pendingPhoto=null,activeNote=null;
function compress(file){return new Promise((resolve,reject)=>{
 if(!file.type.startsWith('image/')){reject(Error('请选择图片文件'));return;}
 const reader=new FileReader();reader.onerror=()=>reject(Error('无法读取图片'));
 reader.onload=()=>{const img=new Image();img.onerror=()=>reject(Error('无法打开图片'));
 img.onload=()=>{const scale=Math.min(1000/img.width,1000/img.height,1),c=document.createElement('canvas');c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
 try{c.getContext('2d',{alpha:false}).drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL('image/jpeg',.72));}catch(e){reject(e)}};
 img.src=reader.result;};reader.readAsDataURL(file);
});}
function startNote(n){
 activeNote=n||null;form.reset();pendingPhoto=null;preview.hidden=true;preview.querySelector('img').removeAttribute('src');
 $('noteHeading').textContent=n?'编辑手记':'写一篇手记';
 $('noteDate').value=n?.date||new Date().toISOString().slice(0,10);
 $('noteTitle').value=n?.title||'';$('noteBody').value=n?.body||'';
 if(n?.photo){pendingPhoto=n.photo;preview.hidden=false;preview.querySelector('img').src=n.photo;}
 open(dialog);setTimeout(()=>$('noteTitle').focus(),0);
}
$('newNote').addEventListener('click',()=>startNote());
imgInput.addEventListener('change',async()=>{const file=imgInput.files?.[0];if(!file)return;try{pendingPhoto=await compress(file);preview.hidden=false;preview.querySelector('img').src=pendingPhoto;}catch(e){alert(e.message)}imgInput.value='';});
$('removeNotePhoto').addEventListener('click',()=>{pendingPhoto=null;preview.hidden=true;preview.querySelector('img').removeAttribute('src');});
form.addEventListener('submit',e=>{
 e.preventDefault();const n={id:activeNote?.id||('n_'+crypto.randomUUID()),date:$('noteDate').value,title:strip($('noteTitle').value,80),body:strip($('noteBody').value,3000),photo:pendingPhoto};
 if(!n.title||!n.date)return alert('请填写日期和标题。');
 const old=app.project();stateReplace(n,activeNote,old.notes);
});
function stateReplace(note,editing,notes){
 const old=app.project();if(editing)old.notes=old.notes.map(n=>n.id===editing.id?note:n);else old.notes.unshift(note);
 try{app.restore(old);renderNotes();close(dialog);go('p5',true);}catch(e){alert(e.message);}
}
function renderNotes(){
 const arr=app.state.notes||[];
 $('journalList').innerHTML=arr.length?arr.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(n=>'<article class="card journal-note"><time datetime="'+esc(n.date)+'">'+esc(n.date)+'</time><h2>'+esc(n.title)+'</h2>'+(n.body?'<p>'+esc(n.body)+'</p>':'')+(n.photo?'<img loading="lazy" src="'+esc(n.photo)+'" alt="'+esc(n.title)+'的手记照片">':'')+'<div class="note-actions"><button class="btn ghost" type="button" data-edit-note="'+esc(n.id)+'">编辑</button><button class="btn ghost" type="button" data-delete-note="'+esc(n.id)+'">删除</button></div></article>').join(''):'<div class="journal-empty"><h2>旅途才刚开始。</h2><p>写下第一家咖啡店、第一张车票，或一顿意外好吃的饭。</p></div>';
}
document.querySelector('#journalList').addEventListener('click',e=>{
 const edit=e.target.closest('[data-edit-note]'),del=e.target.closest('[data-delete-note]');
 if(edit){const n=(app.state.notes||[]).find(x=>x.id===edit.dataset.editNote);if(n)startNote(n);}
 if(del){const old=app.project(),n=old.notes.find(x=>x.id===del.dataset.deleteNote);if(n&&confirm('删除这篇手记？')){old.notes=old.notes.filter(x=>x.id!==n.id);try{app.restore(old);renderNotes();}catch(err){alert(err.message)}}}
});
window.addEventListener('seoul-state',renderNotes);
renderNotes();updateStatus();
if(app.useNet)app.sync();
})();
