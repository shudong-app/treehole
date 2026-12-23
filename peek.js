/* v240 修探头串页：切页/滑页/点猫跳转立即藏，只在电台页探。v239 电台探头整猫倾斜（哥哥批准）：弃用 v238 cat-head.png 提取图（硬裁不自然），改回整猫 cat.png。
   hark 串门电台页，从右边缘探出半个头+两耳间背部线条，探出时慢慢斜12度（头歪、耳朵朝里，偷听感），
   停3秒耳朵抖一下（原动画扭曲同 pet.js），缩回时摆正。爪子在头左下方，靠斜向渐隐沉进黑底藏住，不硬裁。
   独立文件，删 index 引用即回滚。不碰电台定版元素：猫挂 body 固定定位（#radioBox>* 全局隐藏规则管不到），
   位置右边缘 top:34vh——波形下方、频道名右侧、三键与耳机钮上方，z-index 10 在电台元素之上、面板/口令页之下。
   猫图头在左侧，从右边缘探出时不翻转才是头先出来（翻转会先出尾巴），故不翻转。
   间隔 settings pet_peek（秒，0关，默认45），管理员「小猫」页可改。点猫跳 hark 页。只在电台页可见时跑。 */
(function(){
if(document.getElementById('peekCat'))return;
var interval=45,loaded=false,tryAt=0,timer=0,peeking=false,peekTimers=[];
var wrap=document.createElement('div');wrap.id='peekCat';
wrap.setAttribute('aria-label','hark 来探头，点他去 hark 页');
/* 整猫510x308，显示122x74（同 hark 页猫宽）；藏起右移132px全在屏外，探出右移80px露约42px。
   旋转支点取猫头中心(29px,44px)：斜-12度时头顶/背线朝里探、爪子朝屏外沉。 */
wrap.style.cssText='position:fixed;right:0;top:34vh;width:122px;height:74px;z-index:10;'
 +'transform:translateX(132px) rotate(0deg);transform-origin:29px 44px;'
 +'transition:transform 1.2s cubic-bezier(.22,1,.36,1);'
 +'pointer-events:none;touch-action:pan-x;-webkit-tap-highlight-color:transparent;cursor:pointer';
var cv=document.createElement('canvas');cv.width=510;cv.height=308;
cv.style.cssText='display:block;width:122px;height:74px';
wrap.appendChild(cv);document.body.appendChild(wrap);
/* 原动画扭曲（同 pet.js）：耳朵区域旋转抖动+呼吸，只在探头期间跑帧；只算左侧250px（可见区+余量），身子尾巴在屏外不算 */
var W=510,H=308,g=cv.getContext('2d'),src=null,out=null,o=null,eR=null,eL=null,br=null,fade=null,earStart=0,raf=0,animating=false;
var img=new Image();
img.onload=function(){
 g.drawImage(img,0,0);
 var raw=g.getImageData(0,0,W,H).data;src=new Float32Array(raw.length);
 for(var j=0;j<raw.length;j+=4){var al=raw[j+3]/255;src[j]=raw[j]*al;src[j+1]=raw[j+1]*al;src[j+2]=raw[j+2]*al;src[j+3]=raw[j+3]}
 out=g.createImageData(W,H);o=out.data;
 var blob=function(x,y,cx,cy,rx,ry){return Math.exp(-(Math.pow((x-cx)/rx,4)+Math.pow((y-cy)/ry,4)))};
 var n=W*H;eR=new Float32Array(n);eL=new Float32Array(n);br=new Float32Array(n);fade=new Float32Array(n);
 for(var y=0;y<H;y++)for(var x=0;x<W;x++){var i=y*W+x,X=x/1.5,Y=y/1.5;
  eR[i]=blob(X,Y,118,86,17,22);eL[i]=blob(X,Y,39,113,19,17);
  br[i]=Math.max(0,1-Math.pow((X-140)/130,2));
  /* 爪子渐隐：斜线(0,184)->(142,309)以下42px内淡到无，爪子沉进黑底，下巴弧线在线上方保留 */
  var lineY=x<142?184+125*x/142:9999;
  fade[i]=y<=lineY?1:Math.max(0,1-(y-lineY)/42)}
};
img.src=new URL('./cat.png',location.href).href;
function frame(t){
 if(!animating)return;
 var e=(t-earStart)/900;e=e>=0&&e<1?e:0;
 var ear=Math.sin(e*Math.PI*6)*.2*(1-e);
 var k=(1-Math.cos(t/1000*1.6))/2*.045,base=278;
 for(var y=0;y<H;y++)for(var x=0;x<250;x++){var i=y*W+x;
  var sx=x,sy=y<base?base-(base-y)/(1+k*br[i]):y;
  if(eR[i]>.01){var a=ear*eR[i];sx+=-(y-159)*a;sy+=(x-166)*a}
  if(eL[i]>.01){var a2=-ear*.7*eL[i];sx+=-(y-191)*a2;sy+=(x-78)*a2}
  sx=Math.max(0,Math.min(W-1.001,sx));sy=Math.max(0,Math.min(H-1.001,sy));
  var x0=sx|0,y0=sy|0,fx=sx-x0,fy=sy-y0,p=(y0*W+x0)*4,q=p+W*4;
  var w00=(1-fx)*(1-fy),w10=fx*(1-fy),w01=(1-fx)*fy,w11=fx*fy;
  var pa=(src[p+3]*w00+src[p+7]*w10+src[q+3]*w01+src[q+7]*w11)*fade[i];
  if(pa>0.5){var un=255/(pa/fade[i]);
   o[i*4]=Math.min(255,(src[p]*w00+src[p+4]*w10+src[q]*w01+src[q+4]*w11)*un);
   o[i*4+1]=Math.min(255,(src[p+1]*w00+src[p+5]*w10+src[q+1]*w01+src[q+5]*w11)*un);
   o[i*4+2]=Math.min(255,(src[p+2]*w00+src[p+6]*w10+src[q+2]*w01+src[q+6]*w11)*un);
   o[i*4+3]=pa}
  else{o[i*4]=o[i*4+1]=o[i*4+2]=o[i*4+3]=0}}
 g.putImageData(out,0,0);raf=requestAnimationFrame(frame);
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
 wrap.style.transform='translateX(132px) rotate(0deg)';
 wrap.style.pointerEvents='none';wrap.style.visibility='hidden';
 peeking=false;animating=false;cancelAnimationFrame(raf);
 requestAnimationFrame(function(){wrap.style.transition='transform 1.2s cubic-bezier(.22,1,.36,1)';wrap.style.visibility=''});
}
function peek(){
 if(peeking||interval<=0||!radioVisible())return false;
 peeking=true;wrap.style.visibility='';
 wrap.style.pointerEvents='auto';
 wrap.style.transform='translateX(80px) rotate(-12deg)'; /* 露出约42px：半个头+两耳间背部线条，斜12度偷听感 */
 if(src&&!animating){animating=true;raf=requestAnimationFrame(frame)}
 peekTimers.push(setTimeout(function(){earStart=performance.now()},1400)); /* 停顿时耳朵抖一下（原动画） */
 peekTimers.push(setTimeout(function(){
  wrap.style.transform='translateX(132px) rotate(0deg)'; /* 缩回摆正 */
  wrap.style.pointerEvents='none';
  peekTimers.push(setTimeout(function(){peeking=false;animating=false;cancelAnimationFrame(raf)},1250));
 },1200+3000));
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
 else schedule(3000); /* 不在电台页时等，进电台页约3秒后探第一次，之后按间隔 */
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
