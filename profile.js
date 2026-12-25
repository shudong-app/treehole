/* v266 晚晴主页只做内容（大照片/名字/介绍/状态/私信她/去看hark），底部「她留的话」入口点开才加载预览列表（正文2行+小图+♪，点进详情），主页不常驻帖子流 + v264 hark页头像固定对齐波形不被气泡顶跑（删气泡避让+观察者，气泡只在头像下）+ v263 晚晴帖子照片访客可见（主页缩略图签原图+缩略图、失败回退重签）+ v262 hark页晚晴头像猫正上方居中，猫不动、头像中心对齐电台波形#radioCanvas3中心（与问号钮同52px、点头像直进主页不放大、同步wanqing_photo、只hark页显示；固定top不随气泡跳，默认不压猫自言自语气泡#petSay）+ v259 晚晴置顶+主页（每日换装自动同步头图/头像/状态）（哥哥选定）：私信列表顶部固定 hark+林晚晴，左滑只清空不删；
   点晚晴昵称/置顶头像进主页（照片、hark主人、状态、她的帖子、私信按钮）。
   独立文件，删 index 引用即回滚。只拦截晚晴一人，普通访客昵称点击原样走 data-dm；
   不碰键盘定版、不碰电台定版、不改 dmPanel 结构（置顶行注入列表渲染结果）。
   层级：主页 63（dmPanel62 之上、viewer65 之下），点帖子先关主页再 openDetail(58)。 */
