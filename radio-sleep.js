/* v271 助眠自主下载:18段先下载后播(未下载点按只下载不播放,根除国内边播边卡),2px细金进度+百分比,全部下载逐个排队可暂停/续下,失败单条重试,长按删单个/顶部删全部;下载走?dl=1绕sw直连服务器算进度,整段入持久缓存核实后才标已下载,已下载本地播断网可听。v270 自然声最优:128kbps/120秒循环/新文件名*128b.mp3(避开v269未补传被旧文件污染的*128缓存;key不变),sw流式先播后台缓存。v254 助眠分类只放服务器自然声18段,SomaFM助眠虚拟频道移走、服务器氛围/深空等改归音乐(不删频道)。v253 自然声本地缓存循环(sw整段下载+Range切片,见文件尾)。v215 耳机页：左右滑切分类/正在播居中（独立文件，删 index 引用即回滚）
   只接管耳机页 radioSheet 内容渲染：正在播/分类/最近听过/类型标签/睡眠定时。
   不动电台定版：波形/频道名/三键/上下首循环顺序/76dvh/下拉关闭/遮罩均原样。
   管理员删频道已在「我的-电台健康监测」，耳机页不再放操作按钮，访客管理员一致。 */
(function(){
'use strict';
var sheet=document.getElementById('radioSheet');
var list=document.getElementById('radioList');
if(!sheet||!list)return;

var SLEEP_EXTRA=[
 {name:'雨声',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/rain128b.mp3',key:'sleep/rain',nat:1},
 {name:'海浪',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/ocean128b.mp3',key:'sleep/ocean',nat:1},
 {name:'篝火',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/fire128b.mp3',key:'sleep/fire',nat:1},
 {name:'夜虫',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/crickets128b.mp3',key:'sleep/crickets',nat:1},
 {name:'风声',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/wind128b.mp3',key:'sleep/wind',nat:1},
 {name:'远雷',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/thunder128b.mp3',key:'sleep/thunder',nat:1},
 {name:'溪流',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/stream128b.mp3',key:'sleep/stream',nat:1},
 {name:'瀑布',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/waterfall128b.mp3',key:'sleep/waterfall',nat:1},
 {name:'林间鸟鸣',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/birds128b.mp3',key:'sleep/birds',nat:1},
 {name:'雨打帐篷',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/tentrain128b.mp3',key:'sleep/tentrain',nat:1},
 {name:'湖边',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/lake128b.mp3',key:'sleep/lake',nat:1},
 {name:'夜火车',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/train128b.mp3',key:'sleep/train',nat:1},
 {name:'咖啡馆',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/cafe128b.mp3',key:'sleep/cafe',nat:1},
 {name:'风扇',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/fan128b.mp3',key:'sleep/fan',nat:1},
 {name:'雪夜风声',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/snowwind128b.mp3',key:'sleep/snowwind',nat:1},
 {name:'蛙鸣',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/frogs128b.mp3',key:'sleep/frogs',nat:1},
 {name:'白噪音',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/whitenoise128b.mp3',key:'sleep/whitenoise',nat:1},
 {name:'棕噪音',url:'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/sleep/brownnoise128b.mp3',key:'sleep/brownnoise',nat:1}
];
var PRESETS=[{name:'爵士',url:'https://stream.srg-ssr.ch/m/rsj/mp3_128'},
 {name:'氛围',url:'https://ice1.somafm.com/groovesalad-128-mp3'},
 {name:'深空',url:'https://ice1.somafm.com/deepspaceone-128-mp3'}];
var CATS=[['all','全部'],['sleep','助眠'],['music','音乐'],['radio','电台']];

function catOf(c){
 /* v254 助眠只认服务器自然声(nat标记或公开桶 sleep/*.mp3);其余一律不进助眠 */
 if(c.nat||/\/sleep\/[a-z]+(128b?)?\.mp3/i.test(c.url||''))return'sleep'; /* v268 128kbps新文件名 rain128.mp3 同认助眠 */
 var n=(c.name||'')+' '+(c.url||'');
 /* 原助眠的服务器SomaFM(氛围/深空/迷雾/夜行/空间站/休斯顿等)移归音乐,不删频道 */
 if(/爵士|古典|流行|民谣|女声|灵魂|独立|八零|旧时光|音乐|文艺|氛围|深空|迷雾|夜行|空间站|休斯顿|jazz|classical|groovesalad|deepspaceone|spacestation|missioncontrol/i.test(n))return'music';
 return'radio';
}
function catName(k){return k==='sleep'?'助眠':k==='music'?'音乐':'电台'}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function playing(){var b=document.getElementById('radioPlay');return !!(b&&b.textContent.indexOf('❚')>-1)}

/* ---------- 样式（特异性压过 #radioSheet>div{height:100%} 与 #radioList>div 旧规则） ---------- */
var st=document.createElement('style');
st.textContent=
'#radioSheet.rs-on{display:flex!important;flex-direction:column!important;overflow:hidden!important}'+
'#radioSheet.rs-on>div{height:auto!important;max-height:none!important}'+
'#radioSheet .rs-head{flex:none;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:2px 2px 14px;cursor:pointer}'+
'#radioSheet .rs-now{font-size:20px;font-weight:300;letter-spacing:2px;color:#e8c98a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'#radioSheet .rs-now.idle{color:#7d776d}'+
'#radioSheet .rs-wave{display:flex;align-items:flex-end;gap:3px;height:16px;flex:none}'+'#radioSheet .rs-head .rs-wave{margin:8px auto 0;justify-content:center}'+'#radioSheet #radioList .rs-wave{margin-left:14px}'+'#radioSheet .rs-scroll{transition:opacity .18s ease}'+
'#radioSheet .rs-wave i{width:3px;height:4px;border-radius:2px;background:#c9b183;opacity:.35}'+
'#radioSheet .rs-wave.on i{opacity:1;animation:rsWave 1s ease-in-out infinite alternate}'+
'#radioSheet .rs-wave.on i:nth-child(2){animation-delay:.15s}#radioSheet .rs-wave.on i:nth-child(3){animation-delay:.3s}#radioSheet .rs-wave.on i:nth-child(4){animation-delay:.45s}'+
'@keyframes rsWave{from{height:4px}to{height:16px}}'+
'#radioSheet .rs-cats{flex:none;display:flex;gap:26px;padding:0 2px 12px;border-bottom:1px solid #262626}'+
'#radioSheet .rs-cats button{background:transparent;border:0;padding:2px 0;font-size:15px;color:#7d776d;cursor:pointer}'+
'#radioSheet .rs-cats button.on{color:#e8c98a}'+
'#radioSheet .rs-recent{flex:none;display:flex;gap:22px;padding:12px 2px 2px;overflow-x:auto}'+
'#radioSheet .rs-recent button{background:transparent;border:0;padding:0;font-size:13px;color:#a99f8d;cursor:pointer;white-space:nowrap}'+
'#radioSheet .rs-recent .rs-rlab{font-size:13px;color:#5c554b;white-space:nowrap}'+
'#radioSheet .rs-scroll{flex:1!important;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;margin:0 -24px;padding:0 24px}'+
'#radioSheet #radioList>div{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1d1d1d;padding:18px 2px!important;cursor:pointer}'+
'#radioSheet #radioList .rs-nm{font-size:17px;color:#f3ead9}'+
'#radioSheet #radioList .rs-nm.cur{color:#e8c98a}'+
'#radioSheet #radioList .rs-tag{font-size:12px;color:#7d776d;flex:none;margin-left:14px}'+
'#radioSheet .rs-timer{flex:none;display:flex;align-items:center;gap:24px;padding:14px 2px 2px;border-top:1px solid #262626}'+
'#radioSheet .rs-timer .rs-tlab{font-size:13px;color:#7d776d}'+
'#radioSheet .rs-timer button{background:transparent;border:0;padding:2px 0;font-size:15px;color:#7d776d;cursor:pointer}'+
'#radioSheet .rs-timer button.on{color:#e8c98a}'+
'#radioSheet .rs-timer .rs-left{margin-left:auto;font-size:12px;color:#a99f8d}'+
'#radioSheet .rs-dlbar{flex:none;display:none;flex-direction:column;gap:8px;padding:12px 2px 4px}'+
'#radioSheet .rs-dlbar.on{display:flex}'+
'#radioSheet .rs-dlrow{display:flex;align-items:center;gap:18px}'+
'#radioSheet .rs-dlinfo{font-size:13px;color:#a99f8d;cursor:pointer}'+
'#radioSheet .rs-dlall{margin-left:auto;background:transparent;border:0;padding:2px 0;font-size:14px;color:#e8c98a;cursor:pointer}'+
'#radioSheet .rs-dltrack{height:2px;background:#262626;border-radius:1px;overflow:hidden}'+
'#radioSheet .rs-dltrack i{display:block;height:100%;width:0;background:#c9b183;transition:width .25s ease}'+
'#radioSheet #radioList>div.rs-sleep{flex-direction:column;align-items:stretch;gap:10px}'+
'#radioSheet .rs-rowline{display:flex;justify-content:space-between;align-items:center;width:100%}'+
'#radioSheet .rs-dlst{font-size:12px;color:#7d776d;flex:none;margin-left:14px;white-space:nowrap}'+
'#radioSheet .rs-dlst.done{color:#a99f8d}#radioSheet .rs-dlst.ing{color:#e8c98a}#radioSheet .rs-dlst.err{color:#e08a82}'+
'#radioSheet .rs-dlprog{height:2px;background:#1d1d1d;border-radius:1px;overflow:hidden;width:100%}'+
'#radioSheet .rs-dlprog i{display:block;height:100%;width:0;background:#c9b183;transition:width .2s ease}'+
'#radioSheet .rs-dlprog.done i{opacity:.45}';
document.head.appendChild(st);

/* ---------- 结构：复用 radioList 节点，外包滚动区；头/分类/最近/定时为新节点 ---------- */
sheet.classList.add('rs-on');
var pages=sheet.children[0];
var head=document.createElement('div');head.className='rs-head';
head.innerHTML='<div class="rs-now idle">未播放</div><div class="rs-wave"><i></i><i></i><i></i><i></i></div>';
var cats=document.createElement('div');cats.className='rs-cats';
cats.innerHTML=CATS.map(function(c){return '<button type="button" data-cat="'+c[0]+'">'+c[1]+'</button>'}).join('');
var recent=document.createElement('div');recent.className='rs-recent';
var dlbar=document.createElement('div');dlbar.className='rs-dlbar';
dlbar.innerHTML='<div class="rs-dlrow"><span class="rs-dlinfo"></span><button type="button" class="rs-dlall"></button></div><div class="rs-dltrack"><i></i></div>';
var scroll=document.createElement('div');scroll.className='rs-scroll';
scroll.appendChild(list);
var timer=document.createElement('div');timer.className='rs-timer';
timer.innerHTML='<span class="rs-tlab">睡眠定时</span>'+[0,15,30,60].map(function(m){
 return '<button type="button" data-min="'+m+'">'+(m?m:'关')+'</button>'}).join('')+'<span class="rs-left"></span>';
if(pages&&pages!==list)pages.remove();
sheet.appendChild(head);sheet.appendChild(cats);sheet.appendChild(dlbar);sheet.appendChild(recent);
sheet.appendChild(scroll);sheet.appendChild(timer);

var curCat='all',chans=[],timerMin=0,timerEnd=0,timerArmed=false,wasPlaying=false;

function recentList(){try{return JSON.parse(localStorage.getItem('th_radio_recent')||'[]').map(function(x){if(x&&x.url&&x.url.indexOf('./')===0)x.url=new URL(x.url,location.href).href;if(x&&x.url)x.url=x.url.replace(/(\/public\/sleep\/[a-z]+)(128)?\.mp3$/,'$1128b.mp3');return x}) /* v268 最近听过的旧64k自然声地址升128k新文件 */.filter(function(x){return !(x&&/ice\.somafm\.com\/(dronezone|deepspaceone|groovesalad|dz2|synphaera|n5md|darkzone|groovesalad2|gsclassic|fluid|lush)(-|\/|$)/i.test(x.url||''))})}catch(e){return[]}} /* v254 已移走的SomaFM虚拟助眠不再出现在最近(服务器同名频道地址不同,不受影响) */
function pushRecent(name,url){
 if(!name||!url)return;
 var r=recentList().filter(function(x){return x.url!==url});
 r.unshift({name:name,url:url});r=r.slice(0,3);
 try{localStorage.setItem('th_radio_recent',JSON.stringify(r))}catch(e){}
}

/* ---------- v271 助眠自主下载 ---------- */
var DL_SIZE=1920813; /* 每段约1.9MB,18段约34.6MB */
var dl={},dlAll={on:false,paused:false};
function isNat(c){return !!(c&&c.url&&/\/sleep\/[a-z]+128b\.mp3/.test(c.url))}
function dlSt(url){return dl[url]||(dl[url]={st:'none',pct:0,loaded:0,ctrl:null,promise:null})}
function fmtMB(b){return (b/1000000).toFixed(1)+'MB'}
function dlDoneCount(){return SLEEP_EXTRA.filter(function(x){return dlSt(x.url).st==='done'}).length}
function dlStatusText(c){
 var d=dlSt(c.url);
 if(d.st==='done')return '✓ 已下载';
 if(d.st==='ing')return '下载中 '+d.pct+'%';
 if(d.st==='err')return '失败·重试';
 return '↓ '+fmtMB(DL_SIZE);
}
function drawDlBar(){
 dlbar.classList.toggle('on',curCat==='sleep');
 if(curCat!=='sleep')return;
 var done=dlDoneCount(),loaded=0,ing=false;
 SLEEP_EXTRA.forEach(function(x){var d=dlSt(x.url);
  if(d.st==='done')loaded+=DL_SIZE;else if(d.st==='ing'){loaded+=d.loaded||0;ing=true}});
 var info=dlbar.querySelector('.rs-dlinfo'),btn=dlbar.querySelector('.rs-dlall'),fill=dlbar.querySelector('.rs-dltrack i');
 info.textContent='已下载 '+done+'/18 · '+fmtMB(done*DL_SIZE)+(done?' · 点此删全部':'');
 btn.textContent=dlAll.on?(dlAll.paused?'继续下载':'暂停'):(done>=18?'全部已下载':'全部下载');
 btn.style.color=done>=18&&!dlAll.on?'#7d776d':'#e8c98a';
 fill.style.width=Math.min(100,loaded/(DL_SIZE*18)*100)+'%';
}
function updateDlUI(){
 drawDlBar();
 list.querySelectorAll('[data-dlurl]').forEach(function(row){
  var url=row.getAttribute('data-dlurl'),d=dlSt(url);
  var st=row.querySelector('.rs-dlst'),prog=row.querySelector('.rs-dlprog'),fill=row.querySelector('.rs-dlprog i');
  if(st){st.textContent=dlStatusText({url:url});st.className='rs-dlst'+(d.st==='done'?' done':d.st==='ing'?' ing':d.st==='err'?' err':'')}
  if(prog)prog.className='rs-dlprog'+(d.st==='done'?' done':'');
  if(fill)fill.style.width=(d.st==='done'?100:d.st==='ing'?d.pct:0)+'%';
 });
}
function refreshDlState(){
 if(!window.caches){updateDlUI();return}
 caches.open('treehole-media-v1').then(function(cache){
  return Promise.all(SLEEP_EXTRA.map(function(x){
   return cache.match(x.url,{ignoreVary:true}).then(function(hit){
    var d=dlSt(x.url);
    if(d.st!=='ing'){d.st=hit?'done':'none';d.pct=hit?100:0;d.loaded=hit?DL_SIZE:0}
   }).catch(function(){});
  }));
 }).then(updateDlUI).catch(function(){});
}
function downloadOne(c){
 var d=dlSt(c.url);
 if(d.st==='done')return Promise.resolve(true);
 if(d.st==='ing'&&d.promise)return d.promise;
 d.st='ing';d.pct=0;d.loaded=0;updateDlUI();
 var ctrl=(typeof AbortController!=='undefined')?new AbortController():null;
 d.ctrl=ctrl;
 d.promise=fetch(c.url+'?dl=1',{cache:'no-store',signal:ctrl?ctrl.signal:undefined}).then(function(res){
  if(!res.ok)throw new Error('dl '+res.status);
  var total=parseInt(res.headers.get('content-length')||'',10)||DL_SIZE;
  if(res.body&&res.body.getReader){
   var reader=res.body.getReader(),chunks=[];
   function step(){return reader.read().then(function(r){
    if(r.done)return new Blob(chunks,{type:'audio/mpeg'});
    chunks.push(r.value);d.loaded+=r.value.byteLength;
    var pct=Math.min(99,Math.floor(d.loaded/total*100));
    if(pct!==d.pct){d.pct=pct;updateDlUI()}
    return step();
   })}
   return step();
  }
  return res.arrayBuffer().then(function(buf){d.loaded=buf.byteLength;return new Blob([buf],{type:'audio/mpeg'})});
 }).then(function(blob){
  if(blob.size<100000)throw new Error('dl short');
  return caches.open('treehole-media-v1').then(function(cache){
   return cache.put(c.url,new Response(blob,{headers:{'Content-Type':'audio/mpeg','Content-Length':String(blob.size),'Cache-Control':'public, max-age=31536000, immutable'}}))
    .then(function(){return cache.match(c.url,{ignoreVary:true})});
  }).then(function(hit){if(!hit)throw new Error('dl cache miss')});
 }).then(function(){
  d.st='done';d.pct=100;d.loaded=DL_SIZE;d.ctrl=null;d.promise=null;updateDlUI();return true;
 }).catch(function(e){
  var aborted=e&&e.name==='AbortError';
  d.st=aborted?'none':'err';d.pct=0;d.loaded=0;d.ctrl=null;d.promise=null;updateDlUI();
  if(!aborted&&window.toast)toast(c.name+'下载失败，点重试');
  return false;
 });
 return d.promise;
}
function cancelDownload(c){
 var d=dlSt(c.url);
 if(d.st==='ing'&&d.ctrl)d.ctrl.abort();
}
function downloadAll(){
 if(dlAll.on){ /* 暂停/继续:当前段下完后停在下一段前 */
  dlAll.paused=!dlAll.paused;drawDlBar();
  if(window.toast)toast(dlAll.paused?'已暂停，当前段下完停':'继续下载');
  return;
 }
 if(dlDoneCount()>=18)return;
 dlAll.on=true;dlAll.paused=false;drawDlBar();
 if(window.toast)toast('开始下载，保持树洞在前台');
 (function next(){
  if(!dlAll.on)return;
  if(dlAll.paused){setTimeout(next,600);return}
  var c=SLEEP_EXTRA.filter(function(x){return dlSt(x.url).st!=='done'})[0];
  if(!c){dlAll.on=false;drawDlBar();if(window.toast)toast('助眠全部下载好');return}
  downloadOne(c).then(function(ok){
   if(!ok&&dlSt(c.url).st==='err'){dlAll.on=false;drawDlBar();return} /* 失败停队列,单条重试后可再全部下载续 */
   next();
  });
 })();
}
function stopIfPlaying(url){
 if(window.__curRadioUrl===url){
  if(window.__radioStop)window.__radioStop();
  window.__curRadioUrl='';window.__curRadioName='';
  try{localStorage.removeItem('th_radio_cur')}catch(e){}
  var ne=document.getElementById('radioChanName');if(ne)ne.textContent='';
 }
}
function deleteDownload(c){
 stopIfPlaying(c.url);
 var d=dlSt(c.url);d.st='none';d.pct=0;d.loaded=0;
 if(window.caches)caches.open('treehole-media-v1').then(function(cache){return cache.delete(c.url)}).then(updateDlUI).catch(function(){});
 updateDlUI();drawHead();
 if(window.toast)toast('已删除'+c.name+'下载');
}
function deleteAllDownloads(){
 var done=dlDoneCount();if(!done)return;
 if(!window.confirm('删除全部助眠下载？释放约 '+fmtMB(done*DL_SIZE)))return;
 SLEEP_EXTRA.forEach(function(x){stopIfPlaying(x.url);cancelDownload(x);var d=dlSt(x.url);d.st='none';d.pct=0;d.loaded=0});
 dlAll.on=false;dlAll.paused=false;
 if(window.caches)caches.open('treehole-media-v1').then(function(cache){
  return Promise.all(SLEEP_EXTRA.map(function(x){return cache.delete(x.url)}));
 }).then(updateDlUI).catch(function(){});
 updateDlUI();drawHead();
 if(window.toast)toast('助眠下载已删');
}
dlbar.querySelector('.rs-dlall').onclick=downloadAll;
dlbar.querySelector('.rs-dlinfo').onclick=deleteAllDownloads;

function playChan(c){
 if(isNat(c)&&dlSt(c.url).st!=='done'){ /* v271 未下载只下载不播放 */
  if(dlSt(c.url).st==='ing')cancelDownload(c);else{downloadOne(c);if(window.toast)toast('先下载 '+c.name+'，好了点播放')}
  return;
 }
 pushRecent(c.name,c.url);
 if(window.__radioPlayUrl)window.__radioPlayUrl(c.name,'',c.url);
 if(window.__radioSheetClose)window.__radioSheetClose();
 else sheet.style.transform='translateY(105%)';
}
function drawRecent(){
 var r=recentList();
 recent.style.display=r.length?'flex':'none';
 recent.innerHTML=r.length?'<span class="rs-rlab">最近</span>'+r.map(function(c,i){
  return '<button type="button" data-recent="'+i+'">'+esc(c.name)+'</button>'}).join(''):'';
 recent.querySelectorAll('[data-recent]').forEach(function(b){
  b.onclick=function(){playChan(r[+b.dataset.recent])}});
}
function drawHead(){
 var nm=window.__curRadioName||'';
 var now=head.querySelector('.rs-now');
 now.textContent=nm||'未播放';
 now.classList.toggle('idle',!nm);
 head.querySelector('.rs-wave').classList.toggle('on',playing());
}
function drawCats(){
 cats.querySelectorAll('[data-cat]').forEach(function(b){
  b.classList.toggle('on',b.dataset.cat===curCat)});
}
function drawTimer(){
 timer.querySelectorAll('[data-min]').forEach(function(b){
  b.classList.toggle('on',+b.dataset.min===timerMin)});
 var left=timer.querySelector('.rs-left');
 if(timerEnd){var s=Math.max(0,Math.round((timerEnd-Date.now())/1000));
  left.textContent='剩 '+Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
 else left.textContent=timerMin?'播放后计时':'';
}
function drawList(){
 drawHead();drawCats();drawRecent();drawTimer();drawDlBar();
 list.innerHTML='';
 chans.filter(function(c){return curCat==='all'||catOf(c)===curCat}).forEach(function(c){
  var cur=!!window.__curRadioUrl&&window.__curRadioUrl===c.url;
  var row=document.createElement('div');
  if(isNat(c)){
   var d=dlSt(c.url);
   row.className='rs-sleep';row.setAttribute('data-dlurl',c.url);
   row.innerHTML='<span class="rs-rowline"><span class="rs-nm'+(cur?' cur':'')+'">'+esc(c.name)+'</span>'
    +(cur?'<span class="rs-wave on"><i></i><i></i><i></i><i></i></span>':'')
    +'<span class="rs-dlst'+(d.st==='done'?' done':d.st==='ing'?' ing':d.st==='err'?' err':'')+'">'+dlStatusText(c)+'</span></span>'
    +'<span class="rs-dlprog'+(d.st==='done'?' done':'')+'"><i style="width:'+(d.st==='done'?100:d.st==='ing'?d.pct:0)+'%"></i></span>';
   var lpTimer=null,lpFired=false;
   row.addEventListener('touchstart',function(){lpFired=false;
    if(dlSt(c.url).st==='done')lpTimer=setTimeout(function(){lpFired=true;deleteDownload(c)},650)},{passive:true});
   row.addEventListener('touchend',function(){clearTimeout(lpTimer)},{passive:true});
   row.addEventListener('touchmove',function(){clearTimeout(lpTimer)},{passive:true});
   row.onclick=function(){if(lpFired){lpFired=false;return}playChan(c)};
  }else{
   row.innerHTML='<span class="rs-nm'+(cur?' cur':'')+'">'+esc(c.name)+'</span>'
    +(cur?'<span class="rs-wave on"><i></i><i></i><i></i><i></i></span>'
         :'<span class="rs-tag">'+catName(catOf(c))+'</span>');
   row.onclick=function(){playChan(c)};
  }
  list.appendChild(row);
 });
 if(!list.children.length)list.innerHTML='<div><span class="rs-nm" style="color:#7d776d">暂无频道</span></div>';
}
function withSleepExtra(data){
 var out=(data||[]).slice();
 SLEEP_EXTRA.forEach(function(x){
  if(!out.some(function(c){return new RegExp('[/-]'+x.key+'(128b?)?(\\.|-|/|$)').test(c.url||'')})) /* v268 去重认128后缀,防服务器同名频道与自然声重复 */
   out.push({name:x.name,url:x.url,sort:999,nat:!!x.nat});
 });
 return out;
}
function render(){
 function fallback(){
  var cached=null;
  try{cached=JSON.parse(localStorage.getItem('th_radio_server_cache')||'null')}catch(e){}
  chans=withSleepExtra(cached&&cached.length?cached:PRESETS);drawList();
 }
 if(typeof sb==='undefined'){fallback();return}
 sb.from('radio_channels').select('*').order('sort').then(function(r){
  if(r.error||!r.data||!r.data.length){fallback();return}
  try{localStorage.setItem('th_radio_server_cache',JSON.stringify(r.data))}catch(e){}
  chans=withSleepExtra(r.data.slice().sort(function(a,b){return (a.sort||0)-(b.sort||0)}));
  drawList();
 },fallback);
}
window.__radioRenderList=render;

/* 旧渲染（管理员身份变化时内部 renderList）若把删除按钮写回列表，立即用新渲染覆盖 */
var fixing=false;
new MutationObserver(function(){
 if(fixing)return;
 var hasDel=[].some.call(list.querySelectorAll('button'),function(b){return b.textContent==='删除'});
 if(hasDel){fixing=true;render();setTimeout(function(){fixing=false},300)}
}).observe(list,{childList:true});

/* 打开耳机页：22点后默认助眠+定时30（仅选中不自动播），白天默认全部 */
var origOpen=window.__radioSheetOpen;
if(origOpen)window.__radioSheetOpen=function(){
 var night=new Date().getHours()>=22;
 curCat=night?'sleep':'all';
 if(night&&!timerEnd){timerMin=30;timerArmed=true}
 refreshDlState();
 origOpen();
};
cats.querySelectorAll('[data-cat]').forEach(function(b){
 b.onclick=function(){curCat=b.dataset.cat;scroll.scrollTop=0;drawList()}});
head.onclick=function(){var b=document.getElementById('radioPlay');if(b)b.click();setTimeout(drawHead,60)};

/* 睡眠定时：选中后播放中立即计时，未播则播放开始时计时；手动暂停取消；切台不取消。
   iOS 不允许网页调音量，渐弱尽力而为（桌面有效），到点停播。 */
timer.querySelectorAll('[data-min]').forEach(function(b){
 b.onclick=function(){
  timerMin=+b.dataset.min;timerEnd=0;timerArmed=timerMin>0;
  if(timerMin&&playing()){timerEnd=Date.now()+timerMin*60000;timerArmed=false}
  drawTimer();
 }});
var origPlay=window.__radioPlayUrl;
if(origPlay)window.__radioPlayUrl=function(name,sub,url){
 pushRecent(name,url);origPlay(name,sub,url);setTimeout(drawList,80);
};
setInterval(function(){
 var p=playing();
 if(p&&!wasPlaying&&timerArmed&&timerMin){
  timerEnd=Date.now()+timerMin*60000;timerArmed=false;drawTimer();
 }
 if(!p&&wasPlaying&&timerEnd){ /* 手动暂停/停播：取消定时 */
  timerEnd=0;timerMin=0;timerArmed=false;drawTimer();
 }
 wasPlaying=p;
 if(timerEnd){
  drawTimer();
  if(Date.now()>=timerEnd){
   timerEnd=0;timerMin=0;timerArmed=false;
   if(window.__radioStop)window.__radioStop();
   if(window.toast)toast('睡眠定时到，已停播');
   drawTimer();drawHead();
  }
 }
 if(sheet.style.transform.indexOf('105%')<0)drawHead();
},1000);

/* 自然声循环：电台 audio 在闭包内未暴露，借 play 钩子捕获实例。
   __radioPlayUrl 同步触发 audio.play()，pendingLoop 只作用于紧随的那次 play，
   不碰 bgm/留声的 audio；切普通频道恢复 loop=false，暂停/继续 loop 保持。 */
var pendingLoop=null,radioAudio=null;
var origAudioPlay=HTMLAudioElement.prototype.play;
HTMLAudioElement.prototype.play=function(){
 if(pendingLoop!==null){radioAudio=this;this.loop=pendingLoop;pendingLoop=null}
 return origAudioPlay.apply(this,arguments);
};
var origPlay2=window.__radioPlayUrl;
if(origPlay2)window.__radioPlayUrl=function(name,sub,url){
 pendingLoop=/\/sleep\/[a-z]+(128b?)?\.mp3/.test(url||''); /* v268 新文件名同样本地loop */
 var isNat=pendingLoop;
 origPlay2(name,sub,url);
 if(pendingLoop!==null){ /* play 未同步发生（异常路径）：直接改已捕获实例 */
  if(radioAudio)radioAudio.loop=pendingLoop;
  pendingLoop=null;
 }
 /* v253 自然声本地缓存: sw.js 首次整段下载存持久缓存后本地 loop 循环, 不再每4分钟境外重连。
    这里只在未缓存时提示稍等(播放已同步启动, 不破坏 iOS 手势播放); 已缓存直接本地出声无提示。 */
 /* v271 已下载才进播放,本地出声无提示 */
};

/* 左右滑切分类：横向占优（dx>72 且 dx>|dy|*1.4，同 v208）才切；
   竖向滚动与下拉关闭（手指落下列表顶部才触发）不抢。切后内容淡入、标签同步，
   到头不循环。横向锁定后 preventDefault 并复位下拉位移，滑后抑制误点。 */
var swX=null,swY=0,swLock=false,swMoved=false;
function switchCat(dir){
 var idx=CATS.findIndex(function(c){return c[0]===curCat});
 var next=idx+dir;
 if(next<0||next>=CATS.length)return;
 curCat=CATS[next][0];scroll.scrollTop=0;
 scroll.style.opacity='0';
 drawList();
 requestAnimationFrame(function(){scroll.style.opacity='1'});
}
sheet.addEventListener('touchstart',function(e){
 if(e.touches.length!==1){swX=null;return}
 swX=e.touches[0].clientX;swY=e.touches[0].clientY;swLock=false;swMoved=false;
},{passive:true});
sheet.addEventListener('touchmove',function(e){
 if(swX===null||e.touches.length!==1)return;
 var dx=e.touches[0].clientX-swX,dy=e.touches[0].clientY-swY;
 if(!swLock&&Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy)*1.4)swLock=true;
 if(swLock){
  e.preventDefault();
  if(sheet.style.transform&&sheet.style.transform.indexOf('translateY(105%')<0)
   sheet.style.transform='translateY(0)';
  if(Math.abs(dx)>72&&Math.abs(dx)>Math.abs(dy)*1.4&&!swMoved){
   swMoved=true;switchCat(dx<0?1:-1);
  }
 }
},{passive:false});
sheet.addEventListener('touchend',function(){
 if(swMoved){
  var kill=function(ev){ev.stopPropagation();ev.preventDefault();
   document.removeEventListener('click',kill,true)};
  document.addEventListener('click',kill,true);
  setTimeout(function(){document.removeEventListener('click',kill,true)},350);
 }
 swX=null;swLock=false;
},{passive:true});

refreshDlState();
render();
})();
