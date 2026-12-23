/* 树洞帖子 BGM v204
   v204 选歌点按改两段（哥哥经 hark 对接要求）：点一下选中+试听
   （面板不关，可换歌继续试听）；再点同一首=确认使用，关选歌面板
   回发布区、停试听、选择保留（♪ 图标亮金）。覆盖旧「再点同首取消
   选择」；取消改走「不配音乐」行（原有，点它清选择并关面板）。
   previewId 记本次打开面板后正在试听的歌：已选歌重开面板时第一下
   重新试听、第二下才确认，快连点（试听还没响）同样成立。只动
   bgm.js 发布面板选歌区；三界面互斥/电台互斥/键盘/层级/关面板清
   选择全不变，index 只改版本号+bgm.js?v204，sw 同步 treehole-v204。
   v203 管理员清单加「对接」页（哥哥定名，不叫暗号）：改对接暗号，
   只存哈希经 relay_admin_set_code RPC，保存即生效；分区7管理员区，
   仿配乐管理注入，键盘/关闭失焦同套，不碰电台/发布/详情。（独立文件，不进单文件 index.html）
   v202 配乐管理添加与检测分开（哥哥要求）：直链「添加并检测」拆为
   「添加」（只保存入库，不试播、不标红）+ 歌单「检测全部」（逐首
   静音试播，播不了标红、能播清红，进度显示，可点「停止检测」取消，
   关页自动停；检测中禁添加/上传/试听/删除防状态打架）。只动 bgm.js
   配乐管理区（rules-map 分区7 管理员区），标红仍存本机 th_bgm_bad，
   probeUrl/键盘/层级/电台互斥全不变。
   v201 录音圆钮真正居中+消除闪现。根源（真机反馈：圆钮仍在下面、
   发布区闪一下）：v200 浮层 bottom:66px 贴 sheet 底，而 sheet 高度被
   键盘模块 fit 改成 visualViewport 高度——点麦克风时键盘还开着，浮层
   先出现在键盘上方可见区的下部（发布区闪一下），键盘收起 sheet 变高，
   浮层跟着沉到屏幕底部，圆钮最终仍在下面。旧 #voiceBox 规则
   （index:497 display:none/padding、550 text-align:left/padding、
   551 #recBtn 64px）与新规则同为单 ID 特异性、靠注入顺序取胜，
   本版改 #sheet #voiceBox 双 ID 明确压过旧规则，不靠顺序。
   修法：浮层改 top:50%+translateY(-50%) 在 sheet 内垂直居中（不再贴底，
   选歌浮层仍贴发布行不动）；圆钮为浮层唯一流内元素、中心与浮层中心
   重合，recTime/波形/删除绝对定位在圆钮下方不推挤圆钮；浮层默认
   opacity:0，syncVoiceUI 检测到打开时若键盘还开着（--kb>100）等
   340ms 键盘收完再淡入，键盘没开则 30ms 淡入，消除闪现/跳位。
   v200 面板位置统一：录音浮层与选歌浮层同高同几何贴发布行上方
   （height:min(224px,calc(100% - 176px))，键盘弹起两面板仍同高），
   去顶部横线；录音圆钮在面板内垂直居中（flex column center，
   inline display:block 的旧判定不变，靠 [style*="block"]+!important 转 flex），
   收紧空白，录完波形/删除在圆钮下方不溢出。照片入口不动：
   iOS Safari 对 accept=image/* 的 file input 必然先弹系统菜单
   （照片图库/拍照/选取文件），网页无 API 可直进图库（capture 只直开相机）；
   且 accept 含视频是 50MB 短视频定版入口，不能为绕菜单删视频。
   v199 配乐管理 B+C：歌单改服务器表 bgm_songs 动态读（旧 10 首 SQL 迁移，
   id/path 不变）；管理员清单加「配乐管理」页（只动管理员区，仿电台健康监测
   入口注入法）：B 上传 mp3 填歌名（文件进 photos 桶 bgm/，上限 20MB）、
   C 贴 https 直链加歌（添加前试播检测，不过标红仍保存、由管理员删留，
   同电台添加定版）；列表可试听/删除（删上传曲连文件一起删；已配此曲的
   帖子自动静默不报错）。表未建/SQL 未跑时回退旧 10 首硬编码，选歌/详情
   照常；管理页操作会报具体失败原因。输入框 16px 接统一键盘模块，
   关闭必失焦清 kb-open/--kb（同电台健康页）。
   v198 三图标全金色统一（照片/麦克风/配乐同 #c9b183，选中/已选亮金 #e8c98a）；
   录音改浮层贴发布行上方（与选歌浮层同几何 bottom:66px，不透明黑底），
   点麦克风收键盘（旧逻辑 blur 不变），圆钮居中、录音红点+计时、点圆钮停止；
   录完浮层内波形回放（自绘波形条+播放键+时长，进度随播）+ 删除 + 重录（圆钮）；
   点正文/昵称/配文收浮层回键盘，已录留声保留（麦克风再点收浮层同样保留，
   删除只走浮层删除键 __clearVoice；关发布面板仍停录音丢弃，v197 不变）。
   index 只加 __clearVoice 钩子 + 麦克风收浮层保留 + 版本号。
   v197 三界面互斥（选照片/录音/音乐）：开一个关另两个，只关界面不删已选内容
   （全元素帖照片+留声+配乐组合保留；录音中切换界面停录音保留已录段，
   关发布面板停录音并丢弃）。录音/留声回放/视频预览播放时暂停试听与电台，
   且电台恢复被 hold 挡住不中途唤醒，结束后才恢复。index 只加录音钩子
   （__recording/__stopRec/th-rec-* 事件），不拦截旧入口点击（捕获监听只做
   互斥副作用，不 preventDefault/stopPropagation），不改键盘/电台定版。
   v196 选歌面板修复：原面板在发布面板文档流内往下排，键盘弹起时歌名被固定定位的
   发布行压住重叠。改浮层：绝对定位贴发布行上方（发布行贴键盘，面板随之贴键盘上方），
   不透明黑底、限高内部滚动（10 首+不配音乐全可达），不与发布行/正文重叠；
   面板 touchmove 只 stopPropagation 不 preventDefault，绕开 .sheet 全局拦截以便滚动，
   不改键盘模块、不改层级表（z 42 仅在发布面板内部、发布行 z41 之上但几何不重叠）。
   v195 电台互斥：配乐（详情/试听）播放时暂停电台，配乐停/退出/静音后恢复电台。
   只用电台既有钩子 __radioStop 与播放键 radioPlay 的点击/状态，不改电台定版代码；
   电台原本没播则不恢复，用户手动停的电台不会被配乐唤醒。
   歌单：Kevin MacLeod (incompetech.com)，Creative Commons BY 授权，署名见选歌面板底部。
   曲目存 Supabase photos 桶 bgm/ 前缀，签名链接播放；帖子 messages.bgm 存曲目 id。
   旧规则核对（rules-map.md）：只动发布面板(sheet 区)与详情页(detail 区)；
   不碰电台/键盘/口令/hark/私信/管理员/暗号区，不删承重节点，不加全局隐藏，
   不拦截旧入口点击（只监听自有按钮与面板 class 变化），不改层级。
   降级：bgm.sql 未跑时，映射查询失败自动吞掉，普通发帖/看帖不受影响。 */
