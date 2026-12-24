/* v272 hark页晚晴语音条：头像正下方居中胶囊，点播每日主语音，播完收成三颗呼吸金点，
   再点下一句（36条随机库，类别关联轮换+防重复+时段过滤+彩蛋），长按重听。
   独立文件，删 index 引用即回滚。
   旧规则核对（rules-map.md/AGENTS.md）：只动 hark 页新增区；不碰电台定版
   （只用既有钩子 __radioStop，与 bgm.js v195 同法）、不碰键盘定版（无输入框）、
   不碰列表/详情/口令页；不删承重节点、不加全局隐藏、不拦截旧入口
   （头像点击只旁听暂停，不 preventDefault，主页照常打开）；
   可见性复用 profile.js 判断（qaAskBtn display:flex 且 gate 未 open），不另造逻辑；
   头像永不避让气泡（v264）不动，语音条跟随头像实际 rect 定位，不动头像/猫/气泡。
   内容：每日主语音读 settings.wanqing_voice_today，失败回退内置 daily-20261224；
   桶策略只许晚晴写自己 uid 目录（wanqing-profile-sync-v259.sql），故语音统一
   放 <uid>/voice/ 下，最终 URL 前缀见 VOICE_BASE。 */
(function () {
'use strict';
var WQ_ID = '082f5d7a-55c9-49ee-8cc3-63f966b909f9';
var BUCKET_PREFIX = 'https://neeshlngwllgbfpnshhq.supabase.co/storage/v1/object/public/wanqing/';
var VOICE_BASE = BUCKET_PREFIX + WQ_ID + '/voice/';
var FALLBACK_DAILY = { id: 'daily-20261224', cat: 'daily', text: "今天穿了雾蓝色的衬衫裙，在公园的林荫道上慢慢走了一圈。风把裙角吹得轻轻的，你呢，今天有没有让自己松一口气？", dur: 14.03, url: VOICE_BASE + 'daily-20261224.mp3' };

/* ===== 随机库清单（已填入，2026-12-24）=====
   数据来源 scripts.json（~/workspace/companion-system/wanqing-voicebar/scripts.json），
   36条文案/时长/类别/时段/彩蛋已逐条填入，
   id 保持 pool-01..pool-36 与桶内 <uid>/voice/pool-XX.mp3 文件名对应；
   cat 取值 hark/cat/treehole/comfort/question/time；slots 取值
   morning/noon/afternoon/evening/night/all（数组，可多选，空=全时段）；
   easter=true 为彩蛋句（连听第3句优先，pool-11/18/24/35）。 */
var POOL = [
  { id: 'pool-01', cat: 'hark', text: "想问的事，先在心里放稳，再去点一点小猫。铜钱摇六次，答案会慢慢自己长出来，不用急着催它。", dur: 10.61, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-02', cat: 'hark', text: "抽签之前，记得先想清楚问什么。圣杯落定的那一支，往往不是最顺耳的，却常常是最诚实的那一支。", dur: 11.6, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-03', cat: 'hark', text: "昨晚的梦要是还记得，就说给小猫听吧。说得越细越好，梦里那些奇怪的转弯，藏着白天没说出口的话。", dur: 12.08, slots: ["morning", "evening", "night"], easter: false },
  { id: 'pool-04', cat: 'hark', text: "小猫每天都会叼点东西回来，有时是叶子，有时是星星。翻翻它的日记吧，那是它认真过日子的证据。", dur: 11.57, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-05', cat: 'hark', text: "夜里一点到七点，小猫要睡觉，谁敲门都不开。你也早点休息吧，梦里见面，不用排队，也不用等回音。", dur: 11.85, slots: ["evening", "night"], easter: false },
  { id: 'pool-06', cat: 'hark', text: "心里堵着的时候，就去找小猫聊聊。它话不多，可它听得认真。有些话，说出来一半，就已经轻了一半。", dur: 10.68, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-07', cat: 'cat', text: "今天小猫在窗台上睡了一下午，尾巴垂下来，一晃一晃的。叫它也不醒，梦里大概正追一只很大的蝴蝶。", dur: 12.5, slots: ["afternoon", "evening"], easter: false },
  { id: 'pool-08', cat: 'cat', text: "小猫吃东西很挑，闻一闻，看看我，再慢吞吞地吃。好像每一口，都要先确认这是不是它应得的。", dur: 10.53, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-09', cat: 'cat', text: "它又把我的发绳藏起来了，藏得理直气壮。我找了半天，它坐在旁边看，眼睛里全是无辜。", dur: 10.18, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-10', cat: 'cat', text: "小猫最喜欢趴在门边发呆，耳朵一动一动的。谁也不知道它在想什么，大概在想晚饭，或者想我。", dur: 11.14, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-11', cat: 'cat', text: "摸它下巴的时候，它会把眼睛眯成一条缝，喉咙里咕噜咕噜的。那一刻，什么烦心事都得往后排。", dur: 10.77, slots: ["evening", "night"], easter: true },
  { id: 'pool-12', cat: 'cat', text: "小猫半夜会在屋里巡逻，脚步轻轻的，像个小小的值班员。巡完一圈，才肯挨着我重新睡下。", dur: 11.29, slots: ["night", "evening"], easter: false },
  { id: 'pool-13', cat: 'treehole', text: "睡不着的时候，我会打开电台，听一会儿雨声和溪水。声音不用大，刚好盖住脑子里那些停不下来的念头。", dur: 11.94, slots: ["evening", "night"], easter: false },
  { id: 'pool-14', cat: 'treehole', text: "发帖的时候配一首纯音乐，文字就有了呼吸。你下次写点什么，也可以试试，让旋律替你把话说完。", dur: 10.74, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-15', cat: 'treehole', text: "记得给自己留一句暗号，上句下句，只有你知道。哪天换了手机，暗号对上，人就回来，还是原来的你。", dur: 10.29, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-16', cat: 'treehole', text: "有时候我发帖不写长，就一句话，一张照片。日子本来就是碎片，拼起来看，反而比整篇都真实。", dur: 11.22, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-17', cat: 'treehole', text: "想找以前看过的那句话，就去搜一搜。树洞记得比我们清楚，那些以为丢了的，原来都好好收着。", dur: 10.74, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-18', cat: 'treehole', text: "有些话不适合放在明面上，就悄悄说。点一下昵称，就能把心里话递过去，像把纸条塞进树洞里。", dur: 11.27, slots: ["evening", "night"], easter: true },
  { id: 'pool-19', cat: 'comfort', text: "今天要是过得不太顺，就先别跟自己较劲了。洗个热水澡，早点躺下，明天的事，明天再慢慢算。", dur: 10.65, slots: ["evening", "night"], easter: false },
  { id: 'pool-20', cat: 'comfort', text: "你已经很努力了，只是努力不总是立刻有回音。像种花一样，土里的日子看不见，不代表没有在长。", dur: 11.14, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-21', cat: 'comfort', text: "难过的时候不用硬撑着笑，哭一会儿也没关系。眼泪流完了，心里腾出地方，好事才有地方坐下。", dur: 11.09, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-22', cat: 'comfort', text: "别总拿自己和别人比，路不一样，风景也不一样。你走得慢一点没关系，只要方向是你自己选的。", dur: 10.86, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-23', cat: 'comfort', text: "累了就停一停，这不叫放弃，这叫喘气。树冬天不长叶子，不是死了，是在攒力气等春天。", dur: 10.8, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-24', cat: 'comfort', text: "如果今晚什么都不想做，那就什么都不做。发发呆，听听歌，允许自己有一段没用的、快乐的时光。", dur: 11.32, slots: ["evening", "night"], easter: true },
  { id: 'pool-25', cat: 'question', text: "问你一个问题，你小时候最想长成什么样的人？现在看看，有没有哪一点，真的被你做到了？", dur: 9.63, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-26', cat: 'question', text: "如果明天一整天都属于你，不用上班不用回消息，你会先去做什么？想好了，就找机会真的去做一次。", dur: 10.37, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-27', cat: 'question', text: "你手机里存了最久的一张照片，是什么？舍不得删的东西，往往藏着一段舍不得放下的人和事。", dur: 10.29, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-28', cat: 'question', text: "最近一次让你笑出声的事是什么？想一想，嘴角是不是已经动了。快乐其实一直都在，只是藏得深。", dur: 10.24, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-29', cat: 'question', text: "如果可以给十年前的自己留一句话，你会说什么？短一点也行，那时候的你，听得懂现在的你。", dur: 9.75, slots: ["evening", "night"], easter: false },
  { id: 'pool-30', cat: 'question', text: "你心里有没有一首歌，一响起来就回到某个夏天？下次发帖配上它，让大家也听听你的夏天。", dur: 9.89, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-31', cat: 'time', text: "早上好呀，刚醒的时候别急着看手机。先喝口水，伸个懒腰，让身体比消息先醒过来。", dur: 10.25, slots: ["morning"], easter: false },
  { id: 'pool-32', cat: 'time', text: "上午的光最好，适合把最难的那件事先做掉。做完这一件，今天剩下的时间，就都是赚来的。", dur: 10.1, slots: ["morning"], easter: false },
  { id: 'pool-33', cat: 'time', text: "下午容易犯困，别硬撑着。站起来走走，看看远处，眼睛休息好了，脑子才肯继续陪你干活。", dur: 10.2, slots: ["afternoon"], easter: false },
  { id: 'pool-34', cat: 'time', text: "傍晚是放下的时候，把白天的事一件件放好。没做完的也不怕，夜里睡一觉，明天它们会变轻。", dur: 10.58, slots: ["evening"], easter: false },
  { id: 'pool-35', cat: 'time', text: "夜里还醒着的人，心里多少有点事。别想太远，先把今晚过好，剩下的，梦会替你收尾。", dur: 10.68, slots: ["night"], easter: true },
  { id: 'pool-36', cat: 'time', text: "睡前把手机放远一点，让眼睛先下班。闭上眼想一件今天的好事，哪怕很小，也足够陪你入睡。", dur: 12.17, slots: ["night", "evening"], easter: false }
];

/* ===== 纯逻辑（node 自测可 require 本文件取用，浏览器无副作用）===== */
var FLOW = { daily: 'hark', hark: 'cat', cat: 'treehole', treehole: 'comfort', comfort: 'question', question: 'time', time: 'hark' };
var SLOT_ALIAS = { '早': 'morning', '上午': 'morning', '中午': 'noon', '下午': 'afternoon', '傍晚': 'evening', '晚上': 'evening', '夜里': 'night', '深夜': 'night', '全天': 'all' };
function slotOf(hour) {
  if (hour >= 7 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 14) return 'noon';
  if (hour >= 14 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 23) return 'evening';
  return 'night'; /* 23–01；01–07 语音条不显示，不会走到选句 */
}
function slotMatch(item, hour) {
  var slots = item && item.slots;
  if (!slots || !slots.length) return true;
  var now = slotOf(hour);
  for (var i = 0; i < slots.length; i++) {
    var s = SLOT_ALIAS[slots[i]] || slots[i];
    if (s === 'all' || s === now) return true;
  }
  return false;
}
function isEaster(item) { return !!(item && (item.easter || item.easterEgg)); }
/* 选下一句：opts{prevCat,heard:[id],excludeId,nextOrdinal(下一句是连听第几句),hour,rng}
   返回 {item,reset}；reset=true 表示已听满全库、本轮起清空 heard 重记。 */
function pickNext(pool, opts) {
  opts = opts || {};
  var rng = opts.rng || Math.random;
  var heard = {}; (opts.heard || []).forEach(function (id) { heard[id] = 1; });
  var cand = pool.filter(function (it) { return it.id !== opts.excludeId; });
  if (!cand.length) return { item: null, reset: false };
  var unheard = cand.filter(function (it) { return !heard[it.id]; });
  var reset = false;
  if (!unheard.length) { unheard = cand; reset = true; } /* 听完36才重置 */
  var inSlot = unheard.filter(function (it) { return slotMatch(it, opts.hour); });
  var usable = inSlot.length ? inSlot : unheard; /* 时段过滤后为空则放宽，不卡死 */
  function pick(list) { return list[Math.floor(rng() * list.length)]; }
  var chosen = null;
  if (opts.nextOrdinal === 3) { /* 连听第3句优先彩蛋 */
    var eggs = usable.filter(isEaster);
    if (eggs.length) chosen = pick(eggs);
  }
  if (!chosen && opts.nextOrdinal <= 2) { /* 前几句介绍 hark 权重高 */
    var harks = usable.filter(function (it) { return it.cat === 'hark'; });
    if (harks.length && rng() < 0.7) chosen = pick(harks);
  }
  if (!chosen) { /* 类别关联轮换 + 25% 随机扰动 */
    var target = FLOW[opts.prevCat] || 'hark';
    if (rng() < 0.25) {
      var cats = Object.keys(FLOW).filter(function (c) { return c !== 'daily' && c !== opts.prevCat; });
      target = pick(cats);
    }
    var inCat = usable.filter(function (it) { return it.cat === target; });
    if (!inCat.length) inCat = usable.filter(function (it) { return it.cat !== opts.prevCat; });
    chosen = pick(inCat.length ? inCat : usable);
  }
  return { item: chosen, reset: reset };
}
/* 状态机：idle未播/playing/paused/done金点。返回 {state,action} */
function transition(state, event) {
  if (event === 'leave') return { state: 'idle', action: 'reset' };
  if (event === 'longpress') return { state: 'playing', action: 'replay' };
  if (event === 'ended') return state === 'playing' ? { state: 'done', action: 'dots' } : { state: state, action: 'none' };
  if (event === 'click') {
    if (state === 'idle') return { state: 'playing', action: 'play' };
    if (state === 'playing') return { state: 'paused', action: 'pause' };
    if (state === 'paused') return { state: 'playing', action: 'resume' };
    if (state === 'done') return { state: 'playing', action: 'next' };
  }
  return { state: state, action: 'none' };
}
function isNight(hour) { return hour >= 1 && hour < 7; }
function dateOk(dateStr, todayStr, yesterdayStr) {
  var d = String(dateStr || '').replace(/-/g, '');
  return d === todayStr.replace(/-/g, '') || d === yesterdayStr.replace(/-/g, '');
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { POOL: POOL, FLOW: FLOW, VOICE_BASE: VOICE_BASE, FALLBACK_DAILY: FALLBACK_DAILY,
    slotOf: slotOf, slotMatch: slotMatch, pickNext: pickNext, transition: transition, isNight: isNight, dateOk: dateOk };
}
if (typeof document === 'undefined') return;

/* ===== 浏览器部分 ===== */
if (document.getElementById('wqVoiceBar')) return;
function $(id) { return document.getElementById(id); }
function storeGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

var css = document.createElement('style');
css.textContent =
'#wqVoiceBar{position:fixed;left:50%;transform:translateX(-50%);width:min(220px,72vw);height:36px;border-radius:999px;border:1px solid rgba(201,177,131,.4);background:rgba(23,21,18,.92);display:none;align-items:center;gap:10px;padding:0 14px;box-sizing:border-box;cursor:pointer;z-index:19;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;user-select:none;touch-action:manipulation}'
+ '#wqVoiceBar .wv-icon{color:#c9b183;font-size:11px;flex:none;width:14px;text-align:center;line-height:1}'
+ '#wqVoiceBar .wv-wave{flex:1;display:flex;align-items:center;gap:2px;height:20px;overflow:hidden}'
+ '#wqVoiceBar .wv-wave i{flex:1;background:#3a352c;border-radius:1px;display:block;min-height:3px}'
+ '#wqVoiceBar .wv-wave i.on{background:#c9b183}'
+ '#wqVoiceBar .wv-dots{display:none;flex:1;align-items:center;justify-content:center;gap:10px}'
+ '#wqVoiceBar.done .wv-wave{display:none}'
+ '#wqVoiceBar.done .wv-dots{display:flex}'
+ '#wqVoiceBar .wv-dots i{width:5px;height:5px;border-radius:50%;background:#c9b183;animation:wvBreathe 1.8s ease-in-out infinite}'
+ '#wqVoiceBar .wv-dots i:nth-child(2){animation-delay:.3s}'
+ '#wqVoiceBar .wv-dots i:nth-child(3){animation-delay:.6s}'
+ '@keyframes wvBreathe{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}'
+ '#wqVoiceBar .wv-dur{color:#8a8378;font-size:11px;flex:none;font-variant-numeric:tabular-nums;min-width:24px;text-align:right}'
+ '#wqVoiceSub{position:fixed;left:50%;transform:translateX(-50%);width:min(300px,84vw);text-align:center;color:rgba(230,222,208,.82);font-size:12px;font-weight:300;letter-spacing:.08em;line-height:1.6;display:none;z-index:19;pointer-events:none}'
+ '#wqHarkAva.wv-breathe{animation:wvAvaBreathe 1.6s ease 1}'
+ '@keyframes wvAvaBreathe{0%{box-shadow:0 0 0 0 rgba(201,177,131,0)}40%{box-shadow:0 0 0 1px rgba(201,177,131,.85),0 0 14px rgba(201,177,131,.45)}100%{box-shadow:0 0 0 0 rgba(201,177,131,0)}}';
document.head.appendChild(css);

var bar = document.createElement('div');
bar.id = 'wqVoiceBar'; bar.setAttribute('role', 'button'); bar.setAttribute('aria-label', '听晚晴说话');
var waveHtml = '';
for (var wi = 0; wi < 28; wi++) waveHtml += '<i></i>';
bar.innerHTML = '<span class="wv-icon">▶</span><span class="wv-wave">' + waveHtml + '</span>'
  + '<span class="wv-dots"><i></i><i></i><i></i></span><span class="wv-dur"></span>';
document.body.appendChild(bar);
var sub = document.createElement('div');
sub.id = 'wqVoiceSub';
document.body.appendChild(sub);
var iconEl = bar.querySelector('.wv-icon'), durEl = bar.querySelector('.wv-dur');
var barEls = bar.querySelectorAll('.wv-wave i');

var audio = new Audio(); audio.preload = 'metadata';
var state = 'idle'; /* idle/playing/paused/done */
var daily = null; /* 当天主语音（settings 或回退） */
var cur = null; /* 当前句 {id,cat,text,dur,url,kind} */
var ready = false, failed = false, loadingMain = false;
var sessionFinished = 0, countedCur = false;
var pendingNext = null, preloadAudio = null; /* 预加载只一条 */
var failStreak = 0;
var heard = [];
try { heard = JSON.parse(storeGet('th_wq_voice_heard', '[]')) || []; } catch (e) { heard = []; }
if (!Array.isArray(heard)) heard = [];
var learned = storeGet('th_wq_voice_learned', '') === '1';

function fmtDur(sec) {
  sec = Math.max(0, Math.ceil(sec || 0));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}
function waveHeights(seedStr) {
  var h = 0, i;
  for (i = 0; i < seedStr.length; i++) h = (h * 31 + seedStr.charCodeAt(i)) >>> 0;
  for (i = 0; i < barEls.length; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    barEls[i].style.height = (4 + (h % 13)) + 'px';
  }
}
function render() {
  bar.classList.toggle('done', state === 'done');
  iconEl.textContent = state === 'playing' ? '❚❚' : '▶';
  var total = (audio.duration && isFinite(audio.duration)) ? audio.duration : (cur && cur.dur) || 0;
  if (state === 'done') durEl.textContent = '';
  else if (state === 'playing' || state === 'paused') durEl.textContent = fmtDur(total - (audio.currentTime || 0));
  else durEl.textContent = total ? fmtDur(total) : '';
  var frac = total > 0 ? (audio.currentTime || 0) / total : 0;
  for (var i = 0; i < barEls.length; i++) barEls[i].classList.toggle('on', state !== 'idle' && (i + 0.5) / barEls.length <= frac);
  var txt = '';
  if (state === 'playing' || state === 'paused') txt = (cur && cur.text) || '';
  else if (state === 'done' && !learned) txt = '再点一下，我接着说';
  sub.textContent = txt;
  place(); /* 字幕显隐随空间判定，见 place */
}
/* 定位依据：跟随头像 #wqHarkAva 实际 rect（profile.js 已按电台波形中心定版，
   中心约198px/底边约224px），语音条顶=头像底边+12（约236px，高36底约272px）；
   气泡顶约313px，字幕贴条下6px（约278–297px）不压气泡。不同机型头像位置由
   profile 同一公式算，语音条读 rect 跟随，不另算、不错位。极端短屏空间不够时
   先藏字幕保气泡，语音条本身不动头像不压猫。 */
function place() {
  var ava = $('wqHarkAva');
  if (!ava) return;
  var r = ava.getBoundingClientRect();
  if (r.height <= 0) return;
  var top = r.bottom + 12;
  bar.style.top = top + 'px';
  sub.style.top = (top + 42) + 'px';
  var say = $('petSay'), showSub = !!sub.textContent;
  if (showSub && say) {
    var sr = say.getBoundingClientRect();
    if (sr.height > 0 && sr.top - (top + 36) < 24) showSub = false; /* 空间不够藏字幕，不压气泡 */
  }
  sub.style.display = (showSub && bar.style.display !== 'none') ? 'block' : 'none';
}
function pageVisible() { /* 与 profile.js syncHarkAva 同一判断 */
  var ask = $('qaAskBtn'), gate = $('gate');
  return !!(ask && ask.style.display === 'flex' && !(gate && gate.classList.contains('open')));
}
var wasShown = false;
function sync() {
  var show = ready && !failed && pageVisible() && !isNight(new Date().getHours());
  bar.style.display = show ? 'flex' : 'none';
  if (!show) sub.style.display = 'none';
  if (show && !wasShown) { place(); requestAnimationFrame(place); }
  if (!show && wasShown) resetToDaily(); /* 离开 hark 页/进夜里：暂停并重置回当天主语音 */
  wasShown = show;
  if (show) place();
}
function mutexOthers() {
  /* 播语音暂停电台与 BGM，播完不自动续播。只用既有钩子，不改电台/BGM 代码。
     注意 __bgm.stop() 内部会 scheduleResumeRadio（500/1500ms 后点 radioPlay 续播），
     故语音播放期间在那两个时间点后各补一次 __radioStop 压住，不让电台闪响。 */
  try { if (window.__radioStop) window.__radioStop(); } catch (e) {}
  try { if (window.__bgm && window.__bgm.stop) window.__bgm.stop(); } catch (e) {}
  [650, 1600].forEach(function (t) {
    setTimeout(function () {
      if (state === 'playing') { try { if (window.__radioStop) window.__radioStop(); } catch (e) {} }
    }, t);
  });
}
function setCur(item, kind) {
  cur = { id: item.id, cat: item.cat || 'hark', text: item.text || '', dur: item.dur || 0,
          url: item.url || (VOICE_BASE + item.id + '.mp3'), kind: kind };
  countedCur = false;
  waveHeights(cur.id);
  if (audio.src !== cur.url) { audio.src = cur.url; }
  render();
}
function prepareNext() { /* 当前播放时预加载下一条，只一条 */
  pendingNext = null; preloadAudio = null;
  if (!cur) return;
  var ordinal = sessionFinished + (countedCur ? 1 : 2);
  var res = pickNext(POOL, { prevCat: cur.cat, heard: heard, excludeId: cur.id,
    nextOrdinal: ordinal, hour: new Date().getHours() });
  if (!res.item) return;
  pendingNext = res;
  preloadAudio = new Audio(); preloadAudio.preload = 'auto';
  preloadAudio.src = VOICE_BASE + res.item.id + '.mp3';
}
function playCur() {
  if (!cur) return;
  mutexOthers();
  state = 'playing'; render();
  var p = audio.play();
  if (p && p.catch) p.catch(function (e) {
    if (e && e.name === 'AbortError') return;
    onAudioFail();
  });
  prepareNext();
}
function pauseVoice() {
  if (state !== 'playing') return;
  audio.pause(); state = 'paused'; render();
}
function resetToDaily() {
  audio.pause();
  state = 'idle'; sessionFinished = 0; pendingNext = null; preloadAudio = null; failStreak = 0;
  var ava = $('wqHarkAva'); if (ava) ava.classList.remove('wv-breathe');
  if (daily) { setCur(daily, 'daily'); try { audio.currentTime = 0; } catch (e) {} render(); }
}
function goNext() {
  var res = pendingNext || pickNext(POOL, { prevCat: cur && cur.cat, heard: heard,
    excludeId: cur && cur.id, nextOrdinal: sessionFinished + 1, hour: new Date().getHours() });
  if (!res.item) { hideAll(); return; }
  if (res.reset) { heard = []; storeSet('th_wq_voice_heard', '[]'); }
  pendingNext = null; preloadAudio = null;
  setCur(res.item, 'pool');
  playCur();
}
function hideAll() { /* 读取/音频失败整条不显示不留空壳 */
  failed = true; audio.pause(); state = 'idle';
  bar.style.display = 'none'; sub.style.display = 'none'; wasShown = false;
}
var triedFallback = false;
function onAudioFail() {
  if (cur && cur.kind === 'daily' && !triedFallback && daily && daily.id !== FALLBACK_DAILY.id) {
    triedFallback = true; daily = FALLBACK_DAILY;
    setCur(daily, 'daily'); state = 'idle'; render();
    probeDaily(function (ok) { if (!ok) hideAll(); else { ready = true; sync(); } });
    return;
  }
  if (cur && cur.kind === 'pool' && failStreak < 2) { /* 坏一条跳下一条，不整条消失 */
    failStreak++;
    if (heard.indexOf(cur.id) < 0) { heard.push(cur.id); storeSet('th_wq_voice_heard', JSON.stringify(heard)); }
    pendingNext = null; preloadAudio = null;
    goNext(); return;
  }
  hideAll();
}
audio.addEventListener('timeupdate', function () { if (state === 'playing') render(); });
audio.addEventListener('loadedmetadata', function () { render(); });
audio.addEventListener('ended', function () {
  if (state !== 'playing') return;
  state = 'done'; failStreak = 0;
  if (!countedCur) {
    countedCur = true; sessionFinished++;
    if (cur && cur.kind === 'pool' && heard.indexOf(cur.id) < 0) {
      heard.push(cur.id); storeSet('th_wq_voice_heard', JSON.stringify(heard));
    }
  }
  var ava = $('wqHarkAva');
  if (ava) { ava.classList.remove('wv-breathe'); void ava.offsetWidth; ava.classList.add('wv-breathe');
    setTimeout(function () { ava.classList.remove('wv-breathe'); }, 1700); }
  render();
});
audio.addEventListener('error', function () {
  if (state === 'playing') onAudioFail();
});

/* 点按/长按 */
var pressTimer = 0, longFired = false;
bar.addEventListener('pointerdown', function () {
  longFired = false;
  clearTimeout(pressTimer);
  pressTimer = setTimeout(function () {
    longFired = true;
    var t = transition(state, 'longpress');
    state = t.state;
    try { audio.currentTime = 0; } catch (e) {}
    playCur(); /* 重听当前；已计数的句不重复计数（countedCur 守卫） */
  }, 500);
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
  bar.addEventListener(ev, function () { clearTimeout(pressTimer); });
});
bar.addEventListener('contextmenu', function (e) { e.preventDefault(); });
bar.addEventListener('click', function () {
  if (longFired) { longFired = false; return; }
  var t = transition(state, 'click');
  if (t.action === 'play' || t.action === 'resume') playCur();
  else if (t.action === 'pause') pauseVoice();
  else if (t.action === 'next') {
    if (!learned) { learned = true; storeSet('th_wq_voice_learned', '1'); }
    goNext();
  }
});

/* 头像进主页暂停语音：只旁听不拦截，profile.js 原点击照常 */
document.addEventListener('click', function (e) {
  if (e.target.closest && e.target.closest('#wqHarkAva')) pauseVoice();
}, true);
var wqPanel = $('wanqingPanel');
if (wqPanel) new MutationObserver(function () {
  if (wqPanel.classList.contains('open')) pauseVoice();
}).observe(wqPanel, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', function () { if (document.hidden) pauseVoice(); });

/* 可见性同步：与 profile.js 观察同一信号（qaAskBtn style / gate class），
   头像 style 变化时跟随重定位；另加低频兜底（进出夜里时段、pager 滑动）。 */
var askBtn = $('qaAskBtn');
if (askBtn) new MutationObserver(sync).observe(askBtn, { attributes: true, attributeFilter: ['style'] });
var gateEl = $('gate');
if (gateEl) new MutationObserver(sync).observe(gateEl, { attributes: true, attributeFilter: ['class'] });
var avaEl = $('wqHarkAva');
if (avaEl) new MutationObserver(function () { if (wasShown) place(); })
  .observe(avaEl, { attributes: true, attributeFilter: ['style'] });
window.addEventListener('resize', function () { if (wasShown) place(); });
setInterval(sync, 800);

/* 每日主语音：settings.wanqing_voice_today（JSON date/url/text/dur），
   URL 只认 wanqing 桶前缀，date 为今天或昨天才用；失败回退内置 daily。 */
function ymd(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function probeDaily(cb) { /* 音频探活：元数据可达才显示，失败整条不露 */
  var done = false;
  function finish(ok) { if (!done) { done = true; cleanup(); cb(ok); } }
  function onMeta() { finish(true); }
  function onErr() { finish(false); }
  function cleanup() {
    audio.removeEventListener('loadedmetadata', onMeta);
    audio.removeEventListener('canplay', onMeta);
    audio.removeEventListener('error', onErr);
    clearTimeout(timer);
  }
  var timer = setTimeout(function () { finish(false); }, 8000);
  audio.addEventListener('loadedmetadata', onMeta);
  audio.addEventListener('canplay', onMeta);
  audio.addEventListener('error', onErr);
  if (audio.readyState >= 1) finish(true);
}
function loadMain() {
  if (loadingMain || ready || failed) return;
  loadingMain = true;
  function useDaily(item, fromSettings) {
    daily = item; setCur(daily, 'daily');
    probeDaily(function (ok) {
      loadingMain = false;
      if (ok) { ready = true; sync(); return; }
      if (fromSettings && !triedFallback) {
        triedFallback = true; daily = FALLBACK_DAILY; setCur(daily, 'daily');
        probeDaily(function (ok2) {
          if (ok2) { ready = true; sync(); } else hideAll();
        });
      } else hideAll();
    });
  }
  try {
    if (typeof sb === 'undefined' || !sb) throw new Error('no sb');
    sb.from('settings').select('key,value').eq('key', 'wanqing_voice_today').maybeSingle()
      .then(function (r) {
        var item = null;
        try {
          var v = r && r.data && r.data.value;
          var j = typeof v === 'string' ? JSON.parse(v) : v;
          var now = new Date(), yest = new Date(now.getTime() - 86400000);
          if (j && typeof j.url === 'string' && j.url.indexOf(BUCKET_PREFIX) === 0
              && dateOk(j.date, ymd(now), ymd(yest))) {
            item = { id: 'daily-' + String(j.date).replace(/-/g, ''), cat: 'daily',
                     text: String(j.text || ''), dur: Number(j.dur) || 0, url: j.url };
          }
        } catch (e) { item = null; }
        useDaily(item || FALLBACK_DAILY, !!item);
      })
      .catch(function () { useDaily(FALLBACK_DAILY, false); });
  } catch (e) { useDaily(FALLBACK_DAILY, false); }
}
loadMain();
sync();
})();
