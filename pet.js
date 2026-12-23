/* v223 猫守门：问候句只显示、猫说话、点猫出起一卦。原 v222 小猫贴着问候句：哥哥原文件动画（呼吸/抖耳/摇尾/深呼吸），无按钮，自动+点按触发。删 index 引用即回滚。 */
(function(){
var qa=document.getElementById('qaView'),status=document.getElementById('qaStatus');if(!qa||!status||document.getElementById('petCat'))return;
var cv=document.createElement('canvas');cv.id='petCat';cv.width=510;cv.height=308;
cv.setAttribute('aria-label','蜷着睡觉的猫');
cv.style.cssText='position:absolute;left:50%;transform:translateX(calc(-50% + 13px));width:122px;height:auto;pointer-events:auto;touch-action:pan-x;-webkit-tap-highlight-color:transparent;z-index:5';
qa.style.position='relative';
qa.insertBefore(cv,status);
function place(){var pt=parseFloat(getComputedStyle(status).paddingTop)||0;var t=status.offsetTop+pt-71;cv.style.top=t+'px';if(typeof bubble!=='undefined')bubble.style.top=(t-24)+'px'}
place();window.addEventListener('resize',place);
/* 问候句只显示：捕获阶段拦截点击（qaDoor 每10分钟重设 onclick，拦截在父层最稳） */
status.style.cursor='default';
qa.addEventListener('click',function(e){if(e.target===status||status.contains(e.target)){e.preventDefault();e.stopPropagation()}},true);
/* 猫说话气泡 */
var bubble=document.createElement('div');bubble.id='petSay';
bubble.style.cssText='position:absolute;left:50%;transform:translateX(-50%) translateY(4px);color:rgba(201,177,131,.85);font-size:12px;font-weight:300;letter-spacing:.14em;text-indent:.14em;white-space:nowrap;opacity:0;transition:opacity .6s ease,transform .6s ease;pointer-events:none;z-index:6';
qa.insertBefore(bubble,cv);place();
var LINES=['尾巴是我的枕头','他守夜，我守他','睡醒了再说','这里安静，我喜欢','梦里有鱼','别吵，我在听','爪子借你枕一下','夜里的话，轻一点','我陪他，也陪你','打个盹，马上好','耳朵动了，是听见了','蜷起来，世界就小了','有心事，慢慢说','我不问，你也不用答','月亮还没睡，我先睡','守着这里，很久了','醒着的时候，我也在','呼噜是我的回信','今天也辛苦了','坐一会儿吧'];
var DREAM=['Z','Z z','……鱼','Z','呼……','Z z z'];
var sayT=0,lastLine=-1;
function say(txt){bubble.textContent=txt;bubble.style.opacity='1';bubble.style.transform='translateX(-50%) translateY(0)';clearTimeout(sayT);sayT=setTimeout(function(){bubble.style.opacity='0';bubble.style.transform='translateX(-50%) translateY(4px)'},4000)}
function night(){var h=new Date().getHours();return h>=1&&h<7}
function sayRandom(){var pool=night()?DREAM:LINES,i;do{i=Math.floor(Math.random()*pool.length)}while(pool.length>1&&i===lastLine);lastLine=i;say(pool[i])}
(function autoSay(){setTimeout(function(){if(visible())sayRandom();autoSay()},60000+Math.random()*60000)})();
/* 起一卦守门：默认隐藏，点猫切换；夜里永不出。syncEntry 每分钟改 display，用观察者压回。 */
var gua=document.getElementById('guaEntry'),guaOpen=false;
function applyGua(){if(!gua)return;var show=guaOpen&&!night();gua.style.transition='opacity .5s ease';if(show){if(gua.style.display!=='block'){gua.style.display='block';gua.style.opacity='0';requestAnimationFrame(function(){requestAnimationFrame(function(){if(guaOpen&&!night())gua.style.opacity='1'})})}else if(gua.style.opacity!=='1'&&!gua._fading){gua._fading=1;setTimeout(function(){gua._fading=0;if(guaOpen&&!night())gua.style.opacity='1'},60)}}else{if(gua.style.display!=='none')gua.style.display='none';if(gua.style.opacity!=='0')gua.style.opacity='0'}}
if(gua){applyGua();new MutationObserver(applyGua).observe(gua,{attributes:true,attributeFilter:['style']})}
var guided=false;
function guide(){if(guided||!visible())return;guided=true;try{if(!localStorage.getItem('th_pet_guide')){localStorage.setItem('th_pet_guide','1');setTimeout(function(){if(visible())say('点我')},800)}}catch(e){}}

var W=510,H=308,g=cv.getContext('2d'),start={};
var LEN={ear:.9,tail:2.4,deep:3};
var img=new Image(),ready=false,running=false,raf=0,intersecting=false;
function trigger(a){start[a]=performance.now()}
var pressT=0,longPressed=false;
cv.addEventListener('pointerdown',function(){longPressed=false;pressT=setTimeout(function(){longPressed=true;trigger('deep')},550)});
['pointerup','pointercancel','pointerleave'].forEach(function(ev){cv.addEventListener(ev,function(){clearTimeout(pressT)})});
cv.addEventListener('click',function(){if(longPressed){longPressed=false;return}trigger('ear');trigger('tail');sayRandom();if(!night()){guaOpen=!guaOpen;applyGua()}});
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
function kick(){place();guide();if(ready&&!running&&visible()){running=true;raf=requestAnimationFrame(frame)}}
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
