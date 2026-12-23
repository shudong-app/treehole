/* 树洞帖子 BGM v198（独立文件，不进单文件 index.html）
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
  var SONGS = [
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
  var byId = {}; SONGS.forEach(function (s) { byId[s.id] = s; s.path = 'bgm/' + s.id + '.mp3'; });
  var $ = function (id) { return document.getElementById(id); };
  var signedUrls = {}, signedAt = 0, mapCache = null, mapAt = 0;
  var audio = new Audio(); audio.loop = true; audio.preload = 'auto'; audio.volume = 0.45;
  var preview = new Audio(); preview.loop = true; preview.volume = 0.45;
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
    /* v198 录音浮层：与选歌浮层同几何贴发布行上方，键盘弹起不重叠；圆钮居中 */
    '#voiceBox{position:absolute;left:22px;right:22px;bottom:66px;z-index:42;background:#000;border-top:1px solid rgba(255,255,255,.08);padding:22px 0 16px;text-align:center}' +
    '#recBtn{width:76px;height:76px;font-size:14px;display:inline-flex;align-items:center;justify-content:center}' +
    '#recBtn.rec::before{content:"";width:8px;height:8px;border-radius:50%;background:#e08a7a;margin-right:6px;flex:none}' +
    '#recTime{text-align:center}' +
    '#voicePreview{display:none!important}' + /* 原生控件换自绘波形，元素本身仍作回放源 */
    '#voiceWave{display:none;align-items:center;gap:10px;margin-top:16px}' +
    '#voiceWave.open{display:flex}' +
    '#voiceWavePlay{border:0;background:none;color:#c9b183;font-size:15px;cursor:pointer;padding:6px 2px;flex:none;min-width:30px}' +
    '#voiceBars{flex:1;display:flex;align-items:center;gap:2px;height:30px;overflow:hidden}' +
    '#voiceBars i{flex:1;background:#3a352c;border-radius:1px;display:block}' +
    '#voiceBars i.on{background:#c9b183}' +
    '#voiceWaveTime{color:#8a8378;font-size:12px;flex:none;font-variant-numeric:tabular-nums;min-width:34px;text-align:right}' +
    '#voiceDel{display:none;border:0;background:none;color:#7d776d;font-size:13px;cursor:pointer;padding:10px 14px 2px;margin:0 auto}' +
    '#voiceDel.open{display:block}' +
    /* 浮层贴发布行上方：sheet 高度已被键盘模块缩到可视区，bottom 66px=发布行高58+间隙8 */
    '#bgmPicker{display:none;position:absolute;left:22px;right:22px;bottom:66px;z-index:42;background:#000;border-top:1px solid rgba(255,255,255,.08);padding:6px 0 4px;max-height:calc(100% - 176px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}' +
    '#bgmPicker.open{display:block}' +
    '#bgmPicker .bgm-row{display:flex;justify-content:space-between;align-items:center;width:100%;border:0;border-bottom:1px solid rgba(255,255,255,.06);background:none;color:#f3ead9;font-size:15px;padding:11px 2px;cursor:pointer;text-align:left}' +
    '#bgmPicker .bgm-row .bgm-mark{color:#dfc28c;font-size:13px;min-width:18px;text-align:right}' +
    '#bgmPicker .bgm-row.sel{color:#dfc28c}' +
    '#bgmPicker .bgm-none{color:#7d776d}' +
    '#bgmPicker .bgm-credit{color:#5c554b;font-size:11px;padding:10px 2px 2px}' +
    '#bgmMute{border:0;background:none;color:#7d776d;font-size:17px;cursor:pointer;padding:8px 10px;line-height:1;min-width:36px}' +
    '#bgmMute.on{color:#dfc28c}';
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
    preview.pause();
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
  function syncVoiceUI() {
    var vp = $('voicePreview'), wave = $('voiceWave'), del = $('voiceDel'), rb = $('recBtn');
    if (!vp || !wave) { syncIcons(); return; }
    var recording = !!(window.__recording && window.__recording());
    var has = !!(vp.getAttribute('src') && !recording && rb && rb.textContent === '重录');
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

  function signAll(force) {
    var client = sbRef(); if (!client) return Promise.resolve(false);
    if (!force && signedAt && Date.now() - signedAt < 50 * 60 * 1000 && Object.keys(signedUrls).length) return Promise.resolve(true);
    var paths = SONGS.map(function (s) { return s.path; });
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
      var m = {}; (r.data || []).forEach(function (row) { if (byId[row.bgm]) m[row.id] = row.bgm; });
      mapCache = m; mapAt = Date.now(); return m;
    }).catch(function () { return null; });
  }

  /* ---------- 发布面板：选歌 ---------- */
  function clearSel() {
    window.__bgmSel = null; preview.pause(); preview.removeAttribute('src');
    var btn = $('bgmBtn'); if (btn) btn.classList.remove('on');
    document.querySelectorAll('#bgmPicker .bgm-row').forEach(function (r) {
      r.classList.remove('sel'); var mk = r.querySelector('.bgm-mark'); if (mk) mk.textContent = '';
    });
  }
  function selectSong(id) {
    if (window.__bgmSel === id) { clearSel(); return; }
    window.__bgmSel = id;
    var btn = $('bgmBtn'); if (btn) btn.classList.add('on');
    document.querySelectorAll('#bgmPicker .bgm-row').forEach(function (r) {
      var on = r.dataset.bgm === id; r.classList.toggle('sel', on);
      var mk = r.querySelector('.bgm-mark'); if (mk) mk.textContent = on ? '♪' : '';
    });
    signAll(false).then(function () {
      if (window.__bgmSel !== id) return;
      var url = signedUrls[byId[id].path];
      if (url) { pauseSheetMedia(); preview.src = url; pauseRadio(); preview.play().catch(function () { scheduleResumeRadio(); }); }
    });
  }
  function initPicker() {
    var sheet = $('sheet'), voiceBox = $('voiceBox');
    if (!sheet || !voiceBox || $('bgmPicker')) return;
    initVoiceFloat();
    var picker = document.createElement('div'); picker.id = 'bgmPicker';
    picker.innerHTML = '<button type="button" class="bgm-row bgm-none" data-bgm=""><span>不配音乐</span><span class="bgm-mark"></span></button>' +
      SONGS.map(function (s) {
        return '<button type="button" class="bgm-row" data-bgm="' + s.id + '"><span>' + s.name + '</span><span class="bgm-mark"></span></button>';
      }).join('') +
      '<div class="bgm-credit">音乐 Kevin MacLeod · incompetech.com（CC BY）</div>';
    voiceBox.parentNode.insertBefore(picker, voiceBox.nextSibling);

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
      if (open) signAll(false);
      if (!open) preview.pause();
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
      if (!row.dataset.bgm) { clearSel(); picker.classList.remove('open'); return; }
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
        preview.pause(); picker.classList.remove('open'); pauseSheetMedia();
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
    var url = signedUrls[byId[curSongId].path];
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

  function init() {
    initPicker(); initDetail(); muteBtn();
    /* 进门后预签名，详情打开时同步 play()，保住 iOS 手势上下文 */
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      var gate = $('gate');
      if (sbRef() && (!gate || !gate.classList.contains('open'))) {
        signAll(false).then(function (ok) { if (ok) { clearInterval(t); fetchMap(false); } });
      }
      if (tries > 60) clearInterval(t);
    }, 2000);
    setInterval(function () { if (signedAt) signAll(false); }, 10 * 60 * 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.__bgm = { songs: SONGS, clearSel: clearSel, stop: stopBgm, openMusicUI: openMusicUI, openVoiceUI: openVoiceUI, openPhotoUI: openPhotoUI, closeVoiceFloat: closeVoiceFloat, syncVoiceUI: syncVoiceUI };
})();
