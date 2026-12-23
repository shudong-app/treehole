/* v225 观音灵签：点小猫出「抽一签」（与起一卦并列，pet.js 守门同步显隐），
   每天一签绑身份（同起卦：第一次不拦、之后没暗号先设、删了不能重抽），
   请 hark 解签走现有私信预填。独立文件，删 index 引用即回滚，不碰电台/键盘定版。
   签诗底本：观音一百签通行本（上24/中58/下18），2026-12-23 与 knowyourbazi.com
   《观音灵签一百首》全表逐签核对（该站称与另外两个版本逐签比对）；古本签诗为公版，
   各庙用字/等第略有出入（如第二签有作中签），此处从通行本。 */
(function(){
if(document.getElementById('qianPanel'))return;
var $=function(id){return document.getElementById(id)};
var LOTS=[
'上|天开地辟结良缘，日吉时良万事全，若得此签非小可，人行中正帝王宣',
'下|鲸鱼未化守江湖，未许升腾离碧波，异日峥嵘身变态，从教一跃禹门过',
'下|冲风冒雨去还归，役役劳身似燕儿，衔得泥来呈叠后，到头叠坏复成泥',
'上|菱花镜破复重圆，女再求夫男再婚，自此门闾重改换，更添福禄与儿孙',
'中|一锄掘地要求泉，努力求之得最先，无意俄然遇知己，相逢携手上青天',
'中|投身岩下饲於菟，须是还他大丈夫，舍己也应难再得，通行天下此人无',
'下|奔波役役重重险，带水拖泥又渡山，更虑他方求别用，千山万水未能还',
'上|岁寒松柏古栽培，雨雪风霜总不摧，异日必当成大用，功名作个栋梁材',
'上|劳苦问我心中事，此意偏宜说向公，一片灵台明似镜，恰如明月正当空',
'中|椟藏无价宝和珍，只管他乡外处寻，好似将灯来觅火，不如安静莫劳心',
'上|欲求好事喜非常，争相姻亲只暂忙，毕竟到头成好事，贵人接引贵人乡',
'上|时临否极泰当来，抖擞从君出暗埃，若欲卯寅佳信至，管教立志事和谐',
'中|自小生身富贵家，眼前万事总奢华，要君赐受金鱼袋，四海传名足可夸',
'中|宛如仙鹤出樊笼，脱却羁縻处处通，南北东西无障碍，任君直上九霄中',
'中|触人口气最难吞，忽有灾危祸到门，卵破巢空无宿处，深为稳便把心存',
'中|攒眉思虑暂时开，咫尺云开见日来，宛如污泥中片玉，良工一举出尘埃',
'中|莫听闲言与是非，晨昏只好念阿弥，若将妄语为真实，画饼如何疗得饥',
'上|金乌西坠兔东临，日夜循环恒古今，僧道得之无不利，工商农士各开心',
'中|急水滩头放艇时，狂风作浪欲何为，待他浪静风停后，稳载船归过不危',
'中|当春久雨喜初晴，玉兔金乌渐渐明，旧事已成新事遂，看看一跳入蓬瀛',
'上|阴阳道合总由天，女嫁男婚岂偶然，但看龙蛇堪运动，熊罴叶梦喜团圆',
'上|四郊田亩皆枯竭，久旱俄然三日霖，花果草芽俱润泽，始知一雨值千金',
'中|欲攀仙桂蟾宫去，岂虑天门不放开，谋望一般音信好，高人自送岭头来',
'下|不成邻里不成家，水泡痴人似落花，若问君恩难得力，到头毕竟事如蔴',
'中|过了忧危第几重，从今再历永无凶，宽心自有宽心计，得遇高人护圣功',
'中|上下传来事总虚，天边接得一封书，书中许我功名事，直待终时亦是无',
'中|一谋一用一番机，虑后疑前不敢为，时至自然逢贵助，银墙铁壁好安居',
'中|东方月上正婵娟，顷刻云遮月半边，莫道圆时还又缺，须教缺处复重圆',
'中|宝剑光芒出匣时，匣中应不被尘欺，贵人亲手提携起，尽可防身更无疑',
'中|劝君切莫向他求，似鹤飞来暗箭投，若去采薪蛇伏草，恐遭毒手也堪忧',
'中|清闲无事静处坐，饥时吃饭困时卧，放下身心不用忙，必定不遭殃与祸',
'中|渺渺前途事可疑，石中藏玉有谁知，一朝良臣分明剖，始觉其中碧玉奇',
'中|石藏美玉在中心，得指何须向外寻，直待高人来剖析，恰如灵雨涤烦襟',
'中|出入行藏礼义恭，言必忠良听必聪，心下了然俱洞彻，光明如日正当空',
'中|衣冠重整就宿风，道是无功却有功，扫却当途荆棘碍，三人共议事相同',
'中|目前病讼不须忧，实地资财尽可求，恰好系猿今脱锁，得归仙洞去来游',
'中|欲问身安运泰时，风中灯烛不相宜，争如收拾深堂坐，庶免光摇近处期',
'下|镜月当空出匣时，刹那云雾暗迷离，宽心守待浮云散，更改相宜可望为',
'下|天边消息应难问，切莫私心强望求，若把石头磨作镜，精神枉费一时休',
'中|红轮西坠兔东升，阴长阳消是两形，若是女人占此卦，增添福禄称心情',
'中|无限好事君须记，恰如认贼作为子，莫贪眼下有些甜，可虑他时还受苦',
'上|君垂恩泽润无边，覆祷祈禳没党偏，一切有情皆受用，均沾乐利得周全',
'上|天地交泰万物新，自形自色自怡神，森罗万象皆精彩，事事和谐得称人',
'中|棋逢对手要藏机，黑白盘中未决时，到底欲知谁胜负，须教先着相机宜',
'上|温柔自是胜强刚，积善于门太吉昌，若是有人占此卦，宛如止渴遇琼浆',
'中|劝君耐守旧生涯，把定身心莫听邪，直待有人轻着力，满园枯木再开花',
'上|锦上添花色更鲜，运来禄马喜双全，时人莫讶功名晚，一举登科四海传',
'中|鹍鸟秋光化作鹏，遨翔得意尽飞腾，直冲万里云霄外，任是诸禽总不能',
'中|营图万事若冰澌，何必悭贪苦所为，只好静心闲处坐，待他兴变复奚疑',
'中|五湖四海尽行船，高挂风帆把舵坚，幸得顺风随所至，满船宝贝称心田',
'上|夏日初临日正长，人皆愁恼热非常，天公也解诸人意，故遣薰风特送凉',
'中|水中捉月费工夫，费尽功夫却又无，莫信闲言并浪论，枉抛心力也难图',
'中|失意翻成得意时，龙吟虎啸两相宜，青云有路终须到，许我功名必可期',
'下|梦中得宝醒来无，应说巫山只是虚，若问婚姻幷病讼，别寻生路相得宜',
'中|相传罔替子孙赞，衣禄丰盈富在天，金马玉堂人快乐，饥时吃饭困时眠',
'中|涧小石粗流水响，力劳撑驾恐损伤，路须指出前江去，风静潮平尽不妨',
'中|闻是闻非风过耳，好衣好禄日当空，君须记取他年事，汝意还同我意同',
'中|忠言善语君须记，莫向他方求别艺，劝君安守旧生涯，除却有余都不是',
'中|直上高楼去避身，四边绕处是荆榛，谁知造物安排定，得意番成失意人',
'下|抱薪救火火增烟，烧却三千及大千，若问营谋并出入，不如收拾莫忧燃',
'中|日上吟诗月下歌，逢场作戏笑呵呵，相逢会处难藏隐，喝啋齐声嗹哩啰',
'中|晨昏全赖佛扶持，虽是逢危不见危，若得贵人来接引，此时福禄自相随',
'中|昔日行船失了针，今朝依旧海中寻，若还寻得原针在，也费工夫也费心',
'下|譬若金鳞放碧漪，暗遭罗网四边围，思量无计翻身出，命到泉关苦独悲',
'下|眼前欢喜未为欢，危不危兮安不安，割肉成疮因甚事，不如守旧得安全',
'下|路险马行人去远，失群羊困虎相当，危滩船过风翻浪，春暮花残天降霜',
'上|一条金秤等君情，无增无减无重轻，为是平生心正直，文章不识义皆明',
'中|门庭清吉梦祯祥，积善于门大吉昌，讼理婚成蚕又熟，病逢良药得安康',
'中|冬来岭上一枝梅，叶落枯枝总不摧，探得阳春消息近，依然还我做花魁',
'下|朝朝役役恰如蜂，飞来飞去西复东，春暮花残无觅处，此身不恋旧丛中',
'中|谁知爱宠遇强徒，女子当年嫁二夫，自是一弓施两箭，骑龙跨马上安居',
'中|弄蜂须要求他蜜，只怕遭他尾上针，虽是眼前有异路，暗里深藏荆棘林',
'上|春雷震起蛰中虫，脱却尘凡出旧墉，忽遇风云交际处，自然变化得成龙',
'下|慵飞野鹤自投笼，欲举鹏霄落陷中，南北东西混障碍，此身憔悴恨无穷',
'中|宛如抱虎过山前，战战兢兢胆碎寒，幸得山前逢妙手，方能保得一身安',
'中|鱼龙混杂意和同，耐守寒潭未济中，不觉一朝头角耸，禹门一跳到天宫',
'中|梦中说梦获多财，身外浮名总莫猜，永远山遥难信定，贵人一指笑颜开',
'上|冷水来浇白雪洋，不寒不热自温凉，要行天下无他事，惟有中藏一艺强',
'中|虚空结愿结人缘，保得人安愿未还，得兔忘蹄真绝迹，敢将初誓谩轻瞒',
'上|直上高山去学仙，岂知一旦帝王宣，青天白日常明照，志在声名四海传',
'上|庭前叶落暮秋时，行客奔程势若飞，谢得天公轻着力，顺风相送宝船归',
'中|炎炎烈火焰烧天，焰里还生一朵莲，到底永成根不坏，依然枝叶色新鲜',
'中|譬若初三四五蟾，半无半有未完全，须教十五良宵夜，到处清光到处圆',
'下|因名丧德不和同，切忌忙中变作凶，醉后不知何处去，青松影里睡矇眬',
'中|重开山后藏前事，万宝园中可再团，醉咏新诗添逸兴，贵人引接上云衢',
'上|春来花发映阳台，万里舟行进宝来，跃过禹门三级浪，恰如平地一声雷',
'中|人行半岭日衔山，峻险巉岩未可攀，仰望上天垂护佑，此身犹在太虚间',
'中|木雕一虎在山林，远望威容意不禁，纵说不妨终可谓，此身如入大江心',
'上|出入营谋大吉昌，无瑕玉在石中藏，如今幸得高人指，获宝从心喜不常',
'上|忽朝一信天下墀，宝贝船装满载归，若问前程成底事，始终应得贵人提',
'中|好把愁眉须展开，大才大用荐将来，一条大路平如掌，凡有施为总称怀',
'上|经商得利称心怀，福禄荣华倍获财，若问进身谋望事，秀才一举状元回',
'中|鸾凤翎毛雨压垂，此时应被雀轻欺，忽朝一日云霄霁，依旧还教振羽衣',
'下|小人君子别贤愚，事有差讹合是非，琴遇知音当鼓操，争如定静得便宜',
'中|事业功勋暮与朝，荣华物态不胜饶，报君记取金鸡斗，福禄声名价自超',
'上|巍巍宝塔不寻常，八面玲珑尽放光，劝汝志心勤顶礼，天龙拥护降千祥',
'中|园林月色摇疏影，恍若铺成满地琼，几度儿童来收拾，岂知收拾总无成',
'下|经商出入事迟疑，恐惹闲愁与是非，如鸟飞投罗网陷，相看能有几人知',
'下|等闲骑马着鞭来，半有忧危半有财，似火方烧头上屋，天教一雨荡殃灾',
'下|欲就东兮欲就西，逢人说事转痴迷，登山不见神仙面，莫若归休更勿提'];
function lot(n){var p=LOTS[n-1].split('|');return{no:n,grade:p[0]+'签',lines:p[1].split('，')}}
var CN=['零','一','二','三','四','五','六','七','八','九'];
function cnNo(n){if(n===100)return'一百';if(n<10)return CN[n];var t=Math.floor(n/10),o=n%10;return(t>1?CN[t]:'')+'十'+(o?CN[o]:'')}
function night(){var h=new Date().getHours();return h>=1&&h<7}
function todayKey(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function loadHist(){try{return JSON.parse(localStorage.getItem('th_qian_v1')||'[]')}catch(e){return[]}}
function saveHist(h){try{localStorage.setItem('th_qian_v1',JSON.stringify(h.slice(0,90)))}catch(e){}}
function castMark(){try{return localStorage.getItem('th_qian_cast_v1')||''}catch(e){return''}}
function markCast(d){try{localStorage.setItem('th_qian_cast_v1',d)}catch(e){}}
function castToday(){var t=todayKey();if(castMark()===t)return true;
 if(loadHist().some(function(r){return r.date===t})){markCast(t);return true}return false}
function exempt(){try{return !!(typeof isAdmin!=='undefined'&&isAdmin)||(typeof user!=='undefined'&&user&&typeof ECHO_ID!=='undefined'&&user.id===ECHO_ID)}catch(e){return false}}
async function fetchState(){
 if(exempt())return{today:castToday(),ever:true,hasPass:true,exempt:true,server:false};
 try{
  var r=await sb.rpc('qian_cast_state');
  if(r.error||!r.data)throw r.error||new Error('no state');
  var st={today:!!r.data.today||castToday(),ever:!!r.data.ever||!!castMark()||loadHist().length>0,
   hasPass:!!r.data.has_pass,exempt:!!r.data.exempt,server:true};
  if(r.data.today)markCast(todayKey());
  return st;
 }catch(e){
  var hp=false;
  try{var r2=await sb.rpc('has_passphrase');hp=r2.data===true}catch(e2){}
  return{today:castToday(),ever:!!castMark()||loadHist().length>0,hasPass:hp,exempt:false,server:false};
 }
}
function needPass(st){return !!(st&&!st.exempt&&st.ever&&!st.hasPass&&!st.today)}

/* 入口：插在起一卦之后，显隐跟随 pet.js 守门（观察 guaEntry 样式同步），夜里永不出 */
var guaBtn=$('guaEntry');if(!guaBtn)return;
var entry=document.createElement('button');entry.type='button';entry.id='qianEntry';entry.textContent='抽一签';
entry.style.cssText='display:none;margin:-6px auto 0;border:0;background:none;color:rgba(201,177,131,.78);font-size:13px;font-weight:300;letter-spacing:.5em;text-indent:.5em;cursor:pointer;padding:14px 22px;transition:opacity .5s ease;opacity:0';
guaBtn.parentNode.insertBefore(entry,guaBtn.nextSibling);
function syncEntry(){
 var show=!night()&&guaBtn.style.display==='block';
 entry.style.display=show?'block':'none';
 entry.style.opacity=show?(guaBtn.style.opacity||'1'):'0';
}
new MutationObserver(syncEntry).observe(guaBtn,{attributes:true,attributeFilter:['style']});
setInterval(syncEntry,60000);syncEntry();
/* 我的签入口：我的卦行下方 */
var meRow=null;
(function(){var g=$('meGua');if(!g)return;
 meRow=document.createElement('div');meRow.className='me-row';meRow.id='meQian';
 meRow.innerHTML='<b>我的签</b><span id="meQianState">查看 ›</span>';
 g.parentNode.insertBefore(meRow,g.nextSibling);
 meRow.onclick=showHist;syncMe();
})();
function syncMe(){var st=$('meQianState'),h=loadHist();
 if(st)st.textContent=h.length?h.length+' 签 ›':'查看 ›'}
/* 全屏抽签页：仿 guaPanel（层级63、pf-head 标题固定、右滑返回 panelSwipe） */
var css=document.createElement('style');
css.textContent='#qianPanel{z-index:63!important;background:#000!important}'
+'#qianPanel .pf-head{background:#000!important;border-bottom:0!important}'
+'#qianBody{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:2vh 30px calc(40px + env(safe-area-inset-bottom));text-align:center;box-sizing:border-box}'
+'.qian-think{color:#e6ded0;font-size:16px;font-weight:300;letter-spacing:.22em;text-indent:.22em;margin-top:9vh}'
+'.qian-note{color:#7d776d;font-size:12px;letter-spacing:.18em;margin-top:14px}'
+'#qianIdle{display:flex;flex-direction:column;min-height:100%}'
+'#qianIdle .qian-note{margin-top:auto;padding-top:30px}'
+'.qian-ask{margin:26px auto 0;max-width:340px;width:100%}'
+'#qianQuestion{width:100%;box-sizing:border-box;background:transparent;border:0;border-bottom:1px solid #2a261e;border-radius:0;color:#e6ded0;font-size:16px;font-weight:300;letter-spacing:.06em;text-align:center;padding:10px 4px;outline:none;-webkit-appearance:none;appearance:none}'
+'#qianQuestion::placeholder{color:#57534b}'
+'#qianQuestion:focus{border-bottom-color:rgba(201,177,131,.65)}'
+'#qianShake{flex:none;margin:18px auto 2vh;border:0;background:none;cursor:pointer;padding:12px 16px;-webkit-tap-highlight-color:transparent}'
+'#qianShake:disabled{cursor:default}'
+'.qian-tube{position:relative;width:74px;height:92px;margin:0 auto;border:1.5px solid rgba(223,194,140,.75);border-top:0;border-radius:0 0 10px 10px;background:linear-gradient(180deg,rgba(240,220,174,.05),transparent)}'
+'.qian-tube::before{content:"";position:absolute;left:-6px;right:-6px;top:-1px;height:1.5px;background:linear-gradient(90deg,transparent,rgba(223,194,140,.75),transparent)}'
+'.qian-stick{position:absolute;bottom:14px;width:3px;height:74px;border-radius:2px;background:linear-gradient(180deg,#e8dcc0,rgba(201,177,131,.45));transform-origin:50% 100%}'
+'#qianShake.shaking .qian-tube{animation:qianShake .12s ease-in-out 9 alternate}'
+'#qianShake.shaking .qian-stick{animation:qianStick .12s ease-in-out 9 alternate}'
+'.qian-stick.rise{animation:qianRise .7s cubic-bezier(.22,1,.36,1) both!important}'
+'@keyframes qianShake{from{transform:rotate(-3.2deg)}to{transform:rotate(3.2deg)}}'
+'@keyframes qianStick{from{transform:rotate(-4deg) translateY(0)}to{transform:rotate(4deg) translateY(-5px)}}'
+'@keyframes qianRise{from{transform:translateY(0)}to{transform:translateY(-34px)}}'
+'@media (prefers-reduced-motion:reduce){#qianShake.shaking .qian-tube,#qianShake.shaking .qian-stick,.qian-stick.rise{animation-duration:.01s}}'
+'.qian-result{opacity:0;transform:translateY(10px);transition:opacity .6s ease,transform .6s cubic-bezier(.22,1,.36,1);pointer-events:none}'
+'.qian-result.on{opacity:1;transform:none;pointer-events:auto}'
+'.qian-no{font-family:"Songti SC","STSong",serif;font-size:34px;font-weight:500;letter-spacing:.3em;text-indent:.3em;color:#f5eedd;margin-top:8vh}'
+'.qian-grade{color:#c9b183;font-size:13px;letter-spacing:.5em;text-indent:.5em;margin-top:12px}'
+'.qian-poem{margin:34px auto 0;max-width:340px}'
+'.qian-poem div{font-family:"Songti SC","STSong",serif;color:#e6ded0;font-size:19px;font-weight:300;letter-spacing:.14em;text-indent:.14em;line-height:2.1}'
+'.qian-q{color:#7d776d;font-size:13px;letter-spacing:.1em;margin-top:26px}'
+'.qian-acts{display:flex;justify-content:center;gap:34px;margin-top:30px}'
+'.qian-acts button{border:0;background:none;cursor:pointer;font-size:15px;letter-spacing:.24em;text-indent:.24em;padding:10px 2px;color:#8a8478}'
+'.qian-acts button.gold{color:#c9b183}'
+'#qianPassTip{display:none;margin:26px auto 0}'
+'#qianPassTip button,#qianPassGo{border:0;background:none;cursor:pointer;color:#c9b183;font-size:13px;font-weight:300;letter-spacing:.14em;padding:12px 8px}'
+'#qianPassGo{margin-top:26px;font-size:15px;letter-spacing:.3em;text-indent:.3em}'
+'.qian-hist{max-width:420px;margin:4vh auto 0;text-align:left}'
+'.qian-hist-wrap{position:relative;overflow:hidden;border-bottom:1px solid #1d1b17}'
+'.qian-hist-row{display:flex;justify-content:space-between;align-items:center;width:100%;border:0;background:#000;cursor:pointer;padding:16px 2px;color:#e6ded0;font-size:15px;letter-spacing:.12em;position:relative;transition:transform .25s ease;box-sizing:border-box}'
+'.qian-hist-row.swiped{transform:translateX(-76px)}'
+'.qian-hist-row span{color:#7d776d;font-size:12px;letter-spacing:.06em}'
+'#qianTodayDone{text-align:center;margin:44px auto 0;color:#7d776d;font-size:13px;font-weight:300;letter-spacing:.3em;text-indent:.3em}'
+'#qianClearAll{display:block;margin:34px auto 0;border:0;background:none;color:#8a4a44;font-size:13px;letter-spacing:.3em;text-indent:.3em;cursor:pointer;padding:12px 20px}'
+'.qian-empty{color:#57534b;font-size:14px;letter-spacing:.2em;margin-top:12vh}'
+'.qian-cups{display:flex;justify-content:center;gap:44px;margin-top:12vh}'
+'.qian-cup{width:64px;height:34px;position:relative}'
+'.qian-cup svg{width:100%;height:100%;overflow:visible}'
+'.qian-cup .flat{fill:none;stroke:rgba(223,194,140,.85);stroke-width:1.6}'
+'.qian-cup .convex{fill:rgba(223,194,140,.16);stroke:rgba(223,194,140,.9);stroke-width:1.6}'
+'#qianCupBtn{border:0;background:none;cursor:pointer;padding:16px 30px;-webkit-tap-highlight-color:transparent}'
+'#qianCupBtn:disabled{cursor:default}'
+'.qian-cups.falling .qian-cup{animation:qianCupFall .85s cubic-bezier(.22,1,.36,1) both}'
+'.qian-cups.falling .qian-cup:last-child{animation-delay:.09s}'
+'@keyframes qianCupFall{0%{transform:translateY(-72px) rotate(-24deg);opacity:0}45%{opacity:1}62%{transform:translateY(4px) rotate(7deg)}78%{transform:translateY(-3px) rotate(-3deg)}100%{transform:translateY(0) rotate(0)}}'
+'@media (prefers-reduced-motion:reduce){.qian-cups.falling .qian-cup{animation-duration:.01s}}';
document.head.appendChild(css);
var sticks='';
for(var si=0;si<9;si++)sticks+='<span class="qian-stick" style="left:'+(8+si*7)+'px;height:'+(66+((si*13)%16))+'px;transform:rotate('+(-5+si*1.3)+'deg)"></span>';
var panel=document.createElement('section');panel.className='panel-full';panel.id='qianPanel';
panel.innerHTML='<div class="pf-head"><button id="qianBack" aria-label="返回" style="display:none">‹</button><span id="qianHeadSpace" style="min-width:36px"></span><h3 id="qianTitle"></h3><button id="qianClose" aria-label="关闭">×</button></div>'
+'<div id="qianBody">'
+'<div id="qianIdle"><div class="qian-think">心里想一件事</div>'
+'<div class="qian-ask"><input type="text" id="qianQuestion" maxlength="60" placeholder="想问什么，写一句更准" autocomplete="off" enterkeyhint="done"></div>'
+'<div class="qian-note" id="qianNote">点签筒抽一签</div>'
+'<button type="button" id="qianShake" aria-label="抽签"><span class="qian-tube" style="display:block">'+sticks+'</span></button></div>'
+'<div id="qianDone" style="display:none"><div class="qian-think">今日已抽</div><div class="qian-note">每天一签，明天再来</div></div>'
+'<div id="qianPass" style="display:none"><div class="qian-think">先设个暗号</div><div class="qian-note">暗号对上，明天这签还找得回来</div><button type="button" id="qianPassGo">去设暗号</button></div>'
+'<div id="qianCup" style="display:none"><div class="qian-think" id="qianCupThink">掷圣杯，确认此签</div>'
+'<button type="button" id="qianCupBtn" aria-label="掷圣杯"><span class="qian-cups" id="qianCups" style="display:flex"></span></button>'
+'<div class="qian-note" id="qianCupNote">点圣杯掷下</div></div>'
+'<div id="qianCast" style="display:none"><div class="qian-result" id="qianResult">'
+'<div class="qian-no" id="qianNo"></div><div class="qian-grade" id="qianGrade"></div>'
+'<div class="qian-poem" id="qianPoem"></div><div class="qian-q" id="qianQ"></div>'
+'<div class="qian-acts"><button type="button" id="qianAskBtn" class="gold">请 hark 解签</button><button type="button" id="qianDoneBtn">收下</button></div>'
+'<div id="qianPassTip"><button type="button" id="qianPassTipBtn">设个暗号，明天这签还找得回来 ›</button></div>'
+'</div></div>'
+'<div id="qianHist" style="display:none"><div class="qian-hist" id="qianHistList"></div><div id="qianTodayDone" style="display:none">今日已抽</div><button type="button" id="qianClearAll" style="display:none">清空</button></div>'
+'</div>';
document.body.appendChild(panel);
var cur=null,curDate=null,timers=[],busy=false,pending=null;
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function clearQuestion(){var q=$('qianQuestion');
 if(q){if(document.activeElement===q)q.blur();q.value=''}
 panel.classList.remove('kb-open');panel.style.setProperty('--kb','0px');
 $('qianBody').style.overflowY=''}
function openPanel(){panel.classList.add('open');
 try{if(typeof syncBodyLock==='function')syncBodyLock()}catch(e){}}
function closeQian(){clearTimers();busy=false;cur=null;pending=null;clearQuestion();
 document.querySelectorAll('.qian-hist-row.swiped').forEach(function(x){x.classList.remove('swiped')});
 panel.classList.remove('open','dragging');
 panel.style.transform='';panel.style.opacity='';panel.style.height='';panel.style.top='';
 $('qianDone').style.display='none';$('qianPass').style.display='none';$('qianPassTip').style.display='none';
 $('qianBack').style.display='none';$('qianHeadSpace').style.display='';
 try{if(typeof syncBodyLock==='function')syncBodyLock()}catch(e){}}
function showOnly(id){['qianIdle','qianDone','qianPass','qianCup','qianCast','qianHist'].forEach(function(x){
 $(x).style.display=(x===id)?'':'none'});
 $('qianBack').style.display='none';$('qianHeadSpace').style.display='';
 $('qianTitle').textContent=(id==='qianHist')?'我的签':'';
 $('qianBody').scrollTop=0}
function showIdle(){clearTimers();cur=null;curDate=null;pending=null;clearQuestion();
 $('qianResult').classList.remove('on');showOnly('qianIdle')}
function showDone(){clearTimers();cur=null;curDate=null;clearQuestion();showOnly('qianDone')}
function showPassGate(){clearTimers();cur=null;curDate=null;clearQuestion();showOnly('qianPass')}
function renderLot(rec,animate){
 cur=rec;curDate=rec.date;
 var l=lot(rec.no);
 $('qianNo').textContent='第'+cnNo(rec.no)+'签';
 $('qianGrade').textContent=l.grade+(rec.cups?(' · '+cnNo(rec.cups)+'掷圣杯'):'');
 $('qianPoem').innerHTML=l.lines.map(function(x){return'<div>'+x+'</div>'}).join('');
 $('qianQ').textContent=rec.q?('问：'+rec.q):'';
 showOnly('qianCast');
 var r=$('qianResult');r.classList.remove('on');
 timers.push(setTimeout(function(){r.classList.add('on')},animate?60:60));
}
async function openEntry(){
 if(night())return;
 syncEntry();
 var hist=loadHist(),t=todayKey(),today=null;
 hist.forEach(function(r){if(r.date===t)today=r});
 openPanel();
 if(today){renderLot(today,false);fetchState();return}
 if(castToday()){showDone();fetchState();return}
 showIdle();
 var st=await fetchState();
 if(!panel.classList.contains('open')||cur)return;
 if(st.today){markCast(t);showDone()}
 else if(needPass(st))showPassGate();
}
async function doDraw(){
 if(busy)return;busy=true;
 var btn=$('qianShake');btn.disabled=true;
 try{
  var st=await fetchState();
  if(st.today||castToday()){
   var t=todayKey(),today=null;
   loadHist().forEach(function(r){if(r.date===t)today=r});
   if(today)renderLot(today,false);else showDone();
   return;
  }
  if(needPass(st)){showPassGate();return}
  var q=($('qianQuestion').value||'').trim();
  if(document.activeElement===$('qianQuestion'))$('qianQuestion').blur();
  var no=1+Math.floor(Math.random()*100);
  btn.classList.add('shaking');
  var sticksEls=btn.querySelectorAll('.qian-stick');
  await new Promise(function(res){timers.push(setTimeout(res,1150))});
  btn.classList.remove('shaking');
  if(sticksEls[4])sticksEls[4].classList.add('rise');
  await new Promise(function(res){timers.push(setTimeout(res,650))});
  if(sticksEls[4])sticksEls[4].classList.remove('rise');
  if(!panel.classList.contains('open'))return;
  pending={no:no,q:q,tries:0,firstEver:!st.ever,hasPass:st.hasPass,exempt:st.exempt,server:st.server};
  showCup();
 }finally{busy=false;btn.disabled=false;btn.classList.remove('shaking')}
}

function cupSvg(convex){
 return '<span class="qian-cup"><svg viewBox="0 0 64 34">'
 +(convex
  ?'<path class="convex" d="M4 30 Q32 -8 60 30 Q32 20 4 30 Z"/>'
  :'<path class="flat" d="M4 8 Q32 40 60 8 Q32 18 4 8 Z"/>')
 +'</svg></span>';
}
function showCup(){
 showOnly('qianCup');
 $('qianCupThink').textContent='掷圣杯，确认此签';
 $('qianCupNote').textContent='点圣杯掷下';
 var box=$('qianCups');box.classList.remove('falling');
 box.innerHTML=cupSvg(true)+cupSvg(false);
 $('qianCupBtn').disabled=false;
}
async function doCup(){
 if(busy||!pending)return;busy=true;
 var btn=$('qianCupBtn');btn.disabled=true;
 try{
  pending.tries++;
  var a=Math.random()<.5,b=Math.random()<.5;
  var box=$('qianCups');
  box.classList.remove('falling');void box.offsetWidth;
  box.innerHTML=cupSvg(a)+cupSvg(b);
  box.classList.add('falling');
  $('qianCupNote').textContent='';
  await new Promise(function(res){timers.push(setTimeout(res,950))});
  if(!panel.classList.contains('open')||!pending)return;
  if(a!==b){
   $('qianCupThink').textContent='圣杯';
   $('qianCupNote').textContent='此签已确认';
   await new Promise(function(res){timers.push(setTimeout(res,700))});
   await confirmLot();
   return;
  }
  var name=(!a&&!b)?'笑杯':'阴杯';
  if(pending.tries>=3){
   $('qianCupThink').textContent=name;
   $('qianCupNote').textContent='三掷未得圣杯，重新摇签';
   var q=pending.q;pending=null;
   await new Promise(function(res){timers.push(setTimeout(res,1200))});
   if(!panel.classList.contains('open'))return;
   showIdle();
   $('qianQuestion').value=q;
   $('qianNote').textContent='重新点签筒摇签';
   return;
  }
  $('qianCupThink').textContent=name;
  $('qianCupNote').textContent='不算，再掷（还可掷'+(3-pending.tries)+'次）';
  btn.disabled=false;
 }finally{busy=false}
}
async function confirmLot(){
 var pd=pending;pending=null;
 if(pd.server&&!pd.exempt){
  try{
   var r=await sb.rpc('qian_claim_cast');
   if(r.data==='already'){markCast(todayKey());showDone();return}
   if(r.data==='need_pass'){showPassGate();return}
  }catch(e){}
 }
 var rec={date:todayKey(),no:pd.no,q:pd.q,cups:pd.tries,ts:Date.now()};
 var hist=loadHist().filter(function(x){return x.date!==rec.date});
 hist.unshift(rec);saveHist(hist);markCast(rec.date);syncMe();
 renderLot(rec,true);
 $('qianPassTip').style.display=(pd.firstEver&&!pd.hasPass&&!pd.exempt)?'block':'none';
}
function showHist(){
 clearTimers();cur=null;clearQuestion();showOnly('qianHist');
 var hist=loadHist(),box=$('qianHistList');
 $('qianClearAll').style.display=hist.length?'':'none';
 var t=todayKey(),hasToday=hist.some(function(r){return r.date===t});
 $('qianTodayDone').style.display=(castToday()&&!hasToday)?'':'none';
 if(!hist.length){box.innerHTML='<div class="qian-empty">还没有签</div>'}
 else{
  box.innerHTML='';
  hist.forEach(function(r){
   var l=lot(r.no);
   var wrap=document.createElement('div');wrap.className='qian-hist-wrap';
   var del=document.createElement('button');del.type='button';del.className='dm-del';del.textContent='删除';
   del.setAttribute('aria-label','删除这签');
   del.onclick=function(){deleteLot(r.date)};
   var b=document.createElement('button');b.type='button';b.className='qian-hist-row';
   b.innerHTML='<b style="font-weight:400">第'+cnNo(r.no)+'签 · '+l.grade+'</b><span>'+r.date+'</span>';
   var sx=0,sy=0;
   b.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
   b.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
    if(Math.abs(dx)<Math.abs(dy))return;
    if(dx<-50){box.querySelectorAll('.qian-hist-row.swiped').forEach(function(x){x.classList.remove('swiped')});b.classList.add('swiped')}
    else if(dx>50)b.classList.remove('swiped')},{passive:true});
   b.onclick=function(){if(b.classList.contains('swiped')){b.classList.remove('swiped');return}
    renderLot(r,false);
    $('qianBack').style.display='';$('qianHeadSpace').style.display='none';
    $('qianTitle').textContent='';$('qianBody').scrollTop=0};
   wrap.appendChild(del);wrap.appendChild(b);box.appendChild(wrap);
  });
 }
 $('qianBody').scrollTop=0;openPanel();
}
function deleteLot(date){
 saveHist(loadHist().filter(function(r){return r.date!==date}));
 if(curDate===date||date===todayKey()){cur=null;curDate=null}
 syncMe();showHist();
}
function clearLots(){
 if(!loadHist().length)return;
 if(!confirm(castToday()?'清空所有签？删掉后今天也不能重新抽签。':'清空所有签？'))return;
 saveHist([]);cur=null;curDate=null;syncMe();showHist();
}
function jumpPass(){closeQian();var nm=$('navMe');if(nm)nm.click();
 setTimeout(function(){var b=$('mePassBox');if(b&&b.style.display==='none')$('mePassRow').click()},450)}
function askHark(){
 if(!cur)return;
 var l=lot(cur.no);
 var msg='解签（观音灵签，勿改签文；问题空先问）第'+cnNo(cur.no)+'签·'+l.grade
  +(cur.cups?('（'+cnNo(cur.cups)+'掷圣杯）'):'')+'。签诗：'+l.lines.join('，')+'。我想问的是：'+(cur.q||'');
 if(msg.length>200)msg=msg.slice(0,200);
 closeQian();
 if(typeof openEchoDm!=='function')return;
 Promise.resolve(openEchoDm()).then(function(){
  var inp=$('dmInput');if(!inp)return;
  inp.value=msg;
  if(typeof dmGrow==='function')dmGrow();
  var btn=$('dmSendBtn');if(btn)btn.disabled=false;
  setTimeout(function(){inp.focus({preventScroll:true});
   inp.setSelectionRange(inp.value.length,inp.value.length)},380);
 });
}
entry.onclick=openEntry;
$('qianShake').onclick=doDraw;
$('qianCupBtn').onclick=doCup;
$('qianClose').onclick=closeQian;
$('qianDoneBtn').onclick=closeQian;
$('qianBack').onclick=showHist;
$('qianClearAll').onclick=clearLots;
$('qianAskBtn').onclick=askHark;
$('qianPassGo').onclick=jumpPass;
$('qianPassTipBtn').onclick=jumpPass;
/* 键盘同起卦：__kbAttach + kb-open + 短内容锁滚动 + 边缘拦截，关闭必失焦 */
(function(){var q=$('qianQuestion'),b=$('qianBody');
 if(window.__kbAttach)window.__kbAttach(q,panel,null);
 function lock(){if(!panel.classList.contains('kb-open')){b.style.overflowY='';return}
  var kb=parseFloat(panel.style.getPropertyValue('--kb'))||0;
  b.style.overflowY=(b.scrollHeight<=b.clientHeight+kb+2)?'hidden':''}
 q.addEventListener('focus',function(){panel.classList.add('kb-open');
  [120,380,600].forEach(function(ms){setTimeout(function(){lock();
   q.scrollIntoView({block:'center'})},ms)})});
 q.addEventListener('blur',function(){panel.classList.remove('kb-open');b.style.overflowY='';
  panel.style.setProperty('--kb','0px')});
 q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();q.blur()}});
 var sy=0;b.addEventListener('touchstart',function(e){sy=e.touches[0].clientY},{passive:true});
 b.addEventListener('touchmove',function(e){if(!panel.classList.contains('kb-open'))return;
  var dy=e.touches[0].clientY-sy,atTop=b.scrollTop<=0,atBot=b.scrollTop+b.clientHeight>=b.scrollHeight-1;
  if(b.style.overflowY==='hidden'||(atTop&&dy>0)||(atBot&&dy<0))e.preventDefault()},{passive:false});
})();
if(typeof panelSwipe==='function')panelSwipe('qianPanel',closeQian);
window.__qian={LOTS:LOTS,lot:lot,openEntry:openEntry,closeQian:closeQian,showHist:showHist};
})();