(function () {
  'use strict';
  var FALLBACK = [
    { id: 'bgm01', name: '夜里冥想', orig: 'Meditation Impromptu 01' },
    { id: 'bgm02', name: '慢慢呼吸', orig: 'Meditation Impromptu 02' },
    { id: 'bgm03', name: '安静下来', orig: 'Meditation Impromptu 03' },
    { id: 'bgm04', name: '萨蒂 · 慢板', orig: 'Gymnopedie No 1' },
    { id: 'bgm05', name: '疗愈', orig: 'Healing' },
    { id: 'bgm06', name: '浮空之城', orig: 'Floating Cities' },
    { id: 'bgm07', name: '安静的荒原', orig: 'Peaceful Desolation' },
    { id: 'bgm08', name: '长音', orig: 'Long Note One' },
    { id: 'bgm09', name: '风吹过', orig: 'Windswept' },
    { id: 'bgm10', name: '霜之圆舞', orig: 'Frost Waltz' }
  ];
  FALLBACK.forEach(function (s) { s.path = 'bgm/' + s.id + '.mp3'; });
  var SONGS = FALLBACK.slice(), byId = {}, songsFromServer = false;
  function rebuildIndex() { byId = {}; SONGS.forEach(function (s) { byId[s.id] = s; }); }
  rebuildIndex();
  var $ = function (id) { return document.getElementById(id); };
  var signedUrls = {}, signedAt = 0, mapCache = null, mapAt = 0;
  var audio = new Audio(); audio.loop = true; audio.preload = 'auto'; audio.volume = 0.45;
  var preview = new Audio(); preview.loop = true; preview.volume = 0.45;
  var previewId = null; /* v204 本次打开选歌面板后正在试听的歌 id，再点同首即确认 */
  var curPostId = null, curSongId = null, wantPlay = false;
  var radioPausedByBgm = false, resumeTimer = null, dmOpen = false;
  var holdRec = false, holdVoice = false, holdVideo = false, photoHidden = false;
  function soundHeld() { return holdRec || holdVoice || holdVideo; }
  var muted = false; try { muted = localStorage.getItem('th_bgm_muted') === '1'; } catch (e) {}

  var style = document.createElement('style');
  style.textContent =
    /* v198 三图标全金色统一：照片/麦克风/配乐同色，选中或已选内容亮金 */
    '#sheet .mic-btn{color:#c9b183}#sheet .mic-btn.on{color:#e8c98a}' +
    '#bgmBtn{color:#c9b183}#bgmBtn.on{color:#e8c98a}' +
    /* v201 录音浮层：sheet 内垂直居中（top:50%），不再贴底——贴底时
       sheet 高度随键盘收起而变高，圆钮先闪在发布区再沉到底部。
       双 ID 特异性压过 index 旧 #voiceBox/#recBtn 规则，不靠注入顺序。
       默认 opacity:0+不接点击，.voice-in 后淡入（syncVoiceUI 等键盘
       收完才加，消除闪现）。旧代码以 inline display:block 判定开关，
       此处只在 block 时转 flex，不改任何判定逻辑 */
    '#sheet #voiceBox{position:absolute;left:22px;right:22px;top:50%;transform:translateY(-50%);z-index:42;background:#000;height:min(224px,calc(100% - 176px));box-sizing:border-box;padding:0;text-align:center;opacity:0;pointer-events:none;transition:opacity .18s ease}' +
    '#sheet #voiceBox.voice-in{opacity:1;pointer-events:auto}' +
    '#sheet #voiceBox[style*="block"]{display:flex!important;flex-direction:column;align-items:center;justify-content:center}' +
    /* 圆钮是浮层唯一流内元素：其中心与浮层中心（=sheet 中心）重合 */
    '#sheet #recBtn{width:76px;height:76px;font-size:14px;display:inline-flex;align-items:center;justify-content:center;flex:none}' +
    '#sheet #recBtn.rec::before{content:"";width:8px;height:8px;border-radius:50%;background:#e08a7a;margin-right:6px;flex:none}' +
    /* recTime/波形/删除绝对定位在圆钮下方，不推挤圆钮中心 */
    '#sheet #recTime{position:absolute;left:0;right:0;top:calc(50% + 52px);margin:0;text-align:center}' +
    '#sheet #voiceBox.has-voice #recTime{visibility:hidden}' + /* 录完波形区接管，时长在波形右侧 */
    '#voicePreview{display:none!important}' + /* 原生控件换自绘波形，元素本身仍作回放源 */
    '#sheet #voiceWave{display:none;position:absolute;left:0;right:0;bottom:36px;align-items:center;gap:10px;margin:0}' +
    '#sheet #voiceWave.open{display:flex}' +
    '#voiceWavePlay{border:0;background:none;color:#c9b183;font-size:15px;cursor:pointer;padding:6px 2px;flex:none;min-width:30px}' +
    '#voiceBars{flex:1;display:flex;align-items:center;gap:2px;height:30px;overflow:hidden}' +
    '#voiceBars i{flex:1;background:#3a352c;border-radius:1px;display:block}' +
    '#voiceBars i.on{background:#c9b183}' +
    '#voiceWaveTime{color:#8a8378;font-size:12px;flex:none;font-variant-numeric:tabular-nums;min-width:34px;text-align:right}' +
    '#sheet #voiceDel{display:none;position:absolute;left:50%;transform:translateX(-50%);bottom:0;border:0;background:none;color:#7d776d;font-size:13px;cursor:pointer;padding:8px 14px;margin:0}' +
    '#sheet #voiceDel.open{display:block}' +
    /* 浮层贴发布行上方：sheet 高度已被键盘模块缩到可视区，bottom 66px=发布行高58+间隙8 */
    '#bgmPicker{display:none;position:absolute;left:22px;right:22px;bottom:66px;z-index:42;background:#000;padding:6px 0 4px;height:min(224px,calc(100% - 176px));box-sizing:border-box;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}' +
    '#bgmPicker.open{display:block}' +
    '#bgmPicker .bgm-row{display:flex;justify-content:space-between;align-items:center;width:100%;border:0;border-bottom:1px solid rgba(255,255,255,.06);background:none;color:#f3ead9;font-size:15px;padding:11px 2px;cursor:pointer;text-align:left}' +
    '#bgmPicker .bgm-row .bgm-mark{color:#dfc28c;font-size:13px;min-width:18px;text-align:right}' +
    '#bgmPicker .bgm-row.sel{color:#dfc28c}' +
    '#bgmPicker .bgm-none{color:#7d776d}' +
    '#bgmPicker .bgm-credit{color:#5c554b;font-size:11px;padding:10px 2px 2px}' +
    '#bgmMute{border:0;background:none;color:#7d776d;font-size:17px;cursor:pointer;padding:8px 10px;line-height:1;min-width:36px}' +
    '#bgmMute.on{color:#dfc28c}' +
    /* v199 配乐管理页（管理员区） */
    '#admBgmSec .bgm-adm-inp{width:100%;box-sizing:border-box;background:transparent;border:0;border-bottom:1px solid #333;color:#f3ead9;padding:10px 2px;font-size:16px;outline:none}' +
    '#admBgmSec .bgm-adm-btn{margin-top:10px;background:none;border:1px solid rgba(201,177,131,.4);color:#d4b475;border-radius:999px;padding:8px 22px;font-size:14px;cursor:pointer}' +
    '#admBgmSec .bgm-adm-btn:disabled{opacity:.45}' +
    '#admBgmSec .bgm-adm-msg{font-size:12px;color:#a99f8d;margin-top:10px;min-height:16px;line-height:1.6}' +
    '#admBgmSec .bgm-adm-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 2px;border-bottom:1px solid rgba(255,255,255,.06);font-size:15px}' +
    '#admBgmSec .bgm-adm-row .nm{flex:1;min-width:0;color:#f3ead9;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#admBgmSec .bgm-adm-row .nm.bad{color:#c96a5a}' +
    '#admBgmSec .bgm-adm-row .src{color:#888;font-size:12px;flex:none}' +
    '#admBgmSec .bgm-adm-row button{background:transparent;border:0;color:#7d776d;font-size:13px;cursor:pointer;padding:4px 0;flex:none}' +
    /* v202 歌单标题行：左「歌单」右「检测全部」，与添加分开 */
    '#admBgmSec .bgm-adm-head{display:flex;justify-content:space-between;align-items:center}' +
    '#admBgmSec .bgm-adm-head .bgm-adm-btn{margin-top:0;padding:6px 16px;font-size:13px}' +
    '#admRelaySec .bgm-adm-inp{width:100%;box-sizing:border-box;background:transparent;border:0;border-bottom:1px solid #333;color:#f3ead9;padding:10px 2px;font-size:16px;outline:none}' +
    '#admRelaySec .bgm-adm-btn{margin-top:14px;background:none;border:1px solid rgba(201,177,131,.4);color:#d4b475;border-radius:999px;padding:8px 22px;font-size:14px;cursor:pointer}' +
    '#admRelaySec .bgm-adm-btn:disabled{opacity:.45}' +
    '#admRelaySec .bgm-adm-msg{font-size:12px;color:#a99f8d;margin-top:12px;min-height:16px;line-height:1.7}';
  document.head.appendChild(style);

  function sbRef() { try { return (typeof sb !== 'undefined') ? sb : null; } catch (e) { return null; } }


  /* ---------- 电台互斥（v195，只用既有钩子，不碰电台定版） ---------- */
  function radioPlaying() {
    var b = $('radioPlay');
    return !!(b && b.textContent.indexOf('❚') > -1); /* 播放/连接中图标，与电台自身判定一致 */
  }
  function pauseRadio() {
    clearTimeout(resumeTimer); resumeTimer = null;
    if (radioPausedByBgm || !radioPlaying()) return;
    radioPausedByBgm = true;
    if (window.__radioStop) window.__radioStop(); /* 停播并复位图标；当前频道 __curRadioUrl 不清，恢复时续播同频道 */
  }
  function scheduleResumeRadio() {
    if (!radioPausedByBgm || dmOpen || soundHeld()) return; /* 录音/回放中不唤醒电台 */
    clearTimeout(resumeTimer);
    /* 延迟恢复：切帖/私信往返时配乐马上续播就不让电台闪响 */
    resumeTimer = setTimeout(function () {
      resumeTimer = null;
      if (!radioPausedByBgm || dmOpen || soundHeld()) return;
      if (!audio.paused || !preview.paused) return; /* 配乐还在响，不恢复 */
      radioPausedByBgm = false;
      if (!radioPlaying()) { var b = $('radioPlay'); if (b) b.click(); } /* 走电台自己的 play()，续播当前频道 */
    }, curPostId ? 1500 : 500); /* 详情内切帖/静音多等一会，退出详情快速恢复 */
  }
  function bgmAudible() { return !audio.paused || !preview.paused; }

  /* ---------- 三界面互斥 v197：选照片 / 录音 / 音乐，开一个关另两个 ----------
     只关界面、停声音，不删已选内容：照片 pendingFile、留声 pendingVoice、
     配乐 __bgmSel 都保留（全元素帖组合不变）。录音中切换界面停录音保留已录段。 */
  function closePicker() {
    var p = $('bgmPicker'); if (p) p.classList.remove('open');
    preview.pause(); previewId = null;
  }
  function pauseSheetMedia() {
    var v = $('voicePreview'); if (v) v.pause();
    var vd = $('videoPreview'); if (vd) vd.pause();
  }
  function hidePhotoUI() { /* 录音界面打开时藏照片预览防溢出压住录音区，照片本身保留 */
    var w = $('photoPreviewWrap'), vd = $('videoPreview');
    if (vd) vd.pause();
    if ((w && w.style.display !== 'none') || (vd && vd.style.display !== 'none')) {
      photoHidden = true;
      if (w) w.style.display = 'none';
      if (vd) vd.style.display = 'none';
    }
  }
  function restorePhotoUI() {
    if (!photoHidden) return;
    photoHidden = false;
    var w = $('photoPreviewWrap'), vd = $('videoPreview'), img = $('photoPreview');
    if (vd && vd.getAttribute('src')) {
      if (w) w.style.display = 'block';
      if (img) img.style.display = 'none';
      vd.style.display = 'block';
    } else if (w && img && img.getAttribute('src')) {
      w.style.display = 'block'; img.style.display = 'block';
    } /* 无 src 说明照片已被清掉，不恢复 */
  }
  function closeVoiceUI() { /* 关录音界面保留已录留声（不用 resetVoice，它会删 pendingVoice） */
    pauseSheetMedia();
    if (window.__recording && window.__recording()) window.__stopRec(false);
    var box = $('voiceBox');
    if (box && box.style.display === 'block') {
      box.style.display = 'none';
      var m = $('micBtn'); if (m) m.style.opacity = '';
      var s = $('send'); if (s) s.disabled = false;
    }
  }
  function openMusicUI() { closeVoiceUI(); restorePhotoUI(); }
  function openVoiceUI() { closePicker(); hidePhotoUI(); }
  function openPhotoUI() { closePicker(); closeVoiceUI(); restorePhotoUI(); }

  /* ---------- v198 录音浮层 + 三图标金色选中态 ---------- */
  function fmtDur(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
  }
  function syncIcons() {
    var img = $('photoPreview'), vd = $('videoPreview'), vp = $('voicePreview'), box = $('voiceBox');
    var pb = $('photoBtn'), mb = $('micBtn'), bb = $('bgmBtn'), pk = $('bgmPicker');
    if (pb) pb.classList.toggle('on', !!((img && img.getAttribute('src')) || (vd && vd.getAttribute('src'))));
    if (mb) {
      mb.style.opacity = ''; /* 旧逻辑开录音时把麦克风调暗，v198 改亮金选中态 */
      mb.classList.toggle('on', !!((box && box.style.display === 'block') || (vp && vp.getAttribute('src'))));
    }
    if (bb) bb.classList.toggle('on', !!window.__bgmSel || !!(pk && pk.classList.contains('open')));
  }
  var voiceInTimer = null;
  function syncVoiceUI() {
    var vp = $('voicePreview'), wave = $('voiceWave'), del = $('voiceDel'), rb = $('recBtn');
    var box = $('voiceBox'), sheet = $('sheet');
    /* v201 消除闪现：浮层打开时先 opacity:0；键盘还开着（点麦克风
       blur 后键盘正在收、sheet 高度还在变）等 340ms 收完再淡入，
       键盘没开则 30ms 淡入。关闭时立即复位，下次打开重新等。 */
    if (box) {
      if (box.style.display === 'block') {
        if (!box.classList.contains('voice-in') && !voiceInTimer) {
          var kb = sheet ? parseFloat(sheet.style.getPropertyValue('--kb')) || 0 : 0;
          voiceInTimer = setTimeout(function () {
            voiceInTimer = null;
            if (box.style.display === 'block') box.classList.add('voice-in');
          }, kb > 100 ? 340 : 30);
        }
      } else {
        clearTimeout(voiceInTimer); voiceInTimer = null;
        box.classList.remove('voice-in');
      }
    }
    if (!vp || !wave) { syncIcons(); return; }
    var recording = !!(window.__recording && window.__recording());
    var has = !!(vp.getAttribute('src') && !recording && rb && rb.textContent === '重录');
    if (box) box.classList.toggle('has-voice', has);
    wave.classList.toggle('open', has);
    if (del) del.classList.toggle('open', has);
    var play = $('voiceWavePlay');
    if (play) play.textContent = vp.paused ? '▶' : '❚❚';
    var dur = (isFinite(vp.duration) && vp.duration > 0) ? vp.duration : 0;
    var t = $('voiceWaveTime');
    if (t) t.textContent = dur ? fmtDur(vp.currentTime > 0 ? vp.currentTime : dur) : (($('recTime') || {}).textContent || '');
    var bars = wave.querySelectorAll('#voiceBars i');
    var pct = dur ? Math.min(1, vp.currentTime / dur) : 0;
    bars.forEach(function (b, i) { b.classList.toggle('on', has && i < pct * bars.length); });
    syncIcons();
  }
  function closeVoiceFloat() { /* 收浮层保留已录留声（录音中停录保留已录段），键盘由点正文自然回来 */
    pauseSheetMedia();
    if (window.__recording && window.__recording()) window.__stopRec(false);
    var box = $('voiceBox');
    if (box) box.style.display = 'none';
    var mb = $('micBtn'); if (mb) mb.style.opacity = '';
    var sd = $('send'); if (sd) sd.disabled = false;
    restorePhotoUI(); syncVoiceUI();
  }
  function initVoiceFloat() {
    var box = $('voiceBox'), vp = $('voicePreview'), sheet = $('sheet');
    if (!box || !vp || $('voiceWave')) return;
    var wave = document.createElement('div'); wave.id = 'voiceWave';
    var bars = '';
    for (var i = 0; i < 28; i++) bars += '<i style="height:' + (6 + ((i * 37) % 19)) + 'px"></i>';
    wave.innerHTML = '<button type="button" id="voiceWavePlay" aria-label="回放留声">▶</button>' +
      '<span id="voiceBars">' + bars + '</span><span id="voiceWaveTime"></span>';
    box.appendChild(wave);
    var del = document.createElement('button');
    del.type = 'button'; del.id = 'voiceDel'; del.textContent = '删除';
    box.appendChild(del);
    $('voiceWavePlay').addEventListener('click', function () {
      if (vp.paused) vp.play().catch(function () {}); else vp.pause();
    });
    del.addEventListener('click', function () {
      vp.pause();
      if (window.__clearVoice) window.__clearVoice(); /* 清留声不关浮层，可直接重录 */
      syncVoiceUI();
    });
    ['timeupdate', 'loadedmetadata', 'durationchange', 'play', 'pause', 'ended'].forEach(function (ev) {
      vp.addEventListener(ev, syncVoiceUI);
    });
    /* 状态同步：录音开关/录完/选图/删图都走 DOM 变化，不另拦截旧处理函数 */
    var mo = new MutationObserver(syncVoiceUI);
    mo.observe(box, { attributes: true, attributeFilter: ['style'] });
    mo.observe(vp, { attributes: true, attributeFilter: ['src', 'style'] });
    var rb = $('recBtn');
    if (rb) mo.observe(rb, { attributes: true, attributeFilter: ['class'], childList: true });
    [['photoPreviewWrap', ['style']], ['videoPreview', ['style', 'src']], ['photoPreview', ['src']]].forEach(function (pair) {
      var el = $(pair[0]); if (el) mo.observe(el, { attributes: true, attributeFilter: pair[1] });
    });
    /* 点正文/昵称/配文：收浮层回键盘，已录保留；不 preventDefault，不与键盘模块对抗 */
    if (sheet) sheet.addEventListener('focusin', function (e) {
      if (e.target.matches && e.target.matches('input,textarea') &&
          box.style.display === 'block') closeVoiceFloat();
    }, true);
    syncVoiceUI();
  }

  function songUrl(song) { /* 直链曲直接用 url，上传曲用签名链接 */
    if (!song) return null;
    if (song.url) return song.url;
    return signedUrls[song.path] || null;
  }
  function loadSongs(force) { /* 歌单动态读 bgm_songs；表未建/失败回退硬编码 10 首 */
    var client = sbRef(); if (!client) return Promise.resolve(false);
    try {
    return client.from('bgm_songs').select('id,name,orig,path,url,sort').order('sort').then(function (r) {
      if (r.error || !r.data) return false;
      SONGS = r.data; songsFromServer = true; rebuildIndex();
      signedAt = 0; /* 新曲目需重新签名 */
      renderPickerRows(); signAll(false);
      if (window.__bgm) window.__bgm.songs = SONGS;
      return true;
    }).catch(function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }
  function signAll(force) {
    var client = sbRef(); if (!client) return Promise.resolve(false);
    if (!force && signedAt && Date.now() - signedAt < 50 * 60 * 1000 && Object.keys(signedUrls).length) return Promise.resolve(true);
    var paths = SONGS.filter(function (s) { return s.path; }).map(function (s) { return s.path; });
    if (!paths.length) return Promise.resolve(true);
    return client.storage.from('photos').createSignedUrls(paths, 3600).then(function (r) {
      var ok = false;
      (r.data || []).forEach(function (d, i) { if (d && d.signedUrl) { signedUrls[paths[i]] = d.signedUrl; ok = true; } });
      if (ok) signedAt = Date.now();
      return ok;
    }).catch(function () { return false; });
  }

  function fetchMap(force) {
    var client = sbRef(); if (!client) return Promise.resolve(null);
    if (!force && mapCache && Date.now() - mapAt < 60000) return Promise.resolve(mapCache);
    return client.from('messages').select('id,bgm').not('bgm', 'is', null).limit(500).then(function (r) {
      if (r.error) return null; /* bgm.sql 未跑：降级，不报错 */
      var m = {}; (r.data || []).forEach(function (row) { if (row.bgm) m[row.id] = row.bgm; });
      mapCache = m; mapAt = Date.now(); return m;
    }).catch(function () { return null; });
  }

  /* ---------- 发布面板：选歌 ---------- */
  function clearSel() {
    window.__bgmSel = null; previewId = null; preview.pause(); preview.removeAttribute('src');
    var btn = $('bgmBtn'); if (btn) btn.classList.remove('on');
    document.querySelectorAll('#bgmPicker .bgm-row').forEach(function (r) {
      r.classList.remove('sel'); var mk = r.querySelector('.bgm-mark'); if (mk) mk.textContent = '';
    });
  }
  function selectSong(id) { /* v204 第一下：选中+试听，面板不关；再点同首的确认在 picker 点击里 */
    window.__bgmSel = id; previewId = id;
    var btn = $('bgmBtn'); if (btn) btn.classList.add('on');
    document.querySelectorAll('#bgmPicker .bgm-row').forEach(function (r) {
      var on = r.dataset.bgm === id; r.classList.toggle('sel', on);
      var mk = r.querySelector('.bgm-mark'); if (mk) mk.textContent = on ? '♪' : '';
    });
    signAll(false).then(function () {
      if (window.__bgmSel !== id) return;
      var url = songUrl(byId[id]);
      if (url) { pauseSheetMedia(); preview.src = url; pauseRadio(); preview.play().catch(function () { scheduleResumeRadio(); }); }
    });
  }
  function escHtml(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function renderPickerRows() { /* 歌单变化（服务器读回/管理员增删）后重绘选歌面板，保留当前选择 */
    var picker = $('bgmPicker'); if (!picker) return;
    var sel = window.__bgmSel;
    picker.innerHTML = '<button type="button" class="bgm-row bgm-none" data-bgm=""><span>不配音乐</span><span class="bgm-mark"></span></button>' +
      SONGS.map(function (s) {
        return '<button type="button" class="bgm-row' + (s.id === sel ? ' sel' : '') + '" data-bgm="' + escHtml(s.id) + '"><span>' + escHtml(s.name) + '</span><span class="bgm-mark">' + (s.id === sel ? '♪' : '') + '</span></button>';
      }).join('') +
      '<div class="bgm-credit">音乐 Kevin MacLeod · incompetech.com（CC BY）</div>';
  }
  function initPicker() {
    var sheet = $('sheet'), voiceBox = $('voiceBox');
    if (!sheet || !voiceBox || $('bgmPicker')) return;
    initVoiceFloat();
    var picker = document.createElement('div'); picker.id = 'bgmPicker';
    voiceBox.parentNode.insertBefore(picker, voiceBox.nextSibling);
    renderPickerRows();

    var footLeft = document.querySelector('#sheet .sheet-foot span');
    var btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'bgmBtn'; btn.className = 'mic-btn'; btn.setAttribute('aria-label', '配乐');
    btn.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
    if (footLeft) footLeft.appendChild(btn);

    /* 保住键盘焦点：与发布钮 mousedown preventDefault 同一先例，不与键盘模块对抗 */
    [btn, picker].forEach(function (el) {
      el.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    });
    /* 面板内滚动：只截断冒泡，避开 .sheet 全局 touchmove preventDefault，不拦截自身滚动 */
    picker.addEventListener('touchmove', function (e) { e.stopPropagation(); }, { passive: true });
    btn.addEventListener('click', function () {
      var willOpen = !picker.classList.contains('open');
      if (willOpen) openMusicUI(); /* 开音乐关录音界面，照片预览恢复（面板浮层盖住不重叠） */
      var open = picker.classList.toggle('open');
      if (open) { loadSongs(false); signAll(false); }
      if (!open) { preview.pause(); previewId = null; }
      syncIcons();
    });
    /* 三界面互斥入口：捕获阶段只做互斥副作用，不拦截旧处理函数。
       photoBtn→开照片关音乐+录音；micBtn 开录音→关音乐+藏照片预览，
       micBtn 关录音（旧逻辑删留声）→恢复照片预览；recBtn 开始录音→关音乐。 */
    document.addEventListener('click', function (e) {
      if (e.target.closest('#photoBtn')) openPhotoUI();
      else if (e.target.closest('#micBtn')) {
        var box = $('voiceBox');
        if (box && box.style.display !== 'block') openVoiceUI();
        else { pauseSheetMedia(); restorePhotoUI(); }
      } else if (e.target.closest('#recBtn')) {
        if (!(window.__recording && window.__recording())) { closePicker(); restorePhotoUI(); }
      }
    }, true);
    /* micBtn 旧处理在 document 冒泡阶段（先于本监听注册）：重开录音界面时
       若已有留声，旧逻辑把发布钮禁用，补回可用（留声保留可直接发布） */
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#micBtn')) return;
      var vp = $('voicePreview');
      if (vp && vp.style.display === 'block' && vp.getAttribute('src')) {
        var s = $('send'); if (s) s.disabled = false;
      }
    });
    /* 选图完成（含照片页 + 直选路径）：关音乐+录音界面，预览由旧逻辑显示 */
    var pf = $('photoFile');
    if (pf) {
      pf.addEventListener('change', function () { closePicker(); closeVoiceUI(); photoHidden = false; });
      pf.addEventListener('cancel', function () { restorePhotoUI(); });
    }
    /* 声音互斥：录音/留声回放/视频预览播放时暂停试听与电台，
       hold 挡住电台恢复，结束/暂停后才恢复（防录进配乐/电台中途唤醒） */
    var vp2 = $('voicePreview'), vd2 = $('videoPreview');
    if (vp2) {
      vp2.addEventListener('play', function () { holdVoice = true; preview.pause(); pauseRadio(); });
      ['pause', 'ended'].forEach(function (ev) {
        vp2.addEventListener(ev, function () { holdVoice = false; scheduleResumeRadio(); });
      });
    }
    if (vd2) {
      vd2.addEventListener('play', function () { holdVideo = true; preview.pause(); pauseRadio(); });
      ['pause', 'ended'].forEach(function (ev) {
        vd2.addEventListener(ev, function () { holdVideo = false; scheduleResumeRadio(); });
      });
    }
    window.addEventListener('th-rec-start', function () {
      holdRec = true; closePicker(); restorePhotoUI(); pauseSheetMedia(); preview.pause(); pauseRadio();
    });
    ['th-rec-stop', 'th-rec-error'].forEach(function (ev) {
      window.addEventListener(ev, function () { holdRec = false; scheduleResumeRadio(); });
    });
    picker.addEventListener('click', function (e) {
      var row = e.target.closest('.bgm-row'); if (!row) return;
      if (!row.dataset.bgm) { clearSel(); picker.classList.remove('open'); syncIcons(); return; }
      /* v204 再点正在试听的同一首 = 确认使用：关面板回发布区、停试听、选择保留 */
      if (window.__bgmSel === row.dataset.bgm && previewId === row.dataset.bgm) {
        picker.classList.remove('open'); preview.pause(); previewId = null; syncIcons(); return;
      }
      selectSong(row.dataset.bgm);
    });
    /* 明确取消（点遮罩/×）清选择并停录音丢弃；发布成功后 sheet 关闭且正文已清，也清 */
    ['backdrop', 'sheetClose'].forEach(function (id) {
      var el = $(id); if (el) el.addEventListener('click', function () {
        clearSel(); picker.classList.remove('open'); pauseSheetMedia();
        if (window.__stopRec) window.__stopRec(true);
      });
    });
    new MutationObserver(function () {
      if (!sheet.classList.contains('open')) {
        /* 所有关闭路径（遮罩/×/Esc/键盘完成/发布）统一：停试听、停回放、停录音丢弃 */
        preview.pause(); previewId = null; picker.classList.remove('open'); pauseSheetMedia();
        if (window.__stopRec) window.__stopRec(true);
        restorePhotoUI();
        var c = $('content'); if (c && !c.value.trim()) clearSel();
      }
    }).observe(sheet, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- 详情页：自动播 / 退出停 / 静音键 ---------- */
  function muteBtn() {
    var head = document.querySelector('#detailPanel .pf-head');
    if (!head) return null;
    var b = $('bgmMute');
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'bgmMute';
      b.setAttribute('aria-label', '背景音乐开关'); b.textContent = '♪'; b.style.display = 'none';
      var slot = head.querySelector('span'); if (slot) slot.replaceWith(b); else head.appendChild(b);
      b.addEventListener('click', function () {
        if (!curSongId) return;
        if (!audio.paused) {
          audio.pause(); wantPlay = false; muted = true;
          try { localStorage.setItem('th_bgm_muted', '1'); } catch (e) {}
        } else {
          muted = false; wantPlay = true;
          try { localStorage.setItem('th_bgm_muted', '0'); } catch (e) {}
          playCur();
        }
        syncMuteBtn();
      });
    }
    return b;
  }
  function syncMuteBtn() {
    var b = muteBtn(); if (!b) return;
    b.style.display = curSongId ? '' : 'none';
    b.classList.toggle('on', !!curSongId && !audio.paused);
    b.style.textDecoration = (curSongId && audio.paused) ? 'line-through' : '';
  }
  function playCur() {
    if (!curSongId) return;
    if (!byId[curSongId]) { /* 曲子已被管理员删除：静默，不报错 */
      loadSongs(false).then(function () { if (wantPlay && byId[curSongId]) playCur(); else syncMuteBtn(); });
      return;
    }
    var url = songUrl(byId[curSongId]);
    if (!url) { signAll(true).then(function () { if (wantPlay) playCur(); }); return; }
    if (audio.src !== url) audio.src = url;
    pauseRadio();
    audio.play().then(syncMuteBtn).catch(function () { syncMuteBtn(); scheduleResumeRadio(); /* 自动播被拦：恢复电台，静音键点一下播 */ });
  }
  function stopBgm() {
    wantPlay = false; curPostId = null; curSongId = null;
    audio.pause(); try { audio.currentTime = 0; } catch (e) {}
    syncMuteBtn(); scheduleResumeRadio();
  }
  function detailState() {
    try { return (typeof detail !== 'undefined') ? detail : null; } catch (e) { return null; }
  }
  function syncDetail() {
    var panel = $('detailPanel'); if (!panel) return;
    if (!panel.classList.contains('open')) { if (curPostId) stopBgm(); return; }
    var d = detailState();
    if (!d || d.type !== 'post') { if (curPostId) stopBgm(); return; }
    if (d.id === curPostId) { syncMuteBtn(); return; }
    curPostId = d.id; curSongId = null; wantPlay = false; audio.pause(); syncMuteBtn();
    fetchMap(false).then(function (m) {
      if (curPostId !== d.id) return;
      var song = m && m[d.id];
      if (!song && (!m || Date.now() - mapAt > 5000)) {
        return fetchMap(true).then(function (m2) {
          if (curPostId !== d.id) return;
          song = m2 && m2[d.id]; if (song) startSong(song);
        });
      }
      if (song) startSong(song);
    });
  }
  function startSong(song) {
    curSongId = song; wantPlay = !muted; syncMuteBtn();
    if (wantPlay) playCur();
  }
  function initDetail() {
    var panel = $('detailPanel'); if (!panel) return;
    new MutationObserver(syncDetail).observe(panel, { attributes: true, attributeFilter: ['class'] });
    var body = $('detailBody');
    if (body) new MutationObserver(syncDetail).observe(body, { childList: true });
    var dm = $('dmPanel');
    if (dm) new MutationObserver(function () {
      dmOpen = dm.classList.contains('open');
      if (dmOpen) { clearTimeout(resumeTimer); resumeTimer = null; audio.pause(); syncMuteBtn(); }
      else if (curSongId && wantPlay) playCur();
      else scheduleResumeRadio();
    }).observe(dm, { attributes: true, attributeFilter: ['class'] });
  }

  [audio, preview].forEach(function (a) {
    a.addEventListener('pause', function () { if (!bgmAudible()) scheduleResumeRadio(); });
    a.addEventListener('playing', function () { pauseRadio(); });
  });

  /* ---------- v199 配乐管理（管理员区，B 上传 mp3 + C https 直链） ----------
     入口注入法仿电台健康监测：meAdminGroup 内加行（访客不可见），
     页面节点停 admPark，openAdmPage 打开；不碰电台/键盘定版，
     输入接统一键盘模块，关闭必失焦清 kb-open/--kb。 */
  function isAdminNow() { try { return typeof isAdmin !== 'undefined' && !!isAdmin; } catch (e) { return false; } }
  function badBgmSet() { try { return JSON.parse(localStorage.getItem('th_bgm_bad') || '[]'); } catch (e) { return []; } }
  function setBadBgm(id, isBad) {
    var b = badBgmSet().filter(function (x) { return x !== id; });
    if (isBad) b.push(id);
    try { localStorage.setItem('th_bgm_bad', JSON.stringify(b)); } catch (e) {}
  }
  function probeUrl(url) { /* 直链试播检测，同电台 probe：能播才算正常 */
    return new Promise(function (res) {
      var a = new Audio(); a.muted = true; a.preload = 'auto'; var done = false;
      var t = setTimeout(function () { finish(false); }, 7000);
      function finish(ok) { if (done) return; done = true; clearTimeout(t); try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} res(ok); }
      a.oncanplay = function () { finish(true); };
      a.onplaying = function () { finish(true); };
      a.onerror = function () { finish(false); };
      a.src = url; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
    });
  }
  function initAdminBgm() {
    var group = $('meAdminGroup');
    if (!group || $('admBgmSec')) return;
    var rows = group.querySelectorAll('.me-row'), anchor = null;
    rows.forEach(function (r) { if (r.textContent.indexOf('电台健康监测') > -1) anchor = r; });
    if (!anchor) anchor = group.querySelector('[data-admgo="admOverviewSec"]');
    if (!anchor) return;
    var row = document.createElement('div'); row.className = 'me-row';
    row.innerHTML = '<b>配乐管理</b><span>›</span>';
    anchor.after(row);
    var sec = document.createElement('div'); sec.id = 'admBgmSec'; sec.style.display = 'none';
    sec.innerHTML =
      '<div class="adm-sub" style="margin-top:0">上传音乐</div>' +
      '<input id="admBgmUpName" class="bgm-adm-inp" maxlength="30" placeholder="歌名">' +
      '<input id="admBgmFile" type="file" accept="audio/mpeg,audio/mp3,.mp3" style="display:none">' +
      '<button id="admBgmPick" type="button" class="bgm-adm-btn">选 mp3 上传</button>' +
      '<div class="adm-sub">直链加歌</div>' +
      '<input id="admBgmLinkName" class="bgm-adm-inp" maxlength="30" placeholder="歌名">' +
      '<input id="admBgmLinkUrl" class="bgm-adm-inp" placeholder="音频直链 https://…mp3" style="margin-top:6px">' +
      '<button id="admBgmLinkAdd" type="button" class="bgm-adm-btn">添加</button>' +
      '<div id="admBgmMsg" class="bgm-adm-msg"></div>' +
      '<div class="adm-sub bgm-adm-head"><span>歌单</span>' +
      '<button id="admBgmDetect" type="button" class="bgm-adm-btn">检测全部</button></div>' +
      '<div id="admBgmList"></div>';
    var park = $('admPark'); if (park) park.appendChild(sec); else document.body.appendChild(sec);
    var msg = sec.querySelector('#admBgmMsg'), listEl = sec.querySelector('#admBgmList'),
        upName = sec.querySelector('#admBgmUpName'), fileInp = sec.querySelector('#admBgmFile'),
        pickBtn = sec.querySelector('#admBgmPick'),
        linkName = sec.querySelector('#admBgmLinkName'), linkUrl = sec.querySelector('#admBgmLinkUrl'),
        linkBtn = sec.querySelector('#admBgmLinkAdd'), detectBtn = sec.querySelector('#admBgmDetect');
    var admPreview = new Audio(); admPreview.volume = 0.45;
    var admPreviewId = null;
    var detecting = false, detectSeq = 0; /* v202 检测全部状态；seq 防取消后旧回调续跑 */
    function stopAdmPreview() { admPreview.pause(); admPreview.removeAttribute('src'); admPreviewId = null; }
    function renderAdmList() {
      var bad = badBgmSet();
      listEl.innerHTML = '';
      if (!songsFromServer) {
        listEl.innerHTML = '<div class="bgm-adm-msg">还没读到服务器歌单（SQL 未跑或网络问题），下面是内置 10 首，暂时不能增删。</div>';
      }
      SONGS.forEach(function (s) {
        var isBad = bad.indexOf(s.id) > -1;
        var d = document.createElement('div'); d.className = 'bgm-adm-row';
        var nm = document.createElement('span'); nm.className = 'nm' + (isBad ? ' bad' : '');
        nm.textContent = s.name + (isBad ? '（异常）' : '');
        var src = document.createElement('span'); src.className = 'src';
        src.textContent = s.url ? '直链' : '上传';
        var play = document.createElement('button'); play.type = 'button';
        play.textContent = admPreviewId === s.id && !admPreview.paused ? '停' : '试听';
        play.setAttribute('data-admbgm-play', s.id);
        var del = document.createElement('button'); del.type = 'button'; del.textContent = '删除';
        del.setAttribute('data-admbgm-del', s.id);
        d.appendChild(nm); d.appendChild(src); d.appendChild(play); d.appendChild(del);
        listEl.appendChild(d);
      });
    }
    function refreshAdm() {
      return loadSongs(true).then(function (ok) {
        renderAdmList();
        return ok;
      });
    }
    row.onclick = function () {
      if (window.openAdmPage) openAdmPage('配乐管理', sec);
      msg.textContent = '';
      refreshAdm();
    };
    function nextSort() { return SONGS.reduce(function (m, s) { return Math.max(m, s.sort || 0); }, 0) + 1; }
    function newId() { return 'bgm' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
    function dupName(name) { return SONGS.some(function (s) { return s.name === name; }); }
    /* B 上传：选文件即上传（歌名空着用文件名），上限 20MB，只收 mp3 */
    pickBtn.onclick = function () {
      if (detecting) { msg.textContent = '检测中，先停止检测'; return; }
      if (!isAdminNow()) { msg.textContent = '只有管理员能加歌'; return; }
      fileInp.click();
    };
    fileInp.addEventListener('change', function () {
      var f = fileInp.files && fileInp.files[0];
      fileInp.value = '';
      if (!f) return;
      if (!/\.mp3$/i.test(f.name) && f.type !== 'audio/mpeg') { msg.textContent = '只收 mp3 文件'; return; }
      if (f.size > 20 * 1024 * 1024) { msg.textContent = '文件太大了，上限 20MB（现在 ' + (f.size / 1048576).toFixed(1) + 'MB）'; return; }
      var name = upName.value.trim() || f.name.replace(/\.mp3$/i, '').slice(0, 30);
      if (dupName(name)) { msg.textContent = '已经有这首歌了'; return; }
      var client = sbRef(); if (!client) { msg.textContent = '还没连上服务器'; return; }
      var id = newId(), path = 'bgm/' + id + '.mp3';
      pickBtn.disabled = true; msg.textContent = '上传中…';
      client.storage.from('photos').upload(path, f, { contentType: 'audio/mpeg' }).then(function (up) {
        if (up.error) throw up.error;
        return client.from('bgm_songs').insert({ id: id, name: name, path: path, sort: nextSort() }).then(function (ins) {
          if (ins.error) { /* 入库失败清掉刚传的文件，不留孤儿 */
            return client.storage.from('photos').remove([path]).catch(function () {}).then(function () { throw ins.error; });
          }
        });
      }).then(function () {
        upName.value = ''; pickBtn.disabled = false;
        msg.textContent = '已添加「' + name + '」，所有人发帖都能选';
        refreshAdm();
      }).catch(function (err) {
        pickBtn.disabled = false;
        msg.textContent = '上传失败：' + ((err && err.message) || '网络问题，请重试');
      });
    });
    /* C 直链（v202 与检测分开）：只保存入库，不试播不标红；
       能不能播由歌单「检测全部」统一查，标红仍由管理员删留 */
    linkBtn.onclick = function () {
      if (detecting) { msg.textContent = '检测中，先停止检测'; return; }
      if (!isAdminNow()) { msg.textContent = '只有管理员能加歌'; return; }
      var name = linkName.value.trim(), url = linkUrl.value.trim();
      if (!name || !/^https:\/\//.test(url)) { msg.textContent = '歌名和 https 直链都要填'; return; }
      if (dupName(name) || SONGS.some(function (s) { return s.url === url; })) { msg.textContent = '已经有这首歌了'; return; }
      var client = sbRef(); if (!client) { msg.textContent = '还没连上服务器'; return; }
      var id = newId();
      linkBtn.disabled = true; msg.textContent = '保存中…';
      client.from('bgm_songs').insert({ id: id, name: name, url: url, sort: nextSort() }).then(function (ins) {
        if (ins.error) throw ins.error;
        linkName.value = ''; linkUrl.value = '';
        return refreshAdm();
      }).then(function () {
        msg.textContent = '已添加「' + name + '」，所有人发帖都能选；点「检测全部」可查能不能播';
        linkBtn.disabled = false;
      }).catch(function (err) {
        linkBtn.disabled = false;
        msg.textContent = '添加失败：' + ((err && err.message) || '网络问题，请重试');
      });
    };
    /* v202 检测全部：逐首静音试播（probeUrl 不变），播不了标红、
       能播清红；可取消，关页自动停（见下方关闭路径） */
    function endDetect(text) {
      detecting = false; detectSeq++;
      detectBtn.textContent = '检测全部';
      linkBtn.disabled = false; pickBtn.disabled = false;
      if (text) msg.textContent = text;
    }
    detectBtn.onclick = function () {
      if (detecting) { endDetect('已停止检测'); return; }
      if (!isAdminNow()) { msg.textContent = '只有管理员能检测'; return; }
      if (!SONGS.length) { msg.textContent = '歌单是空的'; return; }
      detecting = true;
      var seq = ++detectSeq;
      detectBtn.textContent = '停止检测';
      linkBtn.disabled = true; pickBtn.disabled = true;
      stopAdmPreview(); renderAdmList();
      var list = SONGS.slice(), i = 0, badCount = 0;
      function step() {
        if (!detecting || seq !== detectSeq) return; /* 已取消/关页，旧回调不续跑 */
        if (i >= list.length) {
          endDetect(badCount ? '检测完：' + list.length + ' 首，' + badCount + ' 首异常已标红，可删除'
                             : '检测完：' + list.length + ' 首全部正常');
          return;
        }
        var s = list[i];
        msg.textContent = '检测中 ' + (i + 1) + '/' + list.length + '「' + s.name + '」…';
        var url = songUrl(s);
        (url ? probeUrl(url) : Promise.resolve(false)).then(function (ok) {
          if (!detecting || seq !== detectSeq) return;
          setBadBgm(s.id, !ok); if (!ok) badCount++;
          i++; renderAdmList(); step();
        });
      }
      msg.textContent = '检测中…';
      signAll(false).then(step).catch(step); /* 上传曲先签名；直链曲不依赖签名，失败也照常测 */
    };
    [upName, linkName, linkUrl].forEach(function (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (inp === upName) pickBtn.click(); else linkBtn.click();
      });
    });
    /* 试听 / 删除 */
    sec.addEventListener('click', function (e) {
      if (detecting && e.target.closest && e.target.closest('[data-admbgm-play],[data-admbgm-del]')) {
        msg.textContent = '检测中，先停止检测'; return;
      }
      var playBtn = e.target.closest && e.target.closest('[data-admbgm-play]');
      var delBtn = e.target.closest && e.target.closest('[data-admbgm-del]');
      if (playBtn) {
        var s1 = byId[playBtn.getAttribute('data-admbgm-play')];
        if (!s1) return;
        if (admPreviewId === s1.id && !admPreview.paused) { stopAdmPreview(); renderAdmList(); return; }
        signAll(false).then(function () {
          var url = songUrl(s1);
          if (!url) { msg.textContent = '这首暂时播不了'; return; }
          preview.pause(); audio.pause(); pauseRadio();
          admPreview.src = url; admPreviewId = s1.id;
          admPreview.play().then(renderAdmList).catch(function () {
            setBadBgm(s1.id, true); stopAdmPreview(); renderAdmList();
            msg.textContent = '这首播不了，已标红';
          });
        });
        return;
      }
      if (!delBtn) return;
      if (!isAdminNow()) return;
      var s2 = byId[delBtn.getAttribute('data-admbgm-del')];
      if (!s2) return;
      if (!confirm('删除「' + s2.name + '」？已配这首歌的帖子将不再播放')) return;
      var client = sbRef(); if (!client) return;
      delBtn.disabled = true;
      if (admPreviewId === s2.id) stopAdmPreview();
      if (window.__bgmSel === s2.id) clearSel();
      client.from('bgm_songs').delete().eq('id', s2.id).then(function (r) {
        if (r.error) throw r.error;
        setBadBgm(s2.id, false);
        if (s2.path) return client.storage.from('photos').remove([s2.path]).catch(function () {});
      }).then(function () {
        msg.textContent = '已删除「' + s2.name + '」';
        refreshAdm();
      }).catch(function (err) {
        delBtn.disabled = false;
        msg.textContent = '删除失败：' + ((err && err.message) || '请重试');
      });
    });
    admPreview.addEventListener('ended', function () { admPreviewId = null; renderAdmList(); });
    admPreview.addEventListener('pause', function () { scheduleResumeRadio(); });
    /* 键盘：接统一模块，关闭必失焦清 kb-open/--kb；关页停试听 */
    var admPage = $('admPage');
    var inputs = [upName, linkName, linkUrl];
    function kbReset() {
      inputs.forEach(function (i) { if (document.activeElement === i) i.blur(); });
      if (admPage) {
        if (admPage.classList.contains('kb-open')) admPage.classList.remove('kb-open');
        if (admPage.style.getPropertyValue('--kb')) admPage.style.removeProperty('--kb');
      }
    }
    inputs.forEach(function (inp) {
      if (window.__kbAttach && admPage) window.__kbAttach(inp, admPage, null);
      inp.addEventListener('focus', function () {
        if (admPage) admPage.classList.add('kb-open');
        [120, 380, 600].forEach(function (ms) {
          setTimeout(function () { inp.scrollIntoView({ block: 'center' }); }, ms);
        });
      });
      inp.addEventListener('blur', function () {
        setTimeout(function () {
          if (inputs.indexOf(document.activeElement) < 0) kbReset();
        }, 250);
      });
    });
    var admClose = $('admPageClose');
    if (admClose) admClose.addEventListener('click', function () { kbReset(); stopAdmPreview(); if (detecting) endDetect(''); });
    if (admPage && window.MutationObserver) {
      var wasOpen = false;
      new MutationObserver(function () {
        var open = admPage.classList.contains('open');
        if (open) wasOpen = true;
        else if (wasOpen) { wasOpen = false; kbReset(); stopAdmPreview(); if (detecting) endDetect(''); }
      }).observe(admPage, { attributes: true, attributeFilter: ['class'] });
    }
  }


  /* ---------- v203 对接（管理员区）：改暗号，只存哈希，保存即生效 ---------- */
  function initAdminRelay() {
    var group = $('meAdminGroup');
    if (!group || $('admRelaySec')) return;
    var rows = group.querySelectorAll('.me-row'), anchor = null;
    rows.forEach(function (r) { if (r.textContent.indexOf('配乐管理') > -1) anchor = r; });
    if (!anchor) rows.forEach(function (r) { if (r.textContent.indexOf('电台健康监测') > -1) anchor = r; });
    if (!anchor) return;
    var row = document.createElement('div'); row.className = 'me-row';
    row.innerHTML = '<b>对接</b><span>›</span>';
    anchor.after(row);
    var sec = document.createElement('div'); sec.id = 'admRelaySec'; sec.style.display = 'none';
    sec.innerHTML =
      '<div class="adm-sub" style="margin-top:0">对接暗号</div>' +
      '<input id="admRelayCode" class="bgm-adm-inp" maxlength="30" placeholder="新暗号，2到30字" autocomplete="off">' +
      '<button id="admRelaySave" type="button" class="bgm-adm-btn">保存</button>' +
      '<div id="admRelayMsg" class="bgm-adm-msg">在 hark 私信发「暗号：要说的话」，就会转交。改完旧暗号立刻失效。</div>';
    var park = $('admPark'); if (park) park.appendChild(sec); else document.body.appendChild(sec);
    var inp = sec.querySelector('#admRelayCode'), btn = sec.querySelector('#admRelaySave'), msg = sec.querySelector('#admRelayMsg');
    var admPage = $('admPage');
    function kbReset() {
      if (document.activeElement === inp) inp.blur();
      if (admPage) { admPage.classList.remove('kb-open'); admPage.style.removeProperty('--kb'); }
    }
    if (window.__kbAttach && admPage) window.__kbAttach(inp, admPage, null);
    inp.addEventListener('focus', function () { if (admPage) admPage.classList.add('kb-open'); });
    inp.addEventListener('blur', function () { setTimeout(kbReset, 250); });
    row.onclick = function () { if (window.openAdmPage) openAdmPage('对接', sec); inp.value = ''; };
    btn.onclick = function () {
      var code = inp.value.trim();
      if (!isAdminNow()) { msg.textContent = '只有管理员能改'; return; }
      if (code.length < 2 || code.length > 30) { msg.textContent = '暗号要 2 到 30 字'; return; }
      var client = sbRef(); if (!client) { msg.textContent = '还没连上服务器'; return; }
      btn.disabled = true; msg.textContent = '保存中…';
      client.rpc('relay_admin_set_code', { p_code: code }).then(function (r) {
        if (r.error) throw r.error;
        inp.value = ''; kbReset();
        msg.textContent = '已保存，旧暗号立刻失效。';
      }).catch(function (err) {
        msg.textContent = '保存失败：' + ((err && err.message) || '请重试');
      }).then(function () { btn.disabled = false; });
    };
    var admClose = $('admPageClose');
    if (admClose) admClose.addEventListener('click', kbReset);
    if (admPage && window.MutationObserver) {
      var wasOpen = false;
      new MutationObserver(function () {
        var open = admPage.classList.contains('open');
        if (open) wasOpen = true; else if (wasOpen) { wasOpen = false; kbReset(); }
      }).observe(admPage, { attributes: true, attributeFilter: ['class'] });
    }
  }

  function init() {
    initPicker(); initDetail(); muteBtn(); initAdminBgm(); initAdminRelay();
    /* 进门后预签名，详情打开时同步 play()，保住 iOS 手势上下文 */
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      var gate = $('gate');
      if (sbRef() && (!gate || !gate.classList.contains('open'))) {
        loadSongs(false);
        signAll(false).then(function (ok) { if (ok) { clearInterval(t); fetchMap(false); } });
      }
      if (tries > 60) clearInterval(t);
    }, 2000);
    setInterval(function () { if (signedAt) signAll(false); }, 10 * 60 * 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.__bgm = { songs: SONGS, loadSongs: loadSongs, renderPickerRows: renderPickerRows, clearSel: clearSel, stop: stopBgm, openMusicUI: openMusicUI, openVoiceUI: openVoiceUI, openPhotoUI: openPhotoUI, closeVoiceFloat: closeVoiceFloat, syncVoiceUI: syncVoiceUI };
})();
