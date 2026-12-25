/* v296 主语音刷新:进hark页/5分钟/回前台重读settings,新主语音(早中晚)自动换;已听标记按主语音id记,新句不被旧标记跳过。电台隔离不变,只用__radioStop钩子。
   v276 hark页晚晴语音条（B表演文案版重录，单次合成语速100）：头像正下方居中胶囊，点播每日主语音，播完收成三颗呼吸金点，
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
var FALLBACK_DAILY = { id: 'daily-20261224', cat: 'daily', text: "今天穿了雾蓝色的衬衫裙，在公园里慢慢走了一圈。风吹过来，裙角轻轻的。你呢，今天有没有让自己松一口气呀？", dur: 15.02, url: VOICE_BASE + 'daily-20261224.mp3?v=276' };

/* ===== 随机库清单（已填入，2026-12-24）=====
   数据来源 scripts.json（~/workspace/companion-system/wanqing-voicebar/scripts.json），
   36条文案/时长/类别/时段/彩蛋已逐条填入，
   id 保持 pool-01..pool-36 与桶内 <uid>/voice/pool-XX.mp3 文件名对应；
   cat 取值 hark/cat/treehole/comfort/question/time；slots 取值
   morning/noon/afternoon/evening/night/all（数组，可多选，空=全时段）；
   easter=true 为彩蛋句（连听第3句优先，pool-11/18/24/35）。 */
