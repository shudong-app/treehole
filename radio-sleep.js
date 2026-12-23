/* v214 耳机页助眠优化（独立文件，删 index 引用即回滚）
   只接管耳机页 radioSheet 内容渲染：正在播/分类/最近听过/类型标签/睡眠定时。
   不动电台定版：波形/频道名/三键/上下首循环顺序/76dvh/下拉关闭/遮罩均原样。
   管理员删频道已在「我的-电台健康监测」，耳机页不再放操作按钮，访客管理员一致。 */
(function(){
'use strict';
var sheet=document.getElementById('radioSheet');
var list=document.getElementById('radioList');
if(!sheet||!list)return;

var SLEEP_EXTRA=[
 {name:'沉眠',url:'https://ice.somafm.com/dronezone',key:'dronezone'},
 {name:'深空',url:'https://ice.somafm.com/deepspaceone',key:'deepspaceone'},
 {name:'氛围',url:'https://ice.somafm.com/groovesalad',key:'groovesalad'},
 {name:'沉眠二台',url:'https://ice.somafm.com/dz2-128-mp3',key:'dz2'},
 {name:'星云',url:'https://ice.somafm.com/synphaera-128-mp3',key:'synphaera'},
 {name:'深夜',url:'https://ice.somafm.com/n5md-128-mp3',key:'n5md'},
 {name:'暗夜',url:'https://ice.somafm.com/darkzone-128-mp3',key:'darkzone'},
 {name:'氛围二台',url:'https://ice.somafm.com/groovesalad2-128-mp3',key:'groovesalad2'},
 {name:'氛围经典',url:'https://ice.somafm.com/gsclassic-128-mp3',key:'gsclassic'},
 {name:'夜流',url:'https://ice.somafm.com/fluid-128-mp3',key:'fluid'},
 {name:'柔声',url:'https://ice.somafm.com/lush-128-mp3',key:'lush'}
];
var PRESETS=[{name:'爵士',url:'https://stream.srg-ssr.ch/m/rsj/mp3_128'},
 {name:'氛围',url:'https://ice1.somafm.com/groovesalad-128-mp3'},
 {name:'深空',url:'https://ice1.somafm.com/deepspaceone-128-mp3'}];
var CATS=[['all','全部'],['sleep','助眠'],['music','音乐'],['radio','电台']];

function catOf(c){
 var n=(c.name||'')+' '+(c.url||'');
 if(/氛围|深空|沉眠|迷雾|夜行|空间站|休斯顿|助眠|雨声|篝火|海浪|白噪音|星云|深夜|暗夜|夜流|柔声|dronezone|deepspaceone|groovesalad|spacestation|missioncontrol|dz2|synphaera|n5md|darkzone|gsclassic|fluid|lush/i.test(n))return'sleep';
 if(/爵士|古典|流行|民谣|女声|灵魂|独立|八零|旧时光|音乐|文艺|jazz|classical/i.test(n))return'music';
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
'#radioSheet .rs-head{flex:none;display:flex;justify-content:space-between;align-items:center;padding:2px 2px 14px;cursor:pointer}'+
'#radioSheet .rs-now{font-size:20px;font-weight:300;letter-spacing:2px;color:#e8c98a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'#radioSheet .rs-now.idle{color:#7d776d}'+
'#radioSheet .rs-wave{display:flex;align-items:flex-end;gap:3px;height:16px;flex:none;margin-left:14px}'+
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
'#radioSheet .rs-timer .rs-left{margin-left:auto;font-size:12px;color:#a99f8d}';
document.head.appendChild(st);

/* ---------- 结构：复用 radioList 节点，外包滚动区；头/分类/最近/定时为新节点 ---------- */
sheet.classList.add('rs-on');
var pages=sheet.children[0];
var head=document.createElement('div');head.className='rs-head';
head.innerHTML='<div class="rs-now idle">未播放</div><div class="rs-wave"><i></i><i></i><i></i><i></i></div>';
var cats=document.createElement('div');cats.className='rs-cats';
cats.innerHTML=CATS.map(function(c){return '<button type="button" data-cat="'+c[0]+'">'+c[1]+'</button>'}).join('');
var recent=document.createElement('div');recent.className='rs-recent';
var scroll=document.createElement('div');scroll.className='rs-scroll';
scroll.appendChild(list);
var timer=document.createElement('div');timer.className='rs-timer';
timer.innerHTML='<span class="rs-tlab">睡眠定时</span>'+[0,15,30,60].map(function(m){
 return '<button type="button" data-min="'+m+'">'+(m?m:'关')+'</button>'}).join('')+'<span class="rs-left"></span>';
if(pages&&pages!==list)pages.remove();
sheet.appendChild(head);sheet.appendChild(cats);sheet.appendChild(recent);
sheet.appendChild(scroll);sheet.appendChild(timer);

var curCat='all',chans=[],timerMin=0,timerEnd=0,timerArmed=false,wasPlaying=false;

function recentList(){try{return JSON.parse(localStorage.getItem('th_radio_recent')||'[]')}catch(e){return[]}}
function pushRecent(name,url){
 if(!name||!url)return;
 var r=recentList().filter(function(x){return x.url!==url});
 r.unshift({name:name,url:url});r=r.slice(0,3);
 try{localStorage.setItem('th_radio_recent',JSON.stringify(r))}catch(e){}
}
function playChan(c){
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
 drawHead();drawCats();drawRecent();drawTimer();
 list.innerHTML='';
 chans.filter(function(c){return curCat==='all'||catOf(c)===curCat}).forEach(function(c){
  var cur=!!window.__curRadioUrl&&window.__curRadioUrl===c.url;
  var row=document.createElement('div');
  row.innerHTML='<span class="rs-nm'+(cur?' cur':'')+'">'+esc(c.name)+'</span>'
   +(cur?'<span class="rs-wave on"><i></i><i></i><i></i><i></i></span>'
        :'<span class="rs-tag">'+catName(catOf(c))+'</span>');
  row.onclick=function(){playChan(c)};
  list.appendChild(row);
 });
 if(!list.children.length)list.innerHTML='<div><span class="rs-nm" style="color:#7d776d">暂无频道</span></div>';
}
function withSleepExtra(data){
 var out=(data||[]).slice();
 SLEEP_EXTRA.forEach(function(x){
  if(!out.some(function(c){return new RegExp('[/-]'+x.key+'(-|/|$)').test(c.url||'')}))
   out.push({name:x.name,url:x.url,sort:999});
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

render();
})();
