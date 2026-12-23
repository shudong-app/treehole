/* v229 猫日记（原「他的盒子」改名）：猫日记+猫收藏合一，加页边留言（私下）与爪印。每天叼回一样东西+一句日记，按北京时间日期确定性选取，
   同日全站一致、30天不重复，没人互动也照常。入口点小猫第三项（跟随 pet.js 守门，夜里01-07不出）。
   管理员在「小猫」设置里改日记句（settings box_lines，一行一句对应30样）。删 index 引用即回滚。 */
(function(){
function $(id){return document.getElementById(id)}
function night(){var h=new Date().getHours();return h>=1&&h<7}
if($('boxEntry'))return;

/* 30样金线条小图（viewBox 0 0 100 100，细线圆角，与猫同画风）+ 猫视角日记 */
var S='fill="none" stroke="#d8bd8a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
var S2='fill="none" stroke="rgba(216,189,138,.55)" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"';
var F='fill="rgba(216,189,138,.9)"';
function svg(inner){return '<svg viewBox="0 0 100 100" '+S+'>'+inner+'</svg>'}
var ITEMS=[
{name:'一片叶子',line:'在电台页捡的，雨声里泡了一夜。',art:svg('<path d="M50 12 C74 26 80 52 66 72 C54 89 34 90 24 80 C34 76 38 64 36 50 C34 32 40 18 50 12 Z"/><path d="M28 82 C40 62 54 42 70 26" '+S2+'/><path d="M42 62 C48 62 53 60 57 56 M50 48 C56 48 60 46 64 42" '+S2+'/><path d="M24 80 C20 86 16 89 12 90"/>')},
{name:'一颗星',line:'掉在问候句旁边，我爪子碰过，尖都磨圆了。',art:svg('<path d="M50 14 L58 38 L83 39 L63 54 L70 79 L50 64 L30 79 L37 54 L17 39 L42 38 Z"/><circle cx="50" cy="50" r="2.4" '+F+' stroke="none"/><path d="M20 18 l1.5 4 M80 16 l1.5 4 M86 66 l4 1.5" '+S2+'/>')},
{name:'一根羽毛',line:'不知道谁掉的，轻得像一句没说完的话。',art:svg('<path d="M68 12 C44 18 28 42 26 72 C40 76 62 66 70 44 C75 30 74 18 68 12 Z"/><path d="M26 72 C38 52 52 32 68 14" '+S2+'/><path d="M36 58 C44 58 50 56 55 52 M44 44 C51 44 56 42 60 38 M53 31 C58 31 62 29 65 26" '+S2+'/><path d="M26 72 C22 79 18 84 13 88"/>')},
{name:'一枚铜钱',line:'起卦那三枚里的一枚，今夜借来放盒子里。',art:svg('<circle cx="50" cy="50" r="34"/><circle cx="50" cy="50" r="30" '+S2+'/><rect x="41" y="41" width="18" height="18" rx="2"/><path d="M50 22 v6 M50 72 v6 M22 50 h6 M72 50 h6" '+S2+'/>')},
{name:'一片雪花',line:'落在鼻尖上，凉了一下，就收起来了。',art:svg('<path d="M50 14 V86 M19 32 L81 68 M81 32 L19 68"/><path d="M50 14 l-7 9 M50 14 l7 9 M50 86 l-7-9 M50 86 l7-9 M19 32 l11 1 M19 32 l5 10 M81 68 l-11-1 M81 68 l-5-10 M81 32 l-11 1 M81 32 l-5 10 M19 68 l11-1 M19 68 l5-10"/><circle cx="50" cy="50" r="4"/>')},
{name:'一滴露水',line:'清晨的，圆里有一点光，晃一晃还在。',art:svg('<path d="M50 14 C50 14 26 44 26 62 a24 24 0 0 0 48 0 C74 44 50 14 50 14 Z"/><path d="M38 60 a12 12 0 0 0 8 14" '+S2+'/><circle cx="62" cy="56" r="2.2" '+F+' stroke="none"/>')},
{name:'一团红线',line:'绕成小团，谁的缘分，线头我替他留着。',art:svg('<circle cx="48" cy="54" r="30" stroke="#c46a5a"/><path d="M22 44 C36 36 60 36 74 46 M20 58 C36 50 62 50 76 60 M28 72 C42 64 58 64 68 70 M34 30 C30 48 32 66 40 80 M56 26 C62 44 60 64 52 82" fill="none" stroke="rgba(196,106,90,.6)" stroke-width="1.1" stroke-linecap="round"/><path d="M72 74 C82 80 86 86 84 92" stroke="#c46a5a"/>')},
{name:'一张旧车票',line:'目的地糊了，日期还清楚，是个好日子。',art:svg('<path d="M16 34 h68 v12 a6 6 0 0 0 0 12 v12 h-68 v-12 a6 6 0 0 0 0-12 Z"/><path d="M62 36 v28" stroke-dasharray="3 4" '+S2+'/><path d="M26 46 h26 M26 56 h18" '+S2+'/><circle cx="73" cy="52" r="5" '+S2+'/>')},
{name:'一颗纽扣',line:'谁掉的不知道，扣眼里还留着一点线。',art:svg('<circle cx="50" cy="50" r="32"/><circle cx="50" cy="50" r="25" '+S2+'/><circle cx="42" cy="42" r="2.6"/><circle cx="58" cy="42" r="2.6"/><circle cx="42" cy="58" r="2.6"/><circle cx="58" cy="58" r="2.6"/><path d="M42 42 L58 58 M58 42 L42 58" '+S2+'/>')},
{name:'一小截月光',line:'弯的，从窗边剪下来的，夜里能照路。',art:svg('<path d="M66 14 C46 22 34 38 34 54 C34 74 50 88 70 88 C56 80 48 68 48 52 C48 36 55 22 66 14 Z"/><path d="M76 26 l1.6 4.4 L82 32 l-4.4 1.6 L76 38 l-1.6-4.4 L70 32 l4.4-1.6 Z" '+S2+'/><circle cx="84" cy="58" r="1.8" '+F+' stroke="none"/>')},
{name:'一粒种子',line:'还没发芽，我每天看它一眼，替它守着。',art:svg('<path d="M50 88 V54"/><path d="M50 54 C50 40 40 32 26 32 C26 46 36 54 50 54 Z"/><path d="M50 46 C50 34 58 26 72 26 C72 38 64 46 50 46 Z"/><path d="M34 88 h32" '+S2+'/><circle cx="50" cy="66" r="2" '+F+' stroke="none"/>')},
{name:'一封没寄出的信',line:'折得很小，写信的人大概已经不难过了。',art:svg('<rect x="16" y="30" width="68" height="44" rx="4"/><path d="M18 34 L50 56 L82 34"/><path d="M18 70 L40 52 M82 70 L60 52" '+S2+'/><circle cx="50" cy="62" r="4.5" stroke="#c46a5a"/>')},
{name:'一枚贝壳',line:'贴在耳朵边，还有海的声音，借你听。',art:svg('<path d="M50 84 L22 44 C18 26 34 14 50 14 C66 14 82 26 78 44 Z"/><path d="M50 84 L34 22 M50 84 V16 M50 84 L66 22" '+S2+'/><path d="M28 36 C40 30 60 30 72 36" '+S2+'/>')},
{name:'一条小鱼',line:'梦里钓的，醒来还在，就放盒子里养着。',art:svg('<path d="M14 52 C30 32 54 28 72 44 L86 32 C84 44 84 58 86 70 L72 58 C54 74 30 70 14 52 Z"/><circle cx="32" cy="47" r="2.4" '+F+' stroke="none"/><path d="M44 38 C40 46 40 56 44 64" '+S2+'/><circle cx="24" cy="26" r="3" '+S2+'/><circle cx="36" cy="18" r="2" '+S2+'/>')},
{name:'一把纸伞',line:'雨夜里撑过，伞面上还留着雨的味道。',art:svg('<path d="M14 48 C22 28 36 18 50 18 C64 18 78 28 86 48 C78 42 70 42 64 48 C58 42 42 42 36 48 C30 42 22 42 14 48 Z"/><path d="M50 18 V76 a7 7 0 0 1-14 0"/><path d="M50 18 C44 28 40 38 38 46 M50 18 C56 28 60 38 62 46" '+S2+'/><path d="M50 12 v6"/>')},
{name:'一串风铃',line:'风一过就响，像有人在远处喊我。',art:svg('<path d="M50 12 v10"/><path d="M32 34 C32 26 40 22 50 22 C60 22 68 26 68 34 L72 46 H28 Z"/><path d="M50 46 v10"/><rect x="44" y="56" width="12" height="20" rx="3"/><path d="M50 62 v8" '+S2+'/>')},
{name:'一把钥匙',line:'不知道开哪扇门，先收着，门会自己找来。',art:svg('<circle cx="34" cy="34" r="16"/><circle cx="34" cy="34" r="9" '+S2+'/><path d="M46 46 L80 80"/><path d="M68 68 l10-4 M76 76 l9-3"/>')},
{name:'一支蜡烛',line:'守夜用的，火苗小小的，够照一页日记。',art:svg('<path d="M50 14 C56 22 58 28 50 36 C42 28 44 22 50 14 Z"/><path d="M50 36 v6"/><path d="M38 44 h24 v38 a4 4 0 0 1-4 4 h-16 a4 4 0 0 1-4-4 Z"/><path d="M38 52 C44 56 44 62 40 66 M62 50 C58 54 58 58 61 62" '+S2+'/><path d="M30 88 h40" '+S2+'/>')},
{name:'一杯热茶',line:'夜里泡的，凉了就再热，心事也是。',art:svg('<path d="M24 42 h48 v14 a20 20 0 0 1-20 20 h-8 a20 20 0 0 1-20-20 Z"/><path d="M72 46 h4 a10 10 0 0 1 0 20 h-6"/><path d="M38 32 C36 26 40 22 38 16 M52 32 C50 26 54 22 52 16" '+S2+'/><path d="M26 88 h44" '+S2+'/>')},
{name:'一只蝴蝶',line:'翅膀上有月亮的斑，飞累了在我盒里歇脚。',art:svg('<path d="M48 46 C34 26 16 22 14 36 C12 48 30 54 48 52"/><path d="M52 46 C66 26 84 22 86 36 C88 48 70 54 52 52"/><path d="M48 56 C36 58 24 66 28 76 C31 84 44 78 48 64"/><path d="M52 56 C64 58 76 66 72 76 C69 84 56 78 52 64"/><path d="M50 40 V72"/><path d="M50 40 C46 32 40 28 34 26 M50 40 C54 32 60 28 66 26" '+S2+'/><circle cx="30" cy="40" r="3" '+S2+'/><circle cx="70" cy="40" r="3" '+S2+'/>')},
{name:'一罐萤火虫',line:'夏夜里借的光，天亮就放它们走。',art:svg('<path d="M36 24 h28 M38 24 v6 h24 v-6"/><path d="M34 30 h32 v44 a10 10 0 0 1-10 10 h-12 a10 10 0 0 1-10-10 Z"/><circle cx="44" cy="50" r="2.4" '+F+' stroke="none"/><circle cx="58" cy="62" r="2" '+F+' stroke="none"/><circle cx="50" cy="74" r="1.7" '+F+' stroke="none"/><path d="M44 50 l-6-6 M58 62 l7-5" '+S2+'/>')},
{name:'一颗松果',line:'一层一层抱着，像我蜷起来睡觉的样子。',art:svg('<path d="M50 14 C62 24 68 38 66 52 C64 68 58 80 50 86 C42 80 36 68 34 52 C32 38 38 24 50 14 Z"/><path d="M38 36 C46 42 54 42 62 36 M36 52 C45 58 55 58 64 52 M40 68 C47 73 53 73 60 68" '+S2+'/><path d="M50 14 V8"/>')},
{name:'一把木梳',line:'梳过长头发的，齿缝里还有桂花香。',art:svg('<path d="M24 22 h52 a6 6 0 0 1 6 6 v10 H24 Z"/><path d="M30 38 v34 M40 38 v38 M50 38 v40 M60 38 v38 M70 38 v34"/><circle cx="50" cy="30" r="2.4" '+S2+'/>')},
{name:'一枚邮票',line:'盖过邮戳的，说明它真的到过远方。',art:svg('<path d="M28 16 h44 v68 h-44 Z" stroke-dasharray="1 5" stroke-width="2.4"/><path d="M36 26 h28 v48 h-28 Z" '+S2+'/><path d="M42 62 C46 50 54 44 60 40" '+S2+'/><circle cx="56" cy="36" r="4" '+S2+'/>')},
{name:'一只小船',line:'纸折的，载过一句话，漂到我这里停下。',art:svg('<path d="M50 20 L50 58 L72 58 Z"/><path d="M46 30 L46 58 L30 58 Z" '+S2+'/><path d="M18 64 h64 l-8 14 H28 Z"/><path d="M24 88 C32 84 40 88 48 84 C56 88 64 84 72 88" '+S2+'/>')},
{name:'一盏小灯笼',line:'提着走夜路，光晃一晃，影子也晃一晃。',art:svg('<path d="M50 10 v8 M38 18 h24"/><path d="M38 18 C28 30 28 56 38 68 h24 C72 56 72 30 62 18"/><path d="M50 18 C42 32 42 54 50 68 M50 18 C58 32 58 54 50 68" '+S2+'/><path d="M36 68 h28 M50 68 v8 M44 84 h12 M50 76 v8" '+S2+'/>')},
{name:'两颗樱桃',line:'一颗甜一颗酸，像日子，得一起吃。',art:svg('<path d="M62 16 C50 30 40 44 34 62 M62 16 C62 34 64 48 68 60"/><path d="M62 16 C70 8 82 8 88 14 C82 22 70 24 62 16 Z"/><circle cx="32" cy="72" r="15"/><circle cx="70" cy="74" r="14"/><path d="M26 66 a7 7 0 0 1 5-5 M64 68 a7 7 0 0 1 5-5" '+S2+'/>')},
{name:'一朵云',line:'白天飘累了，夜里落下来，在盒里睡一觉。',art:svg('<path d="M30 72 a16 16 0 0 1-2-31 a22 22 0 0 1 42-6 a15 15 0 0 1 4 37 Z"/><path d="M40 84 l-3 6 M56 84 l-3 6 M70 82 l-3 6" '+S2+'/>')},
{name:'一轮日出',line:'守到天亮才有，半个太阳，够暖爪子了。',art:svg('<path d="M26 72 a24 24 0 0 1 48 0"/><path d="M50 30 V18 M28 42 L20 34 M72 42 L80 34 M18 62 H8 M82 62 h10" '+S2+'/><path d="M14 72 h72 M24 84 h52" '+S2+'/>')},
{name:'我的爪印',line:'今天没叼到什么，就把爪印留在这里，证明我来过。',art:svg('<ellipse cx="50" cy="66" rx="17" ry="14"/><ellipse cx="26" cy="46" rx="7" ry="10" transform="rotate(-18 26 46)"/><ellipse cx="42" cy="34" rx="7" ry="11" transform="rotate(-6 42 34)"/><ellipse cx="59" cy="34" rx="7" ry="11" transform="rotate(6 59 34)"/><ellipse cx="75" cy="46" rx="7" ry="10" transform="rotate(18 75 46)"/>')}
];
var lines=null; /* 管理员 box_lines 覆盖（一行一句对应30样，空行保留默认） */
function lineOf(i){return (lines&&lines[i])?lines[i]:ITEMS[i].line}

/* 北京时间日期 -> 天数（全站一致） */
function bjDay(offset){
 var parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-');
 var d=Date.UTC(+parts[0],+parts[1]-1,+parts[2])-(offset||0)*86400000;
 return {day:Math.floor(d/86400000),date:new Date(d)};
}
function itemIdx(day){return ((day*7+3)%30+30)%30} /* 7与30互质，30天不重复 */
function fmtDate(dt){return (dt.getUTCMonth()+1)+'月'+dt.getUTCDate()+'日'}

/* 入口：插在抽一签之后，显隐跟随 pet.js 守门，夜里永不出 */
var guaBtn=$('guaEntry');if(!guaBtn)return;
var entry=document.createElement('button');entry.type='button';entry.id='boxEntry';entry.textContent='猫日记';
entry.style.cssText='display:none;margin:-6px auto 0;border:0;background:none;color:rgba(201,177,131,.78);font-size:13px;font-weight:300;letter-spacing:.5em;text-indent:.5em;cursor:pointer;padding:14px 22px;transition:opacity .5s ease;opacity:0';
var qianBtn=$('qianEntry');
guaBtn.parentNode.insertBefore(entry,(qianBtn||guaBtn).nextSibling);
function syncEntry(){
 var show=!night()&&guaBtn.style.display==='block';
 entry.style.display=show?'block':'none';
 entry.style.opacity=show?(guaBtn.style.opacity||'1'):'0';
}
new MutationObserver(syncEntry).observe(guaBtn,{attributes:true,attributeFilter:['style']});
setInterval(syncEntry,60000);syncEntry();

/* 全屏猫日记页：仿 qianPanel（层级63、pf-head 标题固定） */
var css=document.createElement('style');
css.textContent='#boxPanel{z-index:63!important;background:#000!important}'
+'#boxPanel .pf-head{background:#000!important;border-bottom:0!important}'
+'#boxBody{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2vh 34px calc(34px + env(safe-area-inset-bottom));text-align:center;box-sizing:border-box;touch-action:pan-y;user-select:none;-webkit-user-select:none}'
+'.box-date{color:#7d776d;font-size:12px;letter-spacing:.34em;text-indent:.34em}'
+'.box-art{width:min(42vw,172px);height:min(42vw,172px);margin:3.5vh 0 3vh;transition:width .3s ease,height .3s ease,margin .3s ease;filter:drop-shadow(0 0 14px rgba(216,189,138,.28))}'
+'.box-art svg{width:100%;height:100%}'
+'.box-name{font-family:"Songti SC","STSong",serif;color:#f5eedd;font-size:21px;font-weight:300;letter-spacing:.3em;text-indent:.3em}'
+'.box-line{color:#cbbfa5;font-size:15px;font-weight:300;letter-spacing:.08em;line-height:1.9;margin-top:16px;max-width:320px}'
+'.box-page{color:#57534b;font-size:11px;letter-spacing:.3em;text-indent:.3em;margin-top:3.5vh}'
+'.box-hint{color:#45413a;font-size:11px;letter-spacing:.24em;text-indent:.24em;margin-top:12px}'
+'#boxCard{transition:opacity .28s ease,transform .28s cubic-bezier(.22,1,.36,1);display:flex;flex-direction:column;align-items:center}'
+'#boxCard.out-l{opacity:0;transform:translateX(-26px)}#boxCard.out-r{opacity:0;transform:translateX(26px)}'
+'#boxFoot{flex:none;padding:6px 26px calc(20px + env(safe-area-inset-bottom));box-sizing:border-box}'
+'#boxFoot.hide{display:none}'
+'#boxNotes{max-height:20vh;overflow-y:auto;-webkit-overflow-scrolling:touch;margin-bottom:10px}'
+'.box-note{display:flex;align-items:baseline;gap:10px;padding:7px 2px;border-bottom:1px solid rgba(255,255,255,.06);text-align:left}'
+'.box-note span{flex:1;color:#cbbfa5;font-size:14px;font-weight:300;letter-spacing:.04em;line-height:1.6;word-break:break-word}'
+'.box-note em{font-style:normal;color:#7d776d;font-size:11px;letter-spacing:.14em;flex:none}'
+'.box-note button{flex:none;border:0;background:none;color:#8a8172;font-size:12px;cursor:pointer;padding:4px 2px}'
+'#boxBar{display:flex;align-items:center;gap:12px}'
+'#boxPaw{flex:none;display:flex;align-items:center;gap:6px;border:1px solid rgba(216,189,138,.28);background:none;border-radius:999px;padding:7px 13px;color:#a99f8d;font-size:13px;cursor:pointer;transition:transform .15s ease}'
+'#boxPaw:active{transform:scale(.92)}'
+'#boxPaw svg{width:17px;height:17px}'
+'#boxPaw.on{color:#e8c987;border-color:rgba(232,201,135,.65)}'
+'#boxPaw.on svg ellipse{fill:rgba(232,201,135,.85)}'
+'#boxInput{flex:1;min-width:0;background:transparent;border:0;border-bottom:1px solid rgba(255,255,255,.14);color:#f3ead9;font-size:16px;font-weight:300;letter-spacing:.04em;padding:9px 2px;outline:none;border-radius:0}'
+'#boxInput::placeholder{color:#57534b}'
+'#boxSend{flex:none;border:0;background:none;color:#d4b475;font-size:15px;letter-spacing:.18em;cursor:pointer;padding:8px 2px}'
+'#boxPanel.kb-open .box-art{width:86px;height:86px;margin:1vh 0}'
+'#boxPanel.kb-open .box-hint,#boxPanel.kb-open .box-page{display:none}'
+'@media (prefers-reduced-motion:reduce){#boxCard{transition-duration:.01s}}';
document.head.appendChild(css);
var panel=document.createElement('section');panel.className='panel-full';panel.id='boxPanel';
panel.innerHTML='<div class="pf-head"><span style="min-width:36px"></span><h3>猫日记</h3><button id="boxClose" aria-label="关闭">×</button></div>'
+'<div id="boxBody"><div id="boxCard"><div class="box-date" id="boxDate"></div><div class="box-art" id="boxArt"></div>'
+'<div class="box-name" id="boxName"></div><div class="box-line" id="boxLine"></div></div>'
+'<div class="box-page" id="boxPage"></div><div class="box-hint">左右滑翻页</div></div>'
+'<div id="boxFoot" class="hide"><div id="boxNotes"></div><div id="boxBar">'
+'<button id="boxPaw" type="button" aria-label="留个爪印"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><ellipse cx="50" cy="68" rx="18" ry="15"/><ellipse cx="25" cy="46" rx="8" ry="11" transform="rotate(-18 25 46)"/><ellipse cx="42" cy="33" rx="8" ry="12" transform="rotate(-6 42 33)"/><ellipse cx="59" cy="33" rx="8" ry="12" transform="rotate(6 59 33)"/><ellipse cx="76" cy="46" rx="8" ry="11" transform="rotate(18 76 46)"/></svg><span id="boxPawN"></span></button>'
+'<input id="boxInput" maxlength="100" placeholder="在边上写一句" autocomplete="off">'
+'<button id="boxSend" type="button">留下</button></div></div>';
document.body.appendChild(panel);

var offset=0; /* 0=今天，往前翻到29天前 */
var curDate=''; /* 当前页日期 YYYY-MM-DD（北京时间），留言/爪印按此页 */
function render(){
 var b=bjDay(offset),i=itemIdx(b.day);
 $('boxDate').textContent=fmtDate(b.date)+(offset===0?' · 今天叼回的':'');
 $('boxArt').innerHTML=ITEMS[i].art;
 $('boxName').textContent=ITEMS[i].name;
 $('boxLine').textContent=lineOf(i);
 $('boxPage').textContent=(offset+1)+' / 30';
 curDate=b.date.toISOString().slice(0,10);
 loadInteract();
}
function flip(dir){ /* dir 1=往前一天（左滑），-1=往后一天（右滑） */
 var n=offset+dir;if(n<0||n>29)return;
 var card=$('boxCard');card.className=dir>0?'out-l':'out-r';card.id='boxCard';
 setTimeout(function(){offset=n;noteDirty=false;var bi=$('boxInput');if(bi){bi.value='';if(document.activeElement===bi)bi.blur()}render();card.className='';card.id='boxCard'},240);
}
function openBox(){offset=0;render();panel.classList.add('open');
 try{if(typeof syncBodyLock==='function')syncBodyLock()}catch(e){}}
function closeBox(){var bi=$('boxInput');if(bi&&document.activeElement===bi)bi.blur();
 panel.classList.remove('open','dragging','kb-open');panel.style.setProperty('--kb','0px');
 panel.style.transform='';panel.style.opacity='';panel.style.height='';panel.style.top='';
 try{if(typeof syncBodyLock==='function')syncBodyLock()}catch(e){}}
entry.onclick=openBox;
$('boxClose').onclick=closeBox;
/* 手势：左边缘右滑=返回（拖面板），页面内左滑=前一天、右滑=后一天，点左右半边翻页 */
var sx=null,sy=null,edge=false,moved=false,footTouch=false;
panel.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY;edge=sx<28;moved=false;footTouch=!!(e.target.closest&&e.target.closest('#boxFoot'))},{passive:true});
panel.addEventListener('touchmove',function(e){
 if(sx===null)return;var dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
 if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.4)moved=true;
 if(edge&&dx>0&&Math.abs(dx)>Math.abs(dy)*1.4){panel.classList.add('dragging');
  panel.style.transform='translate3d('+(dx*.45)+'px,0,0)';panel.style.opacity=Math.max(.15,1-dx/260)}
},{passive:true});
panel.addEventListener('touchend',function(e){
 if(sx===null)return;var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
 panel.classList.remove('dragging');panel.style.transform='';panel.style.opacity='';
 if(Math.abs(dx)>56&&Math.abs(dx)>Math.abs(dy)*1.4){
  if(footTouch&&!edge){/* 页脚留言/爪印区滑动不翻页 */}
  else if(edge&&dx>72)closeBox();
  else if(dx<0)flip(1);
  else if(!edge)flip(-1);
 }
 sx=null;sy=null;
},{passive:true});
$('boxBody').addEventListener('click',function(e){
 if(moved){moved=false;return}
 flip(e.clientX<window.innerWidth/2?-1:1);
});


