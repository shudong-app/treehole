/* v282 说话统一闸门：进页句与定时句距上次说话不足 pet_interval 秒不说（首次进页保留1.2秒先说，离开够久回来才再说）；改间隔立即重排定时；设置每60秒节流重读，访客不刷新跟上。v278 气泡降低贴近猫头：place() 气泡顶由猫画布顶-24 改为 -(字号+2)，默认12px字时降低10px，气泡底约齐画布顶、距可见猫头约6px（猫图顶部透明边），不压猫头、不撞语音条/头像。v251 hark页猫返回原始版：尾巴权重与摇尾公式恢复 v247 前原版（blob权重），撤销 v248/v250 改动。v232 点猫只出入口不出话语，话语自己随机出、首次点我引导保留。v226 小猫即 hark 本人形象，台词第一人称。v224 管理员小猫设置（settings pet_* 键，访客读管理员写）。v223 猫守门：问候句只显示、hark 说话、点猫出起一卦。原 v222 小猫贴着问候句：哥哥原文件动画（呼吸/抖耳/摇尾/深呼吸），无按钮，自动+点按触发。删 index 引用即回滚。 */
(function(){
var qa=document.getElementById('qaView'),status=document.getElementById('qaStatus');if(!qa||!status||document.getElementById('petCat'))return;
var CFG={lines:null,dream:null,speak:true,guide:true,interval:90,dur:4,font:12,size:122};
var cv=document.createElement('canvas');cv.id='petCat';cv.width=510;cv.height=308;
cv.setAttribute('aria-label','蜷着睡觉的猫');
cv.style.cssText='position:absolute;left:50%;transform:translateX(calc(-50% + 13px));width:'+CFG.size+'px;height:auto;pointer-events:auto;touch-action:pan-x;-webkit-tap-highlight-color:transparent;z-index:5';
qa.style.position='relative';
qa.insertBefore(cv,status);
function place(){var pt=parseFloat(getComputedStyle(status).paddingTop)||0;var t=status.offsetTop+pt-(CFG.size*308/510)+3;cv.style.top=t+'px';cv.style.width=CFG.size+'px';cv.style.transform='translateX(calc(-50% + '+(56/510*CFG.size)+'px))';if(typeof bubble!=='undefined'){bubble.style.top=(t-(CFG.font+2))+'px';bubble.style.fontSize=CFG.font+'px'}}
place();window.addEventListener('resize',place);
/* 问候句只显示：捕获阶段拦截点击（qaDoor 每10分钟重设 onclick，拦截在父层最稳） */
status.style.cursor='default';
qa.addEventListener('click',function(e){if(e.target===status||status.contains(e.target)){e.preventDefault();e.stopPropagation()}},true);
/* hark 说话气泡 */
var bubble=document.createElement('div');bubble.id='petSay';
bubble.style.cssText='position:absolute;left:50%;transform:translateX(-50%) translateY(4px);color:rgba(201,177,131,.85);font-size:'+CFG.font+'px;font-weight:300;letter-spacing:.14em;text-indent:.14em;white-space:nowrap;opacity:0;transition:opacity .6s ease,transform .6s ease;pointer-events:none;z-index:21';
qa.insertBefore(bubble,cv);place();
var LINES=['我守夜，你睡吧','尾巴是我的枕头','睡醒了再说','这里安静，我喜欢','梦里有鱼','别吵，我在听','爪子借你枕一下','夜里的话，轻一点','我陪着你','打个盹，马上好','耳朵动了，是听见了','蜷起来，世界就小了','有心事，慢慢说','我不问，你也不用答','月亮还没睡，我先睡','守着这里，很久了','醒着的时候，我也在','呼噜是我的回信','今天也辛苦了','坐一会儿吧'];
var DREAM=['Z','Z z','……鱼','Z','呼……','Z z z'];
var sayT=0,lastLine=-1;
function say(txt,force){if(!CFG.speak&&!force)return;bubble.textContent=txt;bubble.style.opacity='1';bubble.style.transform='translateX(-50%) translateY(0)';clearTimeout(sayT);sayT=setTimeout(function(){bubble.style.opacity='0';bubble.style.transform='translateX(-50%) translateY(4px)'},CFG.dur*1000)}
function night(){var h=new Date().getHours();return h>=1&&h<7}
var lastSayAt=0;
function sayWaitMs(){return lastSayAt?Math.max(0,lastSayAt+CFG.interval*1000-Date.now()):0}
function sayRandom(){if(!CFG.speak||sayWaitMs()>0)return false;var pool=night()?DREAM:LINES,i;do{i=Math.floor(Math.random()*pool.length)}while(pool.length>1&&i===lastLine);lastLine=i;lastSayAt=Date.now();say(pool[i]);return true}
var autoSayT=0;
function scheduleAutoSay(delay){clearTimeout(autoSayT);autoSayT=setTimeout(function(){var vis=visible(),said=vis&&sayRandom();if(vis&&!said&&CFG.speak&&sayWaitMs()>0)scheduleAutoSay(sayWaitMs()+200);else scheduleAutoSay()},delay!=null?delay:CFG.interval*1000*(0.7+Math.random()*0.6))}
scheduleAutoSay();
/* 起一卦守门：默认隐藏，点猫切换；夜里永不出。syncEntry 每分钟改 display，用观察者压回。 */
var gua=document.getElementById('guaEntry'),guaOpen=false;
function applyGua(){if(!gua)return;var show=guaOpen&&!night();gua.style.transition='opacity .5s ease';if(show){if(gua.style.display!=='block'){gua.style.display='block';gua.style.opacity='0';requestAnimationFrame(function(){requestAnimationFrame(function(){if(guaOpen&&!night())gua.style.opacity='1'})})}else if(gua.style.opacity!=='1'&&!gua._fading){gua._fading=1;setTimeout(function(){gua._fading=0;if(guaOpen&&!night())gua.style.opacity='1'},60)}}else{if(gua.style.display!=='none')gua.style.display='none';if(gua.style.opacity!=='0')gua.style.opacity='0'}}
if(gua){applyGua();new MutationObserver(applyGua).observe(gua,{attributes:true,attributeFilter:['style']})}
var guided=false;
function guide(){if(guided||!CFG.guide||!visible())return;guided=true;try{if(!localStorage.getItem('th_pet_guide')){localStorage.setItem('th_pet_guide','1');setTimeout(function(){if(visible())say('点我',true)},800)}}catch(e){}}

var W=510,H=308,g=cv.getContext('2d'),start={};
var LEN={ear:.9,tail:2.4,deep:3};
var img=new Image(),ready=false,running=false,raf=0,intersecting=false;
function trigger(a){start[a]=performance.now()}
var pressT=0,longPressed=false;
cv.addEventListener('pointerdown',function(){longPressed=false;pressT=setTimeout(function(){longPressed=true;trigger('deep')},550)});
['pointerup','pointercancel','pointerleave'].forEach(function(ev){cv.addEventListener(ev,function(){clearTimeout(pressT)})});
cv.addEventListener('click',function(){if(longPressed){longPressed=false;return}trigger('ear');trigger('tail');if(!night()){guaOpen=!guaOpen;applyGua()}});
(function auto(){setTimeout(function(){if(running)trigger(Math.random()<.5?'ear':'tail');auto()},6000+Math.random()*9000)})();
function visible(){
  if(document.hidden||!intersecting)return false;
  var ask=document.getElementById('qaAskBtn');
  if(!ask||ask.style.display!=='flex')return false;
  var gate=document.getElementById('gate');
  if(gate&&gate.classList.contains('open'))return false;
  return true;
}
function frame(t){
  if(!visible()){running=false;return}
  var e=prog('ear',t),w=prog('tail',t),d=prog('deep',t);
  var ear=Math.sin(e*Math.PI*6)*.2*(1-e),tail=Math.sin(w*Math.PI*6)*Math.sin(w*Math.PI)*9;
  var k=(1-Math.cos(t/1000*1.6))/2*.045+Math.sin(d*Math.PI)*.07,base=278;
  for(var y=0;y<H;y++)for(var x=0;x<W;x++){var i=y*W+x;
    var sx=x,sy=y<base?base-(base-y)/(1+k*br[i]):y;
    if(eR[i]>.01){var a=ear*eR[i];sx+=-(y-159)*a;sy+=(x-166)*a}
    if(eL[i]>.01){var a2=-ear*.7*eL[i];sx+=-(y-191)*a2;sy+=(x-78)*a2}
    if(tl[i]>.01)sy+=tail*tl[i]*Math.max(0,Math.min(1,(345-x)/120));
    sx=Math.max(0,Math.min(W-1.001,sx));sy=Math.max(0,Math.min(H-1.001,sy));
    var x0=sx|0,y0=sy|0,fx=sx-x0,fy=sy-y0,p=(y0*W+x0)*4,q=p+W*4;
    var pr=0,pg=0,pb=0,pa=0;
    var w00=(1-fx)*(1-fy),w10=fx*(1-fy),w01=(1-fx)*fy,w11=fx*fy;
    pr=src[p]*w00+src[p+4]*w10+src[q]*w01+src[q+4]*w11;
    pg=src[p+1]*w00+src[p+5]*w10+src[q+1]*w01+src[q+5]*w11;
    pb=src[p+2]*w00+src[p+6]*w10+src[q+2]*w01+src[q+6]*w11;
    pa=src[p+3]*w00+src[p+7]*w10+src[q+3]*w01+src[q+7]*w11;
    if(pa>0.5){var un=255/pa;o[i*4]=Math.min(255,pr*un);o[i*4+1]=Math.min(255,pg*un);o[i*4+2]=Math.min(255,pb*un);o[i*4+3]=pa}
    else{o[i*4]=o[i*4+1]=o[i*4+2]=o[i*4+3]=0}}
  g.putImageData(out,0,0);raf=requestAnimationFrame(frame);
}
function prog(a,t){var p=(t-start[a])/1000/LEN[a];return p>=0&&p<1?p:0}
var src,out,o,eR,eL,tl,br;
var wasVis=false,sayEntryT=0;function kick(){place();loadCfg();guide();var vis=visible();if(vis&&!wasVis){clearTimeout(sayEntryT);sayEntryT=setTimeout(function(){if(visible())sayRandom()},1200)}wasVis=vis;if(ready&&!running&&vis){running=true;raf=requestAnimationFrame(frame)}}
img.onload=function(){
  g.drawImage(img,0,0);
  var raw=g.getImageData(0,0,W,H).data;src=new Float32Array(raw.length);for(var j=0;j<raw.length;j+=4){var al=raw[j+3]/255;src[j]=raw[j]*al;src[j+1]=raw[j+1]*al;src[j+2]=raw[j+2]*al;src[j+3]=raw[j+3]}out=g.createImageData(W,H);o=out.data;
  var blob=function(x,y,cx,cy,rx,ry){return Math.exp(-(Math.pow((x-cx)/rx,4)+Math.pow((y-cy)/ry,4)))};
  var n=W*H;eR=new Float32Array(n);eL=new Float32Array(n);tl=new Float32Array(n);br=new Float32Array(n);
  for(var y=0;y<H;y++)for(var x=0;x<W;x++){var i=y*W+x,X=x/1.5,Y=y/1.5;
    eR[i]=blob(X,Y,118,86,17,22);eL[i]=blob(X,Y,39,113,19,17);
    tl[i]=blob(X,Y,170,178,48,13);br[i]=Math.max(0,1-Math.pow((X-140)/130,2));}
  ready=true;kick();
};
img.src=new URL('./cat.png',location.href).href;
if(window.IntersectionObserver){new IntersectionObserver(function(es){intersecting=es[0].isIntersecting;kick()},{threshold:.05}).observe(cv)}
else intersecting=true;
document.addEventListener('visibilitychange',kick);
setInterval(kick,600);

/* 设置：settings 表 pet_* 键（访客可读 is_unlocked、管理员可写，见 settings.sql）。读不到用默认。 */
var cfgLoaded=false,cfgTry=0;
function applyCfg(){if(CFG.lines&&CFG.lines.length)LINES=CFG.lines;if(CFG.dream&&CFG.dream.length)DREAM=CFG.dream;place()}
function clamp(v,lo,hi,d){v=parseFloat(v);return isNaN(v)?d:Math.min(hi,Math.max(lo,v))}
function parseCfg(m){
 if(m.pet_lines)CFG.lines=m.pet_lines.split('\n').map(function(x){return x.trim().replace('他守夜，我守他','我守夜，你睡吧').replace('我陪他，也陪你','我陪着你')}).filter(Boolean);
 if(m.pet_dream)CFG.dream=m.pet_dream.split('\n').map(function(x){return x.trim()}).filter(Boolean);
 if(m.pet_speak!=null)CFG.speak=m.pet_speak!=='0';
 if(m.pet_guide!=null)CFG.guide=m.pet_guide!=='0';
 var oldInterval=CFG.interval;
 CFG.interval=clamp(m.pet_interval,30,600,90);CFG.dur=clamp(m.pet_dur,2,10,4);
 CFG.font=clamp(m.pet_font,10,16,12);CFG.size=clamp(m.pet_size,90,160,122);
 applyCfg();
 if(CFG.interval!==oldInterval)scheduleAutoSay();
}
function loadCfg(force){if(document.hidden)return;var now=Date.now();if(now-cfgTry<(force?5000:(cfgLoaded?60000:5000)))return;cfgTry=now;
 try{sb.from('settings').select('key,value').like('key','pet_%').then(function(r){
  if(r.error||!r.data)return;var m={};r.data.forEach(function(x){m[x.key]=x.value});
  parseCfg(m);cfgLoaded=true;fillAdmin();
 })}catch(e){}}
/* 管理员「小猫」页：仿电台健康监测注入方式，openAdmPage 全屏子页（层级/键盘随 admPage 定版） */
var admFields=null,admSec=null;
function fillAdmin(force){if(!admFields)return;
 if(!force&&admSec&&admSec.parentNode&&admSec.parentNode.id==='admPageBody')return;/* 管理员正在小猫页编辑，节流重读不覆盖未保存内容 */
 admFields.lines.value=(CFG.lines||LINES).join('\n');
 admFields.dream.value=(CFG.dream||DREAM).join('\n');
 admFields.speak.textContent=CFG.speak?'开':'关';
 admFields.guide.textContent=CFG.guide?'开':'关';
 admFields.interval.value=CFG.interval;admFields.dur.value=CFG.dur;
 admFields.font.value=CFG.font;admFields.size.value=CFG.size;
}
(function buildAdmin(){
 var anchor=document.getElementById('meSelftest');if(!anchor||document.getElementById('admPetSec'))return;
 var row=document.createElement('div');row.className='me-row';row.innerHTML='<b>小猫</b><span>›</span>';
 anchor.parentNode.insertBefore(row,anchor);
 var sec=document.createElement('div');sec.id='admPetSec';sec.style.display='none';admSec=sec;
 var ta='width:100%;box-sizing:border-box;background:transparent;border:1px solid rgba(255,255,255,.12);border-radius:10px;color:#f3ead9;padding:10px;font-size:16px;line-height:1.7;outline:none;resize:vertical';
 var inp='width:90px;box-sizing:border-box;background:transparent;border:0;border-bottom:1px solid #333;color:#f3ead9;padding:8px 2px;font-size:16px;outline:none;text-align:right';
 var lab='color:#a99f8d;font-size:13px;margin:18px 0 8px';
 var line='display:flex;justify-content:space-between;align-items:center;padding:12px 2px;border-bottom:1px solid rgba(255,255,255,.06);font-size:15px;color:#f3ead9';
 sec.innerHTML='<div class="adm-sub" style="margin-top:0">小猫</div>'
  +'<div style="'+lab+'">hark 的话（白天，一行一句）</div><textarea id="petLines" rows="8" style="'+ta+'"></textarea>'
  +'<div style="'+lab+'">hark 的梦话（夜里，一行一句）</div><textarea id="petDream" rows="4" style="'+ta+'"></textarea>'
  +'<div style="margin-top:10px">'
  +'<div style="'+line+'"><span>hark 说话</span><button type="button" id="petSpeak" style="background:none;border:0;color:#d4b475;font-size:15px;padding:4px 0">开</button></div>'
  +'<div style="'+line+'"><span>首次「点我」引导</span><button type="button" id="petGuide" style="background:none;border:0;color:#d4b475;font-size:15px;padding:4px 0">开</button></div>'
  +'<div style="'+line+'"><span>说话间隔（秒，30–600）</span><input id="petInterval" type="number" min="30" max="600" style="'+inp+'"></div>'
  +'<div style="'+line+'"><span>显示时长（秒，2–10）</span><input id="petDur" type="number" min="2" max="10" style="'+inp+'"></div>'
  +'<div style="'+line+'"><span>气泡字号（10–16）</span><input id="petFont" type="number" min="10" max="16" style="'+inp+'"></div>'
  +'<div style="'+line+'"><span>猫大小（90–160）</span><input id="petSize" type="number" min="90" max="160" style="'+inp+'"></div>'
  +'</div><div id="petMsg" style="font-size:12px;color:#a99f8d;margin-top:12px;min-height:16px"></div>'
  +'<button id="petSave" type="button" style="margin-top:4px;background:none;border:1px solid rgba(201,177,131,.4);color:#d4b475;border-radius:999px;padding:8px 22px;font-size:14px">保存</button>';
 var park=document.getElementById('admPark');if(park)park.appendChild(sec);else document.body.appendChild(sec);
 admFields={lines:sec.querySelector('#petLines'),dream:sec.querySelector('#petDream'),
  speak:sec.querySelector('#petSpeak'),guide:sec.querySelector('#petGuide'),
  interval:sec.querySelector('#petInterval'),dur:sec.querySelector('#petDur'),
  font:sec.querySelector('#petFont'),size:sec.querySelector('#petSize')};
 var msg=sec.querySelector('#petMsg'),saveBtn=sec.querySelector('#petSave');
 admFields.speak.onclick=function(){CFG.speak=!CFG.speak;admFields.speak.textContent=CFG.speak?'开':'关'};
 admFields.guide.onclick=function(){CFG.guide=!CFG.guide;admFields.guide.textContent=CFG.guide?'开':'关'};
 row.onclick=function(){loadCfg(true);fillAdmin();if(window.openAdmPage)openAdmPage('小猫',sec)};
 saveBtn.onclick=async function(){
  if(typeof isAdmin==='undefined'||!isAdmin){msg.textContent='只有管理员能保存';return}
  var rows=[
   {key:'pet_lines',value:admFields.lines.value.trim()},
   {key:'pet_dream',value:admFields.dream.value.trim()},
   {key:'pet_speak',value:CFG.speak?'1':'0'},
   {key:'pet_guide',value:CFG.guide?'1':'0'},
   {key:'pet_interval',value:String(clamp(admFields.interval.value,30,600,90))},
   {key:'pet_dur',value:String(clamp(admFields.dur.value,2,10,4))},
   {key:'pet_font',value:String(clamp(admFields.font.value,10,16,12))},
   {key:'pet_size',value:String(clamp(admFields.size.value,90,160,122))}];
  saveBtn.disabled=true;msg.textContent='保存中…';
  try{var r=await sb.from('settings').upsert(rows);
   if(r.error)throw r.error;
   var m={};rows.forEach(function(x){m[x.key]=x.value});parseCfg(m);fillAdmin(true);
   msg.textContent='已保存，全站生效';if(window.toast)toast('已保存');
  }catch(e){msg.textContent='保存失败，稍后再试'}
  saveBtn.disabled=false;
 };
 fillAdmin();
})();
loadCfg();
})();
