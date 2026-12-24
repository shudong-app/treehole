/* v255 电台探头第二段绕猫头下部圆心向下旋转33度斜露脸、鼻子露半边（第一段保留：只露耳朵斜8度停一下；不再平推）。v247 眼睛B版上提（左眼22px/右眼10px）+左耳轻抖：睁眼猫头透明动态图 cat-head.webp（288px源图，
   显示44px，与 hark 页猫头一致不可过大——实测 hark 猫宽122px、猫头面宽约35px（源图147px×122/510），
   本图面宽230px源图，旧60px显示时面宽约48px、大36%，44px时面宽约35px正好一致）。两段探入偷听感：先探一点只露耳朵停一下、斜8度、
   再绕下巴附近圆心向下旋转33度斜露脸（双耳+左眼+鼻子露半边、右眼只露边），停留期2.5秒处左耳轻抖两下（参考 hark 页耳抖：绕耳根旋转、幅度衰减，
   耳尖峰值约1px、各110ms；旧版移下16px/上10px 耳尖约3.3/2.1px 太大已改），停3秒、眨一下（动态图4.9秒处闭眼帧不变，探头开始重启动画对齐），缩回摆正。
   只在电台页才加载图片、才出现；串页守卫同 v240
   （切页/滑页/点猫跳转立即藏）。独立文件，删 index 引用即回滚。不碰电台定版元素：猫挂 body 固定定位
   （#radioBox>* 全局隐藏规则管不到），右边缘 top:34vh，z-index 10 在电台元素之上、面板/口令页之下。
   间隔 settings pet_peek（秒，0关，默认45），管理员「小猫」页可改。点猫跳 hark 页。 */
(function(){
if(document.getElementById('peekCat'))return;
var interval=45,loaded=false,tryAt=0,timer=0,peeking=false,peekTimers=[];
var wrap=document.createElement('div');wrap.id='peekCat';
wrap.setAttribute('aria-label','hark 来探头，点他去 hark 页');
/* 猫头288x238，显示44x36与 hark 页猫头面宽一致（见上实测，不放大）；藏起右移52px全在屏外。
   v255 支点改猫头下部/下巴附近（18px 34px，圆心在右边缘外）：一段 translate(33px,-1px) rotate(-8deg)
   补偿支点变化，视觉位置与旧一段逐像素一致（只露耳朵）；二段 translate(19px,-1px) rotate(-33deg)
   绕圆心向下旋转斜露脸、鼻子露半边，不平推。top 按高度差补，中心仍与频道名同高。 */
wrap.style.cssText='position:fixed;right:0;top:calc(34vh + 12px);width:44px;height:36px;z-index:10;'
 +'transform:translateX(52px) rotate(0deg);transform-origin:18px 34px;'
 +'transition:transform .9s cubic-bezier(.22,1,.36,1);'
 +'pointer-events:none;touch-action:pan-x;-webkit-tap-highlight-color:transparent;cursor:pointer';
var img=document.createElement('img');img.alt='';
img.style.cssText='display:block;width:44px;height:36px';
wrap.appendChild(img);document.body.appendChild(wrap);
/* 只在电台页才加载猫头图，不在帖子/hark页抢加载；sw 缓存优先，二次打开不走网络 */
var imgLoaded=false,imgLoading=false;
function loadHead(){
 if(imgLoaded||imgLoading)return;imgLoading=true;
 img.onload=function(){imgLoaded=true;imgLoading=false};
 img.onerror=function(){imgLoading=false};
 img.src=new URL('./cat-head.webp?v262',location.href).href; /* 带版本号避开sw缓存优先拿到旧图 */
}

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
function hideNow(){ /* 切页/滑页/跳转立即藏，不串到帖子页/hark页 */
 peekTimers.forEach(clearTimeout);peekTimers=[];
 wrap.style.transition='none';
 wrap.style.transform='translateX(52px) rotate(0deg)';
 wrap.style.pointerEvents='none';wrap.style.visibility='hidden';
 peeking=false;
 requestAnimationFrame(function(){wrap.style.transition='transform .9s cubic-bezier(.22,1,.36,1)';wrap.style.visibility=''});
}
function peek(){
 if(peeking||interval<=0||!radioVisible())return false;
 if(!imgLoaded){loadHead();return false} /* 图没到先加载，loop 短重试 */
 peeking=true;wrap.style.visibility='';
 wrap.style.pointerEvents='auto';
 /* 换新 img 节点重启动画，让4.9秒处眨眼对齐缩回前；图走sw缓存不重新下载 */
 var fresh=document.createElement('img');fresh.alt='';fresh.style.cssText=img.style.cssText;
 fresh.src=img.src;wrap.replaceChild(fresh,img);img=fresh;
 /* 一段保留：探一点只露耳朵，斜8度，像听见动静（支点补偿后视觉同旧版） */
 wrap.style.transition='transform .9s cubic-bezier(.22,1,.36,1)';
 wrap.style.transform='translate(33px,-1px) rotate(-8deg)';
 /* 停一下，二段绕猫头下部圆心向下旋转33度斜露脸，鼻子露半边，不平推 */
 peekTimers.push(setTimeout(function(){
  wrap.style.transition='transform .8s cubic-bezier(.22,1,.36,1)';
  wrap.style.transform='translate(19px,-1px) rotate(-33deg)';
 },1500));
 /* 停3秒，动态图在4.9秒眨一下，随后缩回摆正 */
 peekTimers.push(setTimeout(function(){
  wrap.style.transition='transform 1.1s cubic-bezier(.22,1,.36,1)';
  wrap.style.transform='translateX(52px) rotate(0deg)';
  wrap.style.pointerEvents='none';
  peekTimers.push(setTimeout(function(){peeking=false},1150));
 },1500+800+3000));
 return true;
}
/* 守页：tab 的 on 一变（切到帖子/hark）或耳机面板打开，立即藏；滑页拖动中也藏 */
(function guard(){
 var tabs=document.getElementById('tabs');
 if(tabs&&window.MutationObserver)new MutationObserver(function(){if(peeking&&!radioVisible())hideNow()})
  .observe(tabs,{attributes:true,subtree:true,attributeFilter:['class']});
 setInterval(function(){if(peeking&&!radioVisible())hideNow()},250);
 var sx=null,sy=null;
 addEventListener('touchstart',function(e){if(e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY}},{passive:true});
 addEventListener('touchmove',function(e){
  if(!peeking||sx==null||e.touches.length!==1)return;
  var dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
  if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy))hideNow();
 },{passive:true});
})();
function schedule(ms){clearTimeout(timer);timer=setTimeout(loop,ms)}
function loop(){
 if(interval<=0){schedule(5000);return} /* 关了也慢查，管理员改开后不用刷新 */
 if(peek())schedule(interval*1000);
 else schedule(radioVisible()?700:3000); /* 电台页图加载中短重试；不在电台页时等，进页约3秒后探第一次 */
}
/* 点猫跳 hark 页（拖动滑页不算点） */
var downX=null;
wrap.addEventListener('pointerdown',function(e){downX=e.clientX});
wrap.addEventListener('click',function(e){
 if(downX!=null&&Math.abs(e.clientX-downX)>10){downX=null;return}
 downX=null;hideNow(); /* 先藏再跳，hark页不见探头 */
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