/* 页边留言（私下：本人/hark/管理员可见，管理员可删）+ 爪印（每人每页一个，总数不露人）。
   表 diary_notes / diary_paws 未建（SQL 未跑）时整区隐藏，日记照常翻页，不拦死。 */
var pawOn=false,pawN=0,myNote=null,noteDirty=false,loadTok=0;
function meId(){try{return (typeof user!=='undefined'&&user)?user.id:null}catch(e){return null}}
function adm(){try{return !!(typeof isAdmin!=='undefined'&&isAdmin)}catch(e){return false}}
function drawPaw(){$('boxPaw').classList.toggle('on',pawOn);
 $('boxPawN').textContent=pawN>0?String(pawN):''}
function drawNotes(notes){
 var box=$('boxNotes');box.innerHTML='';
 notes.forEach(function(n){
  var row=document.createElement('div');row.className='box-note';
  var tx=document.createElement('span');tx.textContent=n.content;row.appendChild(tx);
  if(adm()&&n.user_id!==meId()){var em=document.createElement('em');em.textContent='访客';row.appendChild(em)}
  if(n.user_id===meId()||adm()){
   var del=document.createElement('button');del.type='button';del.textContent='删';
   del.onclick=function(){delNote(n)};row.appendChild(del);
  }
  box.appendChild(row);
 });
}
function loadInteract(){
 var foot=$('boxFoot'),me=meId(),date=curDate,tok=++loadTok;
 if(!me||typeof sb==='undefined'){foot.classList.add('hide');return}
 Promise.all([
  sb.from('diary_notes').select('id,user_id,content,created_at').eq('page_date',date).order('created_at'),
  sb.from('diary_paws').select('page_date').eq('page_date',date).eq('user_id',me),
  sb.rpc('diary_paw_count',{p_date:date})
 ]).then(function(rs){
  if(tok!==loadTok||date!==curDate)return; /* 已翻页，丢弃旧结果 */
  if(rs[0].error||rs[1].error||rs[2].error){foot.classList.add('hide');return} /* SQL 未跑 */
  foot.classList.remove('hide');
  var notes=rs[0].data||[];
  myNote=null;notes.forEach(function(n){if(n.user_id===me)myNote=n});
  drawNotes(notes);
  pawOn=!!(rs[1].data&&rs[1].data.length);pawN=+rs[2].data||0;drawPaw();
  var inp=$('boxInput');
  if(document.activeElement!==inp&&!noteDirty)inp.value=myNote?myNote.content:'';
  $('boxSend').textContent=myNote?'改好':'留下';
 }).catch(function(){if(tok===loadTok)foot.classList.add('hide')});
}
function delNote(n){
 sb.from('diary_notes').delete().eq('id',n.id).then(function(r){
  if(r.error){if(window.toast)toast('没删掉，稍后再试');return}
  if(myNote&&myNote.id===n.id){myNote=null;$('boxInput').value='';noteDirty=false}
  loadInteract();
 });
}
$('boxSend').onclick=function(){
 var me=meId(),inp=$('boxInput'),val=inp.value.trim();
 if(!me)return;
 if(!val){if(window.toast)toast('写一句再留下');return}
 if(val.length>100)val=val.slice(0,100);
 var btn=$('boxSend');btn.disabled=true;
 sb.from('diary_notes').upsert(
  [{user_id:me,page_date:curDate,content:val,updated_at:new Date().toISOString()}],
  {onConflict:'user_id,page_date'}
 ).then(function(r){
  btn.disabled=false;
  if(r.error){if(window.toast)toast('没留上，稍后再试');return}
  noteDirty=false;inp.blur();
  if(window.toast)toast('留下了，他会看见');
  loadInteract();
 });
};
$('boxPaw').onclick=function(){
 var me=meId();if(!me)return;
 var want=!pawOn;pawOn=want;pawN=Math.max(0,pawN+(want?1:-1));drawPaw();
 var q=want?sb.from('diary_paws').insert([{user_id:me,page_date:curDate}])
           :sb.from('diary_paws').delete().eq('page_date',curDate).eq('user_id',me);
 q.then(function(r){
  if(r.error&&want&&r.error.code!=='23505'){pawOn=false;pawN=Math.max(0,pawN-1);drawPaw();
   if(window.toast)toast('爪印没按上，稍后再试')}
  else if(r.error&&!want){pawOn=true;pawN++;drawPaw()}
 });
};
/* 键盘定版：__kbAttach + kb-open + 关闭失焦；回车留下 */
(function(){var inp=$('boxInput');
 if(window.__kbAttach)window.__kbAttach(inp,panel,$('boxFoot'));
 inp.addEventListener('input',function(){noteDirty=true});
 inp.addEventListener('focus',function(){panel.classList.add('kb-open')});
 inp.addEventListener('blur',function(){panel.classList.remove('kb-open');
  panel.style.setProperty('--kb','0px')});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();$('boxSend').click()}});
})();

