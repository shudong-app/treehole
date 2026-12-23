/* v222 hark页小猫贴着问候句：哥哥原文件动画（呼吸/抖耳/摇尾/深呼吸），无按钮，自动+点按触发。删 index 引用即回滚。 */
(function(){
var qa=document.getElementById('qaView'),status=document.getElementById('qaStatus');if(!qa||!status||document.getElementById('petCat'))return;
var cv=document.createElement('canvas');cv.id='petCat';cv.width=510;cv.height=308;
cv.setAttribute('aria-label','蜷着睡觉的猫');
cv.style.cssText='position:absolute;left:50%;transform:translateX(calc(-50% + 13px));width:122px;height:auto;pointer-events:auto;touch-action:pan-x;-webkit-tap-highlight-color:transparent;z-index:5';
qa.style.position='relative';
qa.insertBefore(cv,status);
function place(){var pt=parseFloat(getComputedStyle(status).paddingTop)||0;cv.style.top=(status.offsetTop+pt-71)+'px'}
place();window.addEventListener('resize',place);
var W=510,H=308,g=cv.getContext('2d'),start={};
var LEN={ear:.9,tail:2.4,deep:3};
var img=new Image(),ready=false,running=false,raf=0,intersecting=false;
function trigger(a){start[a]=performance.now()}
var pressT=0,longPressed=false;
cv.addEventListener('pointerdown',function(){longPressed=false;pressT=setTimeout(function(){longPressed=true;trigger('deep')},550)});
['pointerup','pointercancel','pointerleave'].forEach(function(ev){cv.addEventListener(ev,function(){clearTimeout(pressT)})});
cv.addEventListener('click',function(){if(longPressed){longPressed=false;return}trigger('ear');trigger('tail')});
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
function kick(){place();if(ready&&!running&&visible()){running=true;raf=requestAnimationFrame(frame)}}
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
})();