(function(){
if(document.getElementById('wanqingPanel'))return;
var WQ_ID='082f5d7a-55c9-49ee-8cc3-63f966b909f9',WQ_NAME='林晚晴',WQ_COLOR='#9db98a';
var WQ_IMG='./wanqing.webp?v296';
var WQ_PHOTO_PREFIX='https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/wanqing/';
try{var _cached=localStorage.getItem('th_wanqing_photo');if(_cached&&_cached.indexOf(WQ_PHOTO_PREFIX)===0)WQ_IMG=_cached}catch(e){}
function $(id){return document.getElementById(id)}
function esc2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function me(){try{return user}catch(e){return null}}
function isWqSelf(){var u=me();return !!(u&&u.id===WQ_ID)}
/* v296 访客私信晚晴已关:只管理员有入口;访客看主页/帖子/评论照常,旧私信记录不删 */
function isAdm(){try{return typeof isAdmin!=='undefined'&&!!isAdmin}catch(e){return false}}

/* ---------- 样式 ---------- */
var css=document.createElement('style');
css.textContent=
'#wanqingPanel{z-index:63!important;background:#000!important}'
+'#wanqingPanel .pf-head{background:#000!important;border-bottom:0!important}'
+'#wanqingBody{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:0 0 calc(48px + env(safe-area-inset-bottom));box-sizing:border-box}'
+'.wq-hero{position:relative;height:46dvh;min-height:300px;overflow:hidden;background:#111}'
+'.wq-hero img{width:100%;height:100%;object-fit:cover;object-position:center 22%;display:block}'
+'.wq-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.08) 40%,rgba(0,0,0,.88) 100%)}'
+'.wq-hero-txt{position:absolute;left:26px;right:26px;bottom:20px;z-index:2}'
+'.wq-name{font-size:30px;font-weight:300;letter-spacing:.18em;color:#f5eedd;display:flex;align-items:center;gap:10px}'
+'.wq-dot{width:10px;height:10px;border-radius:50%;background:'+WQ_COLOR+';box-shadow:0 0 10px '+WQ_COLOR+';flex:none}'
+'.wq-intro{margin-top:8px;font-size:14px;font-weight:300;letter-spacing:.14em;color:#d8cfba}'
+'.wq-status{margin:22px 26px 0;font-size:15px;font-weight:300;line-height:1.9;letter-spacing:.06em;color:#e6ded0}'
+'.wq-acts{display:flex;gap:34px;margin:20px 26px 0}'
+'.wq-acts button{border:0;background:none;cursor:pointer;font-size:15px;letter-spacing:.3em;text-indent:.3em;padding:10px 2px;color:#8a8478}'
+'.wq-acts button.gold{color:#c9b183}'
+'.wq-entry{display:flex;justify-content:space-between;align-items:center;width:calc(100% - 52px);margin:34px 26px 0;padding:18px 2px;border:0;border-top:1px solid #1c1a16;border-bottom:1px solid #1c1a16;background:none;cursor:pointer;color:#e6ded0;font-size:15px;font-weight:300;letter-spacing:.3em;text-align:left}'
+'.wq-entry span{color:#6f6a61;letter-spacing:0}'
+'.wq-posts{display:none}'
+'.wq-posts.open{display:block}'
+'.wq-post{margin:0 26px;padding:18px 0;border-bottom:1px solid #1c1a16;cursor:pointer}'
+'.wq-post time{font-size:12px;color:#6f6a61;letter-spacing:.1em}'
+'.wq-post p{margin:8px 0 0;font-size:15px;font-weight:300;line-height:1.85;color:#e6ded0;white-space:pre-wrap;word-break:break-word;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
+'.wq-bgm{color:#c9b183;font-size:13px;margin-left:8px}'
+'.wq-post img{margin-top:12px;width:96px;height:96px;object-fit:cover;border-radius:4px;display:block}'
+'.wq-empty{margin:26px;font-size:14px;font-weight:300;letter-spacing:.14em;color:#6f6a61}'
+'#dmWqRow .dm-ava{padding:0;overflow:hidden;border:1px solid rgba(157,185,138,.55)!important;background:#141712!important}'
+'#dmWqRow .dm-ava img{width:100%;height:100%;object-fit:cover;display:block}'
+'#dmWqRow .di-name{letter-spacing:.14em}';
css.textContent+='#wqHarkAva{position:fixed;left:50%;transform:translateX(-50%);top:calc(120px + env(safe-area-inset-top));width:52px;height:52px;border-radius:50%;border:1px solid rgba(201,177,131,.55);background:rgba(23,21,18,.92);padding:0;overflow:hidden;cursor:pointer;z-index:19;display:none;-webkit-tap-highlight-color:transparent}'
+'#wqHarkAva img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}';
document.head.appendChild(css);

/* ---------- 主页面板 ---------- */
var panel=document.createElement('section');
panel.className='panel-full';panel.id='wanqingPanel';
panel.innerHTML='<div class="pf-head"><button id="wanqingBack" aria-label="返回">‹</button>'
+'<h3>林晚晴</h3><span style="min-width:36px"></span></div>'
+'<div id="wanqingBody"></div>';
document.body.appendChild(panel);
function closeProfile(){panel.classList.remove('open');panel.style.transform='';panel.style.opacity='';
  try{syncBodyLock()}catch(e){}}
$('wanqingBack').onclick=closeProfile;
try{panelSwipe('wanqingPanel',closeProfile)}catch(e){}

function openProfile(){
  var body=$('wanqingBody');
  body.innerHTML='<div class="wq-hero"><img id="wqHeroImg" src="'+WQ_IMG+'" alt="林晚晴" onerror="this.onerror=null;this.src=\'./wanqing.webp?v296\'">'
   +'<div class="wq-hero-txt"><div class="wq-name"><span class="wq-dot"></span>林晚晴</div>'
   +'<div class="wq-intro">慢慢逛树洞的人 · hark 的主人</div></div></div>'
   +'<div class="wq-status" id="wqStatus">换了雾蓝衬衫裙，在公园慢慢走。hark 在家守着树洞，我出来透透气。</div>'
   +'<div class="wq-acts">'+(isWqSelf()||!isAdm()?'':'<button type="button" class="gold" id="wqDmBtn">私信她</button>')
   +'<button type="button" id="wqCatBtn">去看 hark</button></div>'
   +'<button type="button" class="wq-entry" id="wqPostsBtn">她留的话<span>›</span></button><div class="wq-posts" id="wqPosts"></div>';
  panel.classList.add('open');try{syncBodyLock()}catch(e){}
  body.scrollTop=0;
  var dm=$('wqDmBtn');if(dm)dm.onclick=function(){closeProfile();openDmThread(WQ_ID,WQ_NAME)};
  $('wqCatBtn').onclick=function(){closeProfile();openEchoDm()};
  var postsLoaded=false;
  $('wqPostsBtn').onclick=function(){
    var box=$('wqPosts'),open=box.classList.toggle('open');
    this.querySelector('span').textContent=open?'‹':'›';
    if(open&&!postsLoaded){postsLoaded=true;box.innerHTML='<div class="wq-empty">…</div>';loadPosts()}
    if(open)setTimeout(function(){box.scrollIntoView({behavior:'smooth',block:'start'})},60);
  };
  loadProfileSync();
}
function applyWqPhoto(url){
  if(!url||url.indexOf(WQ_PHOTO_PREFIX)!==0)return;
  WQ_IMG=url;try{localStorage.setItem('th_wanqing_photo',url)}catch(e){}
  var hero=$('wqHeroImg');if(hero&&hero.src!==url)hero.src=url;
  var ava=document.querySelector('#dmWqAva img');if(ava&&ava.src!==url)ava.src=url;
  var ha=document.querySelector('#wqHarkAva img');if(ha&&ha.src!==url)ha.src=url;
}
function loadProfileSync(){
  try{sb.from('settings').select('key,value').in('key',['wanqing_status','wanqing_photo']).then(function(r){
    ((r&&r.data)||[]).forEach(function(row){
      if(row.key==='wanqing_status'&&row.value){var el=$('wqStatus');if(el)el.textContent=row.value}
      if(row.key==='wanqing_photo')applyWqPhoto(row.value);
    });
  }).catch(function(){})}catch(e){}
}
window.__wqPhotoErr=async function(img){
  var path=img&&img.getAttribute('data-wqpath');if(!path)return;
  var stage=img.getAttribute('data-wqstage')||'thumb';
  var tries=Number(img.getAttribute('data-wqretry')||0);
  if(tries>=3)return;img.setAttribute('data-wqretry',String(tries+1));
  try{
    if(stage!=='orig'){
      img.setAttribute('data-wqstage','orig');
      if(typeof ensureSigned==='function')await ensureSigned([path]);
      if(typeof signed!=='undefined'&&signed[path]&&img.src!==signed[path]){img.src=signed[path];return}
    }
    if(window.refreshSigned)await window.refreshSigned(path,img);
  }catch(e){}
};
function loadPosts(){
  var box=$('wqPosts');if(!box)return;
  try{
    sb.from('messages').select('id,content,created_at,photo_path,bgm')
      .eq('user_id',WQ_ID).eq('is_hidden',false)
      .order('created_at',{ascending:false}).limit(30)
      .then(async function(r){
        var rows=(r&&r.data)||[];
        if(!rows.length){box.innerHTML='<div class="wq-empty">她还没留下话，等等她慢慢逛过来。</div>';return}
        var paths=[];
        rows.forEach(function(m){if(m.photo_path){paths.push(thumbPath(m.photo_path));paths.push(m.photo_path)}});
        if(paths.length&&typeof ensureSigned==='function'){try{await ensureSigned(paths)}catch(e){}}
        box.innerHTML=rows.map(function(m){
          var img='';
          if(m.photo_path){
            var thumb=thumbPath(m.photo_path);
            var src=(typeof signed!=='undefined'&&(signed[thumb]||signed[m.photo_path]))||'';
            var stage=(typeof signed!=='undefined'&&signed[thumb])?'thumb':'orig';
            img='<img loading="lazy" src="'+esc2(src)+'" alt="" data-wqpath="'+esc2(m.photo_path)+'" data-wqstage="'+stage+'" onerror="window.__wqPhotoErr&&window.__wqPhotoErr(this)">';
          }
          return '<div class="wq-post" data-wqpost="'+esc2(m.id)+'"><time>'+esc2(when(m.created_at))+(m.bgm?'<span class="wq-bgm">♪</span>':'')+'</time>'
            +(m.content?'<p>'+esc2(m.content)+'</p>':'')+img+'</div>';
        }).join('');
        box.querySelectorAll('img[data-wqpath]').forEach(function(img){
          if(!img.getAttribute('src'))window.__wqPhotoErr(img);
        });
        box.querySelectorAll('[data-wqpost]').forEach(function(el){
          el.onclick=function(){var id=el.getAttribute('data-wqpost');closeProfile();openDetail('post',id)};
        });
      }).catch(function(){box.innerHTML='<div class="wq-empty">暂时看不到，稍后再来。</div>'});
  }catch(e){box.innerHTML='<div class="wq-empty">暂时看不到，稍后再来。</div>'}
}
window.openWanqingProfile=openProfile;

/* ---------- 昵称点击：只拦截晚晴，普通访客原样 ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-dm]');
  if(t&&(t.getAttribute('data-dm')===WQ_ID||t.getAttribute('data-nick')===WQ_NAME)){
    e.preventDefault();e.stopPropagation();openProfile();return;
  }
  var per=e.target.closest&&e.target.closest('[data-sr-person]');
  if(per&&(per.getAttribute('data-sr-person')===WQ_ID||per.getAttribute('data-nick')===WQ_NAME)){
    e.preventDefault();e.stopPropagation();
    try{window.__saveSearchRecent&&window.__saveSearchRecent()}catch(err){}
    try{closeSearchPanel(false)}catch(err){}
    openProfile();
  }
},true);

/* ---------- 私信列表置顶：hark 之后固定晚晴，左滑只清空 ---------- */
var pinBusy=false;
function injectPin(){
  if(isWqSelf())return;
  var body=$('dmBody'),echo=$('dmEchoRow');
  if(!body)return;
  if(!isAdm()){/* v296 访客:不注入置顶,移除旧对话行与缓存置顶行(移除后无dup,观察者不再触发) */
    var pin=$('dmWqRow');if(pin){var pw=pin.closest('.dm-row');if(pw)pw.remove();else pin.remove()}
    body.querySelectorAll('[data-conv]').forEach(function(el){
      if(el.getAttribute('data-other')===WQ_ID){var w=el.closest('.dm-row');if(w)w.remove();else el.remove()}});
    return}
  if(!echo||$('dmWqRow'))return;
  if(($('dmTitle')||{}).textContent!=='私信')return;
  /* 去重：普通对话行里若已有晚晴，移除，置顶行承接最后一条与未读 */
  var dup=null,last='',unread=0;
  body.querySelectorAll('[data-conv]').forEach(function(el){
    if(el.getAttribute('data-other')===WQ_ID){
      dup=el;var l=el.querySelector('.di-last');if(l)last=l.textContent;
      var badge=el.querySelector('span');if(badge&&/^\d/.test(badge.textContent))unread=parseInt(badge.textContent,10)||0;
    }
  });
  var row=document.createElement('div');row.className='dm-row';
  row.innerHTML='<button class="dm-del" id="dmWqClear" style="background:#8a6d3b">清空</button>'
   +'<div class="dm-item" id="dmWqRow"><div class="dm-ava" id="dmWqAva"><img src="'+WQ_IMG+'" alt="林晚晴" onerror="this.onerror=null;this.src=\'./wanqing.webp?v296\'"></div>'
   +'<div class="di-main"><div class="di-name" id="dmWqName">林晚晴 <span style="font-size:11px;color:var(--muted)">hark 的主人</span></div>'
   +'<div class="di-last">'+esc2(last||'慢慢逛树洞，点我聊聊')+'</div></div>'
   +(unread?'<span style="background:#e5484d;color:#fff;font-size:11px;min-width:18px;height:18px;border-radius:999px;display:flex;align-items:center;justify-content:center;padding:0 5px;flex:none">'+(unread>99?'99+':unread)+'</span>':'')
   +'</div>';
  var echoWrap=echo.closest('.dm-row')||echo;
  echoWrap.parentNode.insertBefore(row,echoWrap.nextSibling);
  if(dup){var dupWrap=dup.closest('.dm-row');if(dupWrap)dupWrap.remove()}
  var item=$('dmWqRow'),sx=null;
  item.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  item.addEventListener('touchend',function(e){if(sx===null)return;
    var dx=e.changedTouches[0].clientX-sx;sx=null;
    if(dx<-50)item.classList.add('swiped');else if(dx>50)item.classList.remove('swiped')},{passive:true});
  item.onclick=function(e){
    if(item.classList.contains('swiped')){item.classList.remove('swiped');return}
    if(e.target.closest('#dmWqAva')||e.target.closest('#dmWqName')){openProfile();return}
    openDmThread(WQ_ID,WQ_NAME);
  };
  loadProfileSync();
  $('dmWqClear').onclick=async function(){
    if(!confirm('清空和林晚晴的对话？'))return;
    try{
      var u=me();if(!u)throw new Error('no user');
      var a=[u.id,WQ_ID].sort();
      var r=await sb.from('dm_conversations').select('id').eq('user_a',a[0]).eq('user_b',a[1]).maybeSingle();
      if(r.data)await sb.from('dm_conversations').delete().eq('id',r.data.id);
      openDmList();dmRefreshBadge();
    }catch(e){toast('清空失败')}
  };
}
var dmBody=$('dmBody');
if(dmBody)new MutationObserver(function(){
  if(pinBusy)return;pinBusy=true;
  requestAnimationFrame(function(){pinBusy=false;injectPin()});
}).observe(dmBody,{childList:true});

/* ---------- hark页晚晴头像：猫正上方居中，与问号钮同52px，点头像直进主页；
   猫不动，头像中心对齐电台波形 #radioCanvas3 中心（波形定版 top:calc(10% - 24px)、height:14%，
   中心=radioBox顶+17%高-24px；pager横向平移不影响纵坐标，实测 rect 最准，resize 重算）；
   固定位置不随猫自言自语气泡 #petSay 跳动：头像永不避让气泡（v263避让+观察气泡style，
   气泡出现即把头像顶跑，哥哥真机发现）；气泡在头像下方，极端猫/字号相撞时只把气泡下压到头像底+12 ---------- */
var harkAva=document.createElement('button');
harkAva.type='button';harkAva.id='wqHarkAva';harkAva.setAttribute('aria-label','林晚晴主页');
harkAva.innerHTML='<img src="'+WQ_IMG+'" alt="林晚晴" onerror="this.onerror=null;this.src=\'./wanqing.webp?v296\'">';
document.body.appendChild(harkAva);
harkAva.onclick=function(){openProfile()};
function placeHarkAva(){
  var cv=$('radioCanvas3'),top=null;
  if(cv){var r=cv.getBoundingClientRect();if(r.height>0)top=r.top+r.height/2-26}
  if(top==null||!isFinite(top)){
    /* 波形未就绪兜底：按公式估算 pager 顶(66+safe) + radioBox高(屏高-66-57-safe区-90底距)的17%-24-26 */
    var sat=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0;
    top=66+sat+(window.innerHeight-66-57-90)*0.17-50;
  }
  top=Math.max(top,64);
  harkAva.style.top=top+'px';
  /* 头像固定不动；气泡若与头像相撞（极端设置），只下压气泡到头像底边+12，不顶头像 */
  var say=$('petSay'),qa=$('qaView');
  if(say&&qa){var sr=say.getBoundingClientRect(),qr=qa.getBoundingClientRect();
    if(sr.height>0&&sr.top<top+52+12)say.style.top=(top+52+12-qr.top)+'px'}
}
var lastSync=0;
function syncHarkAva(){
  var ask=$('qaAskBtn'),gate=$('gate');
  var show=ask&&ask.style.display==='flex'&&!(gate&&gate.classList.contains('open'));
  harkAva.style.display=show?'block':'none';
  if(show){placeHarkAva();requestAnimationFrame(placeHarkAva)}
  if(show&&Date.now()-lastSync>60000){lastSync=Date.now();loadProfileSync()}
}
window.addEventListener('resize',function(){if(harkAva.style.display!=='none')placeHarkAva()});
/* 不观察气泡style：气泡出现/消失不触发头像重定位，头像不被顶跑 */
var askBtn=$('qaAskBtn');
if(askBtn)new MutationObserver(syncHarkAva).observe(askBtn,{attributes:true,attributeFilter:['style']});
var gateEl=$('gate');
if(gateEl)new MutationObserver(syncHarkAva).observe(gateEl,{attributes:true,attributeFilter:['class']});
syncHarkAva();
})();
