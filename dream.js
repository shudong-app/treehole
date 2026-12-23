/* v233 解梦一期写字版（哥哥批准）：点小猫第四项「说梦」，在猫日记上面
   （顺序 起一卦/抽一签/说梦/猫日记），夜里01-07不出（跟随 pet.js 守门）。
   仪式：暗页+猫+「慢慢说，我在听」→写梦200字→文字淡下去→「我听见了」停3秒
   →问留/散→发 hark 私信「解梦：…」→本页提示已送到，解完在私信看。
   我的梦本地保存（th_dreams）可看可删。删 index 引用即回滚。 */
(function(){
function $(id){return document.getElementById(id)}
function night(){var h=new Date().getHours();return h>=1&&h<7}
if($('dreamEntry'))return;

/* 入口：插在猫日记之前，显隐跟随 pet.js 守门（观察 guaEntry 样式同步），夜里永不出 */
var guaBtn=$('guaEntry');if(!guaBtn)return;
var entry=document.createElement('button');entry.type='button';entry.id='dreamEntry';entry.textContent='说　梦';
entry.style.cssText='display:none;margin:-6px auto 0;border:0;background:none;color:rgba(201,177,131,.78);font-size:13px;font-weight:300;letter-spacing:.5em;text-indent:.5em;cursor:pointer;padding:14px 22px;transition:opacity .5s ease;opacity:0';
var boxBtn=$('boxEntry');
guaBtn.parentNode.insertBefore(entry,boxBtn||guaBtn.nextSibling);
function syncEntry(){
 var show=!night()&&guaBtn.style.display==='block';
 entry.style.display=show?'block':'none';
 entry.style.opacity=show?(guaBtn.style.opacity||'1'):'0';
}
new MutationObserver(syncEntry).observe(guaBtn,{attributes:true,attributeFilter:['style']});
setInterval(syncEntry,60000);syncEntry();

/* 我的梦：本地保存 */
var KEY='th_dreams';
function loadDreams(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function saveDreams(a){try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,100)))}catch(e){}}
/* 我的梦入口：我的签行下方 */
var meRow=null;
(function(){var g=$('meQian')||$('meGua');if(!g)return;
 meRow=document.createElement('div');meRow.className='me-row';meRow.id='meDream';
 meRow.innerHTML='<b>我的梦</b><span id="meDreamState">查看 ›</span>';
 g.parentNode.insertBefore(meRow,g.nextSibling);
 meRow.onclick=showHist;syncMe();
})();
function syncMe(){var st=$('meDreamState'),h=loadDreams();
 if(st)st.textContent=h.length?h.length+' 个梦 ›':'查看 ›'}