var POOL = [
  { id: 'pool-01', cat: 'hark', text: "心里有事想问呀？先别急，慢慢想清楚。再去点一点小猫，铜钱摇六次，答案自己会出来哦。", dur: 11.1, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-02', cat: 'hark', text: "抽签之前呢，先想好要问什么。抽到的那一支呀，不一定好听，但多半是最实在的。", dur: 8.26, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-03', cat: 'hark', text: "昨晚的梦还记得吗？记得就说给小猫听吧。说细一点哦，梦里怪怪的地方，藏着好多话呢。", dur: 9.86, slots: ["morning", "evening", "night"], easter: false },
  { id: 'pool-04', cat: 'hark', text: "小猫每天都叼东西回来，有时是叶子，有时是星星。你去翻翻它的日记吧，可认真了。", dur: 9.06, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-05', cat: 'hark', text: "夜里一点到七点呀，小猫要睡觉，谁来都不开门。你也早点睡吧，梦里见，不用等哦。", dur: 8.06, slots: ["evening", "night"], easter: false },
  { id: 'pool-06', cat: 'hark', text: "心里堵得慌的时候，就去找小猫聊聊吧。它话不多，可听得可认真了。说出来，就轻一半啦。", dur: 10.42, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-07', cat: 'cat', text: "小猫今天在窗台上睡了一下午，尾巴一晃一晃的。叫它也不醒，梦里准在追蝴蝶呢。", dur: 9.42, slots: ["afternoon", "evening"], easter: false },
  { id: 'pool-08', cat: 'cat', text: "小猫吃东西可挑了。先闻一闻，再看看我，然后才慢吞吞地吃。好像在确认，这是它应得的。", dur: 10.34, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-09', cat: 'cat', text: "它又把我的发绳藏起来啦，还一脸理直气壮。我找了半天，它就在旁边看着，装无辜呢。", dur: 8.5, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-10', cat: 'cat', text: "小猫最爱趴在门边发呆，耳朵一动一动的。谁知道它在想啥呢，想晚饭，还是想我呀？", dur: 8.82, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-11', cat: 'cat', text: "摸它下巴的时候呀，它眼睛眯成一条缝，喉咙咕噜咕噜的。那一会儿，烦心事都靠边站啦。", dur: 9.26, slots: ["evening", "night"], easter: true },
  { id: 'pool-12', cat: 'cat', text: "小猫半夜会起来巡逻，脚步轻轻的，像个小值班员。巡完一圈，才挨着我重新睡下哦。", dur: 9.74, slots: ["night", "evening"], easter: false },
  { id: 'pool-13', cat: 'treehole', text: "睡不着的时候呀，我就打开电台，听听雨声和溪水。声音小小的，刚好把念头盖住哦。", dur: 9.06, slots: ["evening", "night"], easter: false },
  { id: 'pool-14', cat: 'treehole', text: "发帖的时候配首纯音乐，感觉一下就不一样了。你下次也试试吧，让旋律帮你把话说完。", dur: 8.58, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-15', cat: 'treehole', text: "记得给自己留一句暗号哦，上句下句，只有你知道。换了手机也不怕，对上了，人就回来啦。", dur: 8.62, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-16', cat: 'treehole', text: "我发帖呀，经常就一句话，一张照片。日子本来就是碎碎的，拼起来看，反而更真实呢。", dur: 8.38, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-17', cat: 'treehole', text: "想找以前看过的话，就搜一搜吧。树洞记得可清楚了，以为丢了的，其实都好好收着呢。", dur: 9.7, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-18', cat: 'treehole', text: "有些话呀，不适合放在明面上，那就悄悄说吧。点一下昵称，把心里话递过去，像塞纸条一样哦。", dur: 9.74, slots: ["evening", "night"], easter: true },
  { id: 'pool-19', cat: 'comfort', text: "今天要是不太顺，就别跟自己较劲啦。洗个热水澡，早点躺下，明天的事，明天再说吧。", dur: 9.1, slots: ["evening", "night"], easter: false },
  { id: 'pool-20', cat: 'comfort', text: "你已经很努力啦，只是回音来得慢一点。像种花一样，土里的日子看不见，不代表没在长哦。", dur: 9.42, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-21', cat: 'comfort', text: "难过的时候不用硬撑着笑，哭一会儿也没关系呀。哭完了，心里腾出地方，好事才进得来。", dur: 9.9, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-22', cat: 'comfort', text: "别老拿自己跟别人比啦，路不一样，风景也不一样。走慢一点没关系，方向是你的就行。", dur: 8.58, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-23', cat: 'comfort', text: "累了就停一停吧，这不叫放弃，这叫喘气。树冬天不长叶子，是在攒力气等春天呢。", dur: 9.42, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-24', cat: 'comfort', text: "今晚什么都不想做？那就什么都不做呀。发发呆，听听歌，就这么快乐地浪费一会儿吧。", dur: 8.5, slots: ["evening", "night"], easter: true },
  { id: 'pool-25', cat: 'question', text: "问你个问题呀，你小时候想长成什么样的人？现在看看，有没有哪一点，你真的做到啦？", dur: 8.98, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-26', cat: 'question', text: "要是明天一整天都归你，不用上班，也不用回消息，你先去干啥？想好了，找机会去做一次吧。", dur: 8.46, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-27', cat: 'question', text: "你手机里存得最久的照片，是哪张呀？舍不得删的，往往都藏着一段舍不得的人和事呢。", dur: 9.74, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-28', cat: 'question', text: "最近一次笑出声，是因为啥呀？想一想，嘴角是不是已经动啦？快乐一直都在，就是藏得深。", dur: 9.66, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-29', cat: 'question', text: "要是能给十年前的自己留句话，你会说啥呢？短一点也行，那时候的你，听得懂现在的你。", dur: 9.22, slots: ["evening", "night"], easter: false },
  { id: 'pool-30', cat: 'question', text: "你心里有没有一首歌，一响起来，就回到某个夏天呀？下次发帖配上它，让大家也听听吧。", dur: 8.74, slots: ["morning", "afternoon", "evening", "night"], easter: false },
  { id: 'pool-31', cat: 'time', text: "早上好呀。刚醒别急着看手机哦，先喝口水，伸个懒腰，让身体比消息先醒过来。", dur: 8.7, slots: ["morning"], easter: false },
  { id: 'pool-32', cat: 'time', text: "上午状态最好啦，把最难的那件事先做掉吧。做完这一件，今天剩下的时间，都是赚的。", dur: 8.42, slots: ["morning"], easter: false },
  { id: 'pool-33', cat: 'time', text: "下午犯困了吧？别硬撑啦，站起来走走，看看远处。眼睛歇好了，脑子才肯陪你干活。", dur: 9.54, slots: ["afternoon"], easter: false },
  { id: 'pool-34', cat: 'time', text: "傍晚啦，把白天的事一件件放下吧。没做完的也不怕，睡一觉，明天它们就变轻啦。", dur: 8.9, slots: ["evening"], easter: false },
  { id: 'pool-35', cat: 'time', text: "夜里还醒着的人，心里多少有点事吧。别想太远啦，先把今晚过好，剩下的交给梦哦。", dur: 9.82, slots: ["night"], easter: true },
  { id: 'pool-36', cat: 'time', text: "睡前把手机放远一点吧，让眼睛先下班。闭上眼，想一件今天的好事，小小的也够啦。", dur: 9.26, slots: ["night", "evening"], easter: false }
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
'#wqVoiceBar{position:fixed;left:50%;transform:translateX(-50%);width:min(220px,72vw);height:36px;border:none;background:transparent;display:none;align-items:center;gap:10px;padding:0 14px;box-sizing:border-box;cursor:pointer;z-index:19;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;user-select:none;touch-action:manipulation}'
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
/* v279 当天主语音听完不再播：本机记听完日期，同日再进页跳过 daily 直接随机库；
   次日日期不符自动恢复先播新 daily；没听完切走不记。键与 heard/learned 不冲突。 */
function dailyDoneToday() { return !!(daily && storeGet('th_wq_voice_daily_done', '') === daily.id + '|' + daily.url); } /* v296 按句记:早中晚新主语音id/url变即未听;旧版只记日期的值不匹配,升级后当天重听一次 */
function pickPoolIdle() { /* 跳过 daily 时选随机库一句待播（不自动播，点按才播） */
  var res = pickNext(POOL, { prevCat: 'daily', heard: heard, excludeId: null,
    nextOrdinal: 1, hour: new Date().getHours() });
  if (res.reset) { heard = []; storeSet('th_wq_voice_heard', '[]'); }
  return res.item;
}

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
  if (show && !wasShown) { place(); requestAnimationFrame(place); refreshDaily(); } /* v296 进页重读主语音 */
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
          url: item.url || (VOICE_BASE + item.id + '.mp3?v=276'), kind: kind };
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
  preloadAudio.src = VOICE_BASE + res.item.id + '.mp3?v=276';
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
  if (daily && dailyDoneToday()) { /* v279 当天已听完：重置到随机库下一句，不回 daily */
    var it = pickPoolIdle();
    if (it) { setCur(it, 'pool'); try { audio.currentTime = 0; } catch (e) {} render(); return; }
  }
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
    if (cur && cur.kind === 'daily') storeSet('th_wq_voice_daily_done', cur.id + '|' + cur.url); /* v279听完才记 v296按句记 */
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
    daily = item;
    var skipItem = dailyDoneToday() ? pickPoolIdle() : null; /* v279 当天已听完，首句直接随机库 */
    if (skipItem) setCur(skipItem, 'pool'); else setCur(daily, 'daily');
    probeDaily(function (ok) {
      loadingMain = false;
      if (ok) { ready = true; sync(); return; }
      if (skipItem) { /* 随机句探活失败：换一句随机，不回 daily */
        var it2 = pickPoolIdle();
        if (it2 && it2.id !== skipItem.id) { setCur(it2, 'pool');
          probeDaily(function (ok2) { if (ok2) { ready = true; sync(); } else hideAll(); });
        } else hideAll();
        return;
      }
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
/* v296 主语音刷新:loadMain只跑一次,页面开着跨过07:01/12:38/18:38同步点会一直播旧句(2026-12-25访客仍听昨天根源)。
   进hark页、每5分钟、回前台重读settings;播放中不打断,句变了且未听过该句才换。 */
var refreshing=false;
function refreshDaily(){
  if(refreshing||loadingMain||state==='playing')return;
  if(typeof sb==='undefined'||!sb)return;
  refreshing=true;
  sb.from('settings').select('key,value').eq('key','wanqing_voice_today').maybeSingle()
    .then(function(r){
      refreshing=false;
      var item=null;
      try{
        var v=r&&r.data&&r.data.value, j=typeof v==='string'?JSON.parse(v):v;
        var now=new Date(), yest=new Date(now.getTime()-86400000);
        if(j&&typeof j.url==='string'&&j.url.indexOf(BUCKET_PREFIX)===0&&dateOk(j.date,ymd(now),ymd(yest))){
          item={id:'daily-'+String(j.date).replace(/-/g,'')+(j.slot?'-'+j.slot:''),cat:'daily',text:String(j.text||''),dur:Number(j.dur)||0,url:j.url};
        }
      }catch(e){}
      if(!item)return;
      if(daily&&daily.id===item.id&&daily.url===item.url&&daily.text===item.text){ if(failed){failed=false;ready=true;sync();} return; }
      daily=item; failed=false; ready=true;
      if(state!=='playing'){ state='idle'; sessionFinished=0;
        var skip=dailyDoneToday()?pickPoolIdle():null;
        if(skip)setCur(skip,'pool'); else setCur(daily,'daily');
        try{audio.currentTime=0;}catch(e){}
      }
      sync();
    }).catch(function(){refreshing=false;});
}
setInterval(refreshDaily,300000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)refreshDaily();});

loadMain();
sync();
})();