/* 日记句设置：settings box_lines，读不到用默认；解锁后重试 */
var cfgLoaded=false,cfgTry=0;
function loadCfg(){if(cfgLoaded||Date.now()-cfgTry<5000)return;cfgTry=Date.now();
 try{sb.from('settings').select('key,value').eq('key','box_lines').then(function(r){
  if(r.error)return;cfgLoaded=true;
  if(r.data&&r.data.length&&r.data[0].value){
   lines=r.data[0].value.split('\n').map(function(x){return x.trim()});
   if(panel.classList.contains('open'))render();
  }
  fillAdmin();
 })}catch(e){}}
setInterval(loadCfg,600);loadCfg();

/* 管理员编辑：注入「小猫」设置页（pet.js 建的 admPetSec），自带保存，不改 pet.js */
var admTa=null,admMsg=null;
function fillAdmin(){if(!admTa)return;
 admTa.value=ITEMS.map(function(it,i){return lineOf(i)}).join('\n');}
(function buildAdmin(){
 var sec=$('admPetSec');if(!sec||$('boxLines'))return;
 var lab='color:#a99f8d;font-size:13px;margin:18px 0 8px';
 var ta='width:100%;box-sizing:border-box;background:transparent;border:1px solid rgba(255,255,255,.12);border-radius:10px;color:#f3ead9;padding:10px;font-size:16px;line-height:1.7;outline:none;resize:vertical';
 var wrap=document.createElement('div');
 wrap.innerHTML='<div style="'+lab+'">猫日记（30句，一行一句对应30样，顺序：'+ITEMS.map(function(x){return x.name}).join('、')+'）</div>'
  +'<textarea id="boxLines" rows="10" style="'+ta+'"></textarea>'
  +'<div id="boxMsg" style="font-size:12px;color:#a99f8d;margin-top:12px;min-height:16px"></div>'
  +'<button id="boxSave" type="button" style="margin-top:4px;background:none;border:1px solid rgba(201,177,131,.4);color:#d4b475;border-radius:999px;padding:8px 22px;font-size:14px">保存猫日记</button>';
 sec.appendChild(wrap);
 admTa=wrap.querySelector('#boxLines');admMsg=wrap.querySelector('#boxMsg');
 var saveBtn=wrap.querySelector('#boxSave');
 saveBtn.onclick=async function(){
  if(typeof isAdmin==='undefined'||!isAdmin){admMsg.textContent='只有管理员能保存';return}
  var val=admTa.value.split('\n').map(function(x){return x.trim()}).join('\n');
  saveBtn.disabled=true;admMsg.textContent='保存中…';
  try{var r=await sb.from('settings').upsert([{key:'box_lines',value:val}]);
   if(r.error)throw r.error;
   lines=val.split('\n');fillAdmin();
   admMsg.textContent='已保存，全站生效';if(window.toast)toast('已保存');
  }catch(e){admMsg.textContent='保存失败，稍后再试'}
  saveBtn.disabled=false;
 };
 fillAdmin();
})();
})();
