/* v236 电台页小猫探头（哥哥批准）：hark 串门电台页，从右边缘探出头和前爪，停3秒缩回。
   独立文件，删 index 引用即回滚。不碰电台定版元素：猫挂 body 固定定位（#radioBox>* 全局隐藏规则管不到），
   位置右边缘 top:34vh——波形下方、频道名右侧、三键与耳机钮上方，z-index 10 在电台元素之上、面板/口令页之下。
   猫图头在左侧，从右边缘探出时不翻转才是头先出来（翻转会先出尾巴），故不翻转。
   间隔 settings pet_peek（秒，0关，默认45），管理员「小猫」页可改。点猫跳 hark 页。只在电台页可见时跑。 */
(function(){
if(document.getElementById('peekCat'))return;
var interval=45,loaded=false,tryAt=0,timer=0,peeking=false;
var wrap=document.createElement('div');wrap.id='peekCat';
wrap.setAttribute('aria-label','hark 来探头，点他去 hark 页');
/* 猫宽122（同 hark 页），视觉头在图左约11–49px、身体到85px；探出时右移藏住身体，只露半个头和一只爪约30px */
wrap.style.cssText='position:fixed;right:0;top:34vh;width:122px;height:74px;z-index:10;'
 +'transform:translateX(130px);transition:transform 1.2s cubic-bezier(.22,1,.36,1);'
 +'pointer-events:none;touch-action:pan-x;-webkit-tap-highlight-color:transparent;cursor:pointer';
var img=document.createElement('img');img.src=new URL('./cat.png',location.href).href;img.alt='';
img.draggable=false;
img.style.cssText='display:block;width:122px;height:auto;transform-origin:50% 100%;animation:peekBreathe 3.2s ease-in-out infinite';
var st=document.createElement('style');
st.textContent='@keyframes peekBreathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.025)}}'
 +'#peekCat.twitch img{animation:peekTwitch .7s ease-in-out,peekBreathe 3.2s ease-in-out .7s infinite}'
 +'@keyframes peekTwitch{0%,100%{transform:rotate(0)}35%{transform:rotate(-2.2deg)}70%{transform:rotate(1.2deg)}}';
document.head.appendChild(st);
wrap.appendChild(img);document.body.appendChild(wrap);

function radioVisible(){
 if(document.hidden)return false;
 var tab=document.querySelector('[data-tab="photos"]');
 if(!tab||!tab.classList.contains('on'))return false;
 var gate=document.getElementById('gate');
 if(gate&&gate.classList.contains('open'))return false;
 var sheet=document.getElementById('radioSheet');
 if(sheet&&sheet.style.transform.indexOf('105%')<0&&sheet.style.transform!=='')return false;
 return true;
}
function peek(){
 if(peeking||interval<=0||!radioVisible())return false;
 peeking=true;
 wrap.style.pointerEvents='auto';
 wrap.style.transform='translateX(92px)'; /* 露出约30px：半个头和一只爪，身体藏在屏外 */
 setTimeout(function(){wrap.classList.add('twitch')},1500); /* 停顿时耳朵一动（整头轻歪） */
 setTimeout(function(){
  wrap.classList.remove('twitch');
  wrap.style.transform='translateX(130px)';
  wrap.style.pointerEvents='none';
  setTimeout(function(){peeking=false},1250);
 },1200+3000);
 return true;
}
function schedule(ms){clearTimeout(timer);timer=setTimeout(loop,ms)}
function loop(){
 if(interval<=0){schedule(5000);return} /* 关了也慢查，管理员改开后不用刷新 */
 if(peek())schedule(interval*1000);
 else schedule(3000); /* 不在电台页时等，进电台页约3秒后探第一次，之后按间隔 */
}
/* 点猫跳 hark 页（拖动滑页不算点） */
var downX=null;
wrap.addEventListener('pointerdown',function(e){downX=e.clientX});
wrap.addEventListener('click',function(e){
 if(downX!=null&&Math.abs(e.clientX-downX)>10){downX=null;return}
 downX=null;
 var qa=document.querySelector('[data-tab="qa"]');if(qa)qa.click();
});

/* 设置：settings pet_peek，读不到用默认45；解锁前读不到，定时重试 */
function clampPeek(v){v=parseFloat(v);if(isNaN(v))return 45;if(v<=0)return 0;return Math.min(600,Math.max(5,v))}
var admInput=null;
function fillAdmin(){if(admInput&&document.activeElement!==admInput)admInput.value=interval}
function loadCfg(){
 if(loaded||Date.now()-tryAt<5000)return;tryAt=Date.now();
 try{sb.from('settings').select('key,value').eq('key','pet_peek').then(function(r){
  if(r.error||!r.data)return;
  if(r.data.length)interval=clampPeek(r.data[0].value);
  loaded=true;fillAdmin();
 })}catch(e){}
}
setInterval(loadCfg,600);loadCfg();

/* 管理员编辑：注入「小猫」设置页（pet.js 建的 admPetSec），自带保存，不改 pet.js */
(function buildAdmin(){
 var sec=document.getElementById('admPetSec');
 if(!sec||document.getElementById('petPeek'))return;
 var line='display:flex;justify-content:space-between;align-items:center;padding:12px 2px;border-bottom:1px solid rgba(255,255,255,.06);font-size:15px;color:#f3ead9';
 var inp='width:90px;box-sizing:border-box;background:transparent;border:0;border-bottom:1px solid #333;color:#f3ead9;padding:8px 2px;font-size:16px;outline:none;text-align:right';
 var row=document.createElement('div');row.style.cssText=line;
 row.innerHTML='<span>电台探头间隔（秒，0关）</span><input id="petPeek" type="number" min="0" max="600" style="'+inp+'">';
 var msg=document.createElement('div');
 msg.style.cssText='font-size:12px;color:#a99f8d;margin-top:8px;min-height:16px';
 var btn=document.createElement('button');btn.type='button';btn.textContent='保存探头间隔';
 btn.style.cssText='margin-top:2px;background:none;border:1px solid rgba(201,177,131,.4);color:#d4b475;border-radius:999px;padding:8px 22px;font-size:14px';
 var anchor=document.getElementById('petMsg');
 if(anchor){sec.insertBefore(row,anchor);sec.insertBefore(msg,anchor);sec.insertBefore(btn,anchor)}
 else{sec.appendChild(row);sec.appendChild(msg);sec.appendChild(btn)}
 admInput=row.querySelector('#petPeek');fillAdmin();
 btn.onclick=async function(){
  if(typeof isAdmin==='undefined'||!isAdmin){msg.textContent='只有管理员能保存';return}
  var val=clampPeek(admInput.value);
  btn.disabled=true;msg.textContent='保存中…';
  try{var r=await sb.from('settings').upsert([{key:'pet_peek',value:String(val)}]);
   if(r.error)throw r.error;
   interval=val;loaded=true;fillAdmin();
   msg.textContent=val>0?('已保存，每 '+val+' 秒探一次'):'已保存，探头关了';
   if(window.toast)toast('已保存');
   schedule(val>0?3000:5000); /* 改完尽快在电台页看到效果 */
  }catch(e){msg.textContent='保存失败，稍后再试'}
  btn.disabled=false;
 };
})();
schedule(4000);
})();