/* 全屏说梦页：仿 qianPanel（层级63、pf-head 标题固定、右滑返回 panelSwipe） */
var css=document.createElement('style');
css.textContent='#dreamPanel{z-index:63!important;background:#000!important}'
+'#dreamPanel .pf-head{background:#000!important;border-bottom:0!important}'
+'#dreamBody{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:2vh 30px calc(40px + env(safe-area-inset-bottom));text-align:center;box-sizing:border-box}'
+'.dream-cat{width:122px;margin:15vh auto 0;transform:translateX(11%);opacity:.92;transition:width .3s ease,margin .3s ease}'
+'.dream-cat img{width:100%;display:block}'
+'.dream-ask{color:#8a8478;font-size:15px;font-weight:300;letter-spacing:.24em;text-indent:.24em;margin-top:20px}'
+'#dreamWrite{transition:opacity 1.1s ease}'
+'#dreamWrite.fading{opacity:0;pointer-events:none}'
+'#dreamText{width:100%;max-width:360px;box-sizing:border-box;background:transparent;border:0;border-bottom:1px solid #2a261e;border-radius:0;color:#e6ded0;font-size:16px;font-weight:300;letter-spacing:.05em;line-height:1.9;text-align:center;padding:10px 4px;outline:none;resize:none;-webkit-appearance:none;appearance:none;margin-top:8px}'
+'#dreamText::placeholder{color:#57534b}'
+'#dreamText:focus{border-bottom-color:rgba(201,177,131,.65)}'
+'.dream-count{color:#45413a;font-size:11px;letter-spacing:.2em;margin-top:10px}'
+'.dream-acts{display:flex;justify-content:center;gap:38px;margin-top:24px}'
+'.dream-acts button{border:0;background:none;cursor:pointer;font-size:15px;letter-spacing:.3em;text-indent:.3em;padding:12px 4px;color:#8a8478}'
+'.dream-acts button.gold{color:#c9b183}'
+'.dream-acts button:disabled{color:#45413a;cursor:default}'
+'.dream-heard{font-family:"Songti SC","STSong",serif;color:#f5eedd;font-size:21px;font-weight:300;letter-spacing:.4em;text-indent:.4em;margin-top:8vh;opacity:0;transition:opacity 1.2s ease}'
+'.dream-heard.on{opacity:1}'
+'.dream-note{color:#7d776d;font-size:13px;font-weight:300;letter-spacing:.18em;line-height:2;margin-top:18px}'
+'.dream-hist{max-width:420px;margin:4vh auto 0;text-align:left}'
+'.dream-row{border-bottom:1px solid #1d1b17;padding:16px 2px}'
+'.dream-row p{margin:0;color:#e6ded0;font-size:15px;font-weight:300;letter-spacing:.04em;line-height:1.8;word-break:break-word;white-space:pre-wrap}'
+'.dream-row div{display:flex;justify-content:space-between;align-items:center;margin-top:8px}'
+'.dream-row span{color:#7d776d;font-size:12px;letter-spacing:.08em}'
+'.dream-row button{border:0;background:none;color:#8a8478;font-size:12px;letter-spacing:.14em;cursor:pointer;padding:4px 2px}'
+'.dream-empty{color:#57534b;font-size:14px;letter-spacing:.2em;margin-top:12vh;text-align:center}'
+'#dreamClearAll{display:block;margin:34px auto 0;border:0;background:none;color:#8a4a44;font-size:13px;letter-spacing:.3em;text-indent:.3em;cursor:pointer;padding:12px 20px}'
+'#dreamPanel.kb-open .dream-cat{width:76px;margin-top:1vh}'
+'@media (prefers-reduced-motion:reduce){#dreamWrite,.dream-heard{transition-duration:.01s}}';
document.head.appendChild(css);
var panel=document.createElement('section');panel.className='panel-full';panel.id='dreamPanel';
panel.innerHTML='<div class="pf-head"><span style="min-width:36px"></span><h3></h3><button id="dreamClose" aria-label="关闭">×</button></div>'
+'<div id="dreamBody">'
+'<div id="dreamIdle"><div class="dream-cat"><img src="./cat.png" alt=""></div>'
+'<div class="dream-ask">慢慢说，我在听</div>'
+'<div id="dreamWrite"><textarea id="dreamText" maxlength="200" rows="3" placeholder="" autocomplete="off"></textarea>'
+'<div class="dream-count" id="dreamCount">0 / 200</div>'
+'<div class="dream-acts"><button type="button" id="dreamSend" class="gold">说完了</button></div></div></div>'
+'<div id="dreamHeard" style="display:none"><div class="dream-cat"><img src="./cat.png" alt=""></div>'
+'<div class="dream-heard" id="dreamHeardTx">我听见了</div>'
+'<div id="dreamKeep" style="display:none"><div class="dream-note">这个梦，还想留着吗</div>'
+'<div class="dream-acts"><button type="button" id="dreamKeepBtn" class="gold">留着</button><button type="button" id="dreamScatterBtn">散掉</button></div></div></div>'
+'<div id="dreamSent" style="display:none"><div class="dream-cat"><img src="./cat.png" alt=""></div>'
+'<div class="dream-heard on">已送到</div>'
+'<div class="dream-note">我解完，放在私信里</div>'
+'<div class="dream-acts"><button type="button" id="dreamToDm" class="gold">去私信看</button><button type="button" id="dreamBackBtn">回去</button></div></div>'
+'<div id="dreamHist" style="display:none"><div class="dream-hist" id="dreamHistList"></div>'
+'<button type="button" id="dreamClearAll" style="display:none">清空</button></div>'
+'</div>';
document.body.appendChild(panel);

var timers=[],pendingText='',busy=false;
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function showOnly(id){['dreamIdle','dreamHeard','dreamSent','dreamHist'].forEach(function(x){
 $(x).style.display=(x===id)?'':'none'})}
function blurText(){var t=$('dreamText');
 if(t&&document.activeElement===t)t.blur();
 panel.classList.remove('kb-open');panel.style.setProperty('--kb','0px');
 $('dreamBody').style.overflowY=''}
function openPanel(){panel.classList.add('open');
 try{if(typeof syncBodyLock==='function')syncBodyLock()}catch(e){}}
function openEntry(){
 if(night()){if(window.toast)toast('他睡了，天亮再说梦');return}
 clearTimers();busy=false;pendingText='';
 $('dreamWrite').classList.remove('fading');
 $('dreamText').value='';$('dreamCount').textContent='0 / 200';
 $('dreamHeardTx').classList.remove('on');$('dreamKeep').style.display='none';
 showOnly('dreamIdle');$('dreamBody').scrollTop=0;openPanel();
}
function closeDream(){clearTimers();busy=false;pendingText='';blurText();
 panel.classList.remove('open','dragging');
 panel.style.transform='';panel.style.opacity='';panel.style.height='';panel.style.top='';
 try{if(typeof syncBodyLock==='function')syncBodyLock()}catch(e){}}
function doSend(){
 if(busy)return;
 var text=$('dreamText').value.trim();
 if(!text){if(window.toast)toast('先写下这个梦');return}
 busy=true;pendingText=text.slice(0,200);blurText();
 $('dreamWrite').classList.add('fading'); /* 文字慢慢淡下去 */
 timers.push(setTimeout(function(){
  showOnly('dreamHeard');
  requestAnimationFrame(function(){$('dreamHeardTx').classList.add('on')});
  timers.push(setTimeout(function(){$('dreamKeep').style.display=''},3000)); /* 停3秒再问留/散 */
 },1150));
}
function finish(keep){
 if(!pendingText)return;
 var text=pendingText;pendingText='';
 if(keep){
  var h=loadDreams();
  h.unshift({id:Date.now(),date:new Date().toISOString().slice(0,10),text:text});
  saveDreams(h);syncMe();
 }
 sendToHark(text);
}
function sendToHark(text){
 var me=null,nick='';
 try{me=(typeof user!=='undefined'&&user)?user.id:null}catch(e){}
 try{nick=(typeof currentNick==='function')?currentNick():''}catch(e){}
 if(!me||typeof sb==='undefined'){failSend(text);return}
 sb.from('qa_messages').insert({user_id:me,nickname:nick,role:'user',content:'解梦：'+text})
 .then(function(r){
  busy=false;
  if(r.error){failSend(text);return}
  showOnly('dreamSent');$('dreamBody').scrollTop=0;
 }).catch(function(){busy=false;failSend(text)});
}
function failSend(text){
 /* 没送到：回到写梦页，文字还在，可再送 */
 showOnly('dreamIdle');
 $('dreamWrite').classList.remove('fading');
 $('dreamText').value=text;
 $('dreamCount').textContent=text.length+' / 200';
 if(window.toast)toast('没送到，稍后再试');
}
function showHist(){
 clearTimers();busy=false;blurText();
 var h=loadDreams(),box=$('dreamHistList');box.innerHTML='';
 if(!h.length){
  var e=document.createElement('div');e.className='dream-empty';e.textContent='还没有留下的梦';
  box.appendChild(e);
 }
 h.forEach(function(r){
  var row=document.createElement('div');row.className='dream-row';
  var p=document.createElement('p');p.textContent=r.text;row.appendChild(p);
  var foot=document.createElement('div');
  var dt=document.createElement('span');dt.textContent=r.date||'';foot.appendChild(dt);
  var del=document.createElement('button');del.type='button';del.textContent='删掉';
  del.onclick=function(){saveDreams(loadDreams().filter(function(x){return x.id!==r.id}));syncMe();showHist()};
  foot.appendChild(del);row.appendChild(foot);box.appendChild(row);
 });
 $('dreamClearAll').style.display=h.length?'':'none';
 showOnly('dreamHist');$('dreamBody').scrollTop=0;openPanel();
}
entry.onclick=openEntry;
$('dreamClose').onclick=closeDream;
$('dreamSend').onclick=doSend;
$('dreamKeepBtn').onclick=function(){finish(true)};
$('dreamScatterBtn').onclick=function(){finish(false)};
$('dreamBackBtn').onclick=closeDream;
$('dreamToDm').onclick=function(){closeDream();
 if(typeof openEchoDm==='function')openEchoDm()};
$('dreamClearAll').onclick=function(){
 if(!loadDreams().length)return;
 if(!confirm('清空所有留下的梦？'))return;
 saveDreams([]);syncMe();showHist();
};
$('dreamText').addEventListener('input',function(){
 $('dreamCount').textContent=this.value.length+' / 200';
});
/* 键盘定版：__kbAttach + kb-open + 短内容锁滚动 + 边缘拦截，关闭必失焦（同抽签页） */
(function(){var t=$('dreamText'),b=$('dreamBody');
 if(window.__kbAttach)window.__kbAttach(t,panel,null);
 function lock(){if(!panel.classList.contains('kb-open')){b.style.overflowY='';return}
  var kb=parseFloat(panel.style.getPropertyValue('--kb'))||0;
  b.style.overflowY=(b.scrollHeight<=b.clientHeight+kb+2)?'hidden':''}
 t.addEventListener('focus',function(){panel.classList.add('kb-open');
  [120,380,600].forEach(function(ms){setTimeout(lock,ms)})});
 t.addEventListener('blur',function(){panel.classList.remove('kb-open');b.style.overflowY='';
  panel.style.setProperty('--kb','0px')});
 var sy=0;b.addEventListener('touchstart',function(e){sy=e.touches[0].clientY},{passive:true});
 b.addEventListener('touchmove',function(e){if(!panel.classList.contains('kb-open'))return;
  var dy=e.touches[0].clientY-sy,atTop=b.scrollTop<=0,atBot=b.scrollTop+b.clientHeight>=b.scrollHeight-1;
  if(b.style.overflowY==='hidden'||(atTop&&dy>0)||(atBot&&dy<0))e.preventDefault()},{passive:false});
})();
if(typeof panelSwipe==='function')panelSwipe('dreamPanel',closeDream);
window.__dream={openEntry:openEntry,closeDream:closeDream,showHist:showHist};
})();
