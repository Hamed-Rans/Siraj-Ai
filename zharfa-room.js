/* Zharfa focus room — mobile-first implementation adapted from the supplied design. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const toFa = (value) => String(value).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[digit]);
  const escapeHtml = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const clampMinutes = (value) => Math.max(5, Math.min(120, Math.round(Number(value) || 25)));
  const RULER_MIN = 5;
  const RULER_MAX = 120;
  const RULER_STEP_MIN = 5;
  const TICK_PX = 24;

  const state = {
    phase: 'setup',
    sourceMode: 'today',
    customTitle: 'في رحاب المعرفة والإرادة',
    customBody: 'العِلْمُ نُورٌ يُبَدِّدُ ظَلَامَ الجَهْلِ، وَلَيْسَ تَقَلُّبُ الأَيَّامِ عَقَبَةً أَمَامَ صَاحِبِ إِرَادَةٍ صَادِقَةٍ. فالقارئ الواعي يجد في كل كتاب فرصة لبناء عقله.',
    pdfDataUrl: '',
    pasteOpen: false,
    minutes: 25,
    rhythm: 'pomodoro',
    sound: 'mute',
    customAudioName: '',
    activeTaskId: null,
    activeTaskTitle: '',
    totalSec: 25 * 60,
    leftSec: 25 * 60,
    running: false,
    timerInt: null
  };

  let audioCtx = null;
  let ambientNode = null;
  let ambientGain = null;
  let toastTimer = null;

  function todayKey() {
    if (typeof window.dateKey === 'function') return window.dateKey(new Date());
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  function getTodayTasks() {
    try {
      if (typeof window.loadPlannerNew !== 'function') return [];
      const planner = window.loadPlannerNew();
      const day = planner && planner.days && planner.days[todayKey()];
      if (!day || !Array.isArray(day.tasks)) return [];
      return day.tasks.map((task) => ({
        id: task.id,
        title: String(task.title || 'گام یادگیری'),
        min: Number(task.minutes || task.mins) || 5,
        done: !!task.done
      }));
    } catch (_) {
      return [];
    }
  }

  function showToast(message) {
    const toast = $('zharfaToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function setZharfaAmbientSound(mode) {
    state.sound = mode;
    if (ambientNode) {
      try { ambientNode.stop(); ambientNode.disconnect(); } catch (_) {}
      ambientNode = null;
    }
    if (mode === 'mute') return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const length = audioCtx.sampleRate * 3;
      const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      const samples = buffer.getChannelData(0);
      let last = 0;
      for (let index = 0; index < length; index += 1) {
        const white = Math.random() * 2 - 1;
        if (mode === 'brown') { last = (last + 0.02 * white) / 1.02; samples[index] = last * 2.2; }
        else if (mode === 'rain') samples[index] = white * 0.16 + (Math.random() > 0.996 ? white * 0.4 : 0);
        else { last = (last + 0.045 * white) / 1.045; samples[index] = last * 0.95; }
      }
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = audioCtx.createBiquadFilter();
      filter.type = mode === 'rain' ? 'bandpass' : 'lowpass';
      filter.frequency.value = mode === 'rain' ? 900 : (mode === 'brown' ? 280 : 480);
      ambientGain = audioCtx.createGain();
      ambientGain.gain.value = 0.24;
      source.connect(filter);
      filter.connect(ambientGain);
      ambientGain.connect(audioCtx.destination);
      source.start();
      ambientNode = source;
    } catch (_) {}
  }

  function getEndTimeFa(minutes) {
    const end = new Date(Date.now() + minutes * 60000);
    return toFa(`${String(end.getHours()).padStart(2, '0')}:${String(end.getMinutes()).padStart(2, '0')}`);
  }

  function getCyclesText(minutes) {
    if (state.rhythm === 'pomodoro') return `${toFa(Math.max(1, Math.round(minutes / 25)))} چرخه پومودورو`;
    return state.rhythm === 'deep' ? 'تمرکز عمیق پیوسته' : 'اجرای زنجیره‌ای';
  }

  function ensureRoot() {
    let root = $('zharfaRoot');
    if (root) return root;
    root = document.createElement('section');
    root.id = 'zharfaRoot';
    root.className = 'zharfa-screen';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'اتاق مطالعه هوشمند ژرفا');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '<div class="zh-screen-content" id="zhScreenContent"></div><div class="zh-toast" id="zharfaToast" role="status" aria-live="polite"></div>';
    root.addEventListener('click', handleRootClick);
    root.addEventListener('change', handleRootChange);
    document.body.appendChild(root);
    return root;
  }

  function openZharfaRoom(task) {
    const tasks = getTodayTasks();
    if (typeof task === 'string' && task) {
      task = tasks.find((item) => item.title === task && !item.done) || { title: task };
    }
    state.phase = 'setup';
    if (task && typeof task === 'object') {
      state.activeTaskId = task.id == null ? null : task.id;
      state.activeTaskTitle = String(task.title || '');
      state.minutes = clampMinutes(task.min || task.minutes);
      state.sourceMode = 'today';
    } else {
      state.activeTaskId = null;
      state.activeTaskTitle = '';
      state.minutes = clampMinutes(state.minutes);
      state.sourceMode = 'today';
    }
    state.totalSec = state.minutes * 60;
    state.leftSec = state.totalSec;
    state.running = false;
    clearInterval(state.timerInt);
    const root = ensureRoot();
    renderZharfaScreen();
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('study-active');
    root.getBoundingClientRect();
    requestAnimationFrame(() => root.classList.add('open'));
  }

  function closeZharfaRoom() {
    clearInterval(state.timerInt);
    state.timerInt = null;
    state.running = false;
    setZharfaAmbientSound('mute');
    const root = $('zharfaRoot');
    if (root) {
      root.classList.remove('open');
      root.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('study-active');
  }

  function setZharfaMinutes(value, scrollRuler = false) {
    state.minutes = Math.max(RULER_MIN, Math.min(RULER_MAX, Math.round(Number(value) || RULER_MIN)));
    const number = $('zhBigMinNum');
    if (number) {
      number.textContent = toFa(state.minutes);
      number.classList.add('bump');
      setTimeout(() => number.classList.remove('bump'), 150);
    }
    const eta = $('zhEtaPill');
    if (eta) eta.textContent = `پایان حدود ${getEndTimeFa(state.minutes)} · ${getCyclesText(state.minutes)}`;
    document.querySelectorAll('#zharfaRoot [data-zh-preset]').forEach((button) => button.classList.toggle('active', Number(button.dataset.zhPreset) === state.minutes));
    document.querySelectorAll('#zharfaRoot [data-tick-min]').forEach((tick) => tick.classList.toggle('active', Number(tick.dataset.tickMin) === Math.round(state.minutes / RULER_STEP_MIN) * RULER_STEP_MIN));
    if (scrollRuler) {
      const viewport = $('zhRulerViewport');
      if (viewport) viewport.scrollTo({ left: ((state.minutes - RULER_MIN) / RULER_STEP_MIN) * TICK_PX + TICK_PX / 2, behavior: 'smooth' });
    }
  }

  function initZharfaRuler() {
    const viewport = $('zhRulerViewport');
    if (!viewport) return;
    viewport.scrollLeft = ((state.minutes - RULER_MIN) / RULER_STEP_MIN) * TICK_PX + TICK_PX / 2;
    let pointerDown = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;
    let ignoreScroll = false;
    viewport.addEventListener('pointerdown', (event) => {
      pointerDown = true;
      moved = false;
      startX = event.clientX;
      startScroll = viewport.scrollLeft;
      viewport.classList.add('dragging');
      try { viewport.setPointerCapture(event.pointerId); } catch (_) {}
    });
    viewport.addEventListener('pointermove', (event) => {
      if (!pointerDown) return;
      const delta = event.clientX - startX;
      if (Math.abs(delta) > 4) moved = true;
      viewport.scrollLeft = startScroll - delta;
    });
    const endDrag = () => { pointerDown = false; viewport.classList.remove('dragging'); };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('scroll', () => {
      if (ignoreScroll) return;
      const index = (viewport.scrollLeft - TICK_PX / 2) / TICK_PX;
      const minutes = Math.max(RULER_MIN, Math.min(RULER_MAX, Math.round(RULER_MIN + index * RULER_STEP_MIN)));
      if (minutes !== state.minutes) setZharfaMinutes(minutes, false);
    }, { passive: true });
    viewport.addEventListener('click', (event) => {
      if (moved) { moved = false; return; }
      const tick = event.target.closest('[data-tick-min]');
      if (!tick) return;
      ignoreScroll = true;
      setZharfaMinutes(Number(tick.dataset.tickMin), true);
      setTimeout(() => { ignoreScroll = false; }, 320);
    });
  }

  function renderSetup() {
    const tasks = getTodayTasks();
    const doneCount = tasks.filter((task) => task.done).length;
    const firstUndone = tasks.find((task) => !task.done);
    const activeStep = state.activeTaskTitle || (firstUndone ? firstUndone.title : 'آمادهٔ مطالعه و تمرکز');
    const ticks = Array.from({ length: 24 }, (_, index) => {
      const minutes = RULER_MIN + index * RULER_STEP_MIN;
      const major = minutes % 15 === 0 || minutes === RULER_MIN;
      return `<div class="zh-tick-item${major ? ' major' : ''}${minutes === Math.round(state.minutes / RULER_STEP_MIN) * RULER_STEP_MIN ? ' active' : ''}" data-tick-min="${minutes}"><span class="zh-tick-lbl num">${major ? toFa(minutes) : ''}</span><span class="zh-tick-bar"></span></div>`;
    }).join('');
    const presets = [[10, 'مرور'], [25, 'استاندارد'], [45, 'عمیق'], [60, 'ماراتن']];
    const content = $('zhScreenContent');
    if (!content) return;
    content.innerHTML = `
      <header class="zh-topbar">
        <div class="zh-brand"><span class="zharfa-orb-core" aria-hidden="true"></span><div><div class="zh-brand-title"><strong>ژَرفا</strong><span class="zharfa-badge">اتاق مطالعه هوشمند</span></div><p>تنظیم تایمر، منبع PDF/متن و فضای تمرکز</p></div></div>
        <button class="zh-back-btn" id="btnExitZharfa" type="button">← بازگشت</button>
      </header>
      <div class="zh-scroll">
        <section class="zh-section">
          <div class="zh-sec-head"><span class="zh-sec-title">۱. منبع مطالعه (PDF یا متن)</span><span class="zh-sec-hint">${state.pdfDataUrl ? `PDF فعال: ${escapeHtml(state.customTitle)}` : `متن فعال: ${escapeHtml(state.customTitle)}`}</span></div>
          <div class="zh-source-stack">
            <button class="zh-src-card${state.sourceMode === 'today' ? ' active' : ''}" data-zh-src="today" type="button">
              <span class="zh-source-row"><strong>ادامه مسیر برنامه امروز</strong><span class="zh-status num">${toFa(tasks.length)} گام</span></span>
              <span class="zh-source-note">• ${toFa(doneCount)} از ${toFa(tasks.length)} گام انجام شده</span><span class="zh-active-step">• گام فعال: ${escapeHtml(activeStep)}</span>
            </button>
            <div class="zh-src-card${state.sourceMode === 'custom' ? ' active' : ''}" data-zh-src="custom" role="button" tabindex="0">
              <strong>بارگذاری PDF یا متن دلخواه</strong><span class="zh-source-note">انتخاب فایل PDF کتاب/جزوه یا فایل متنی (.txt/.md)</span>
              <div class="zh-upload-row"><label for="zhFileInput" class="zh-file-label">+ فایل PDF / متن</label><input id="zhFileInput" type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" /></div>
              ${state.pasteOpen ? `<div class="zh-paste-box"><input class="zh-input" id="zhPasteTitle" type="text" value="${escapeHtml(state.customTitle)}" placeholder="عنوان جزوه یا متن..." /><textarea class="zh-textarea" id="zhPasteBody" placeholder="متن مطالعه خود را اینجا بچسبانید...">${escapeHtml(state.customBody)}</textarea><div class="zh-paste-actions"><button type="button" class="zh-pill" id="btnCancelZhPaste">انصراف</button><button type="button" class="zh-pill zh-pill-gold" id="btnSaveZhPaste">ذخیره و انتخاب ✓</button></div></div>` : ''}
              <button class="zh-paste-toggle" type="button" id="btnToggleZhPaste">چسباندن متن</button>
            </div>
          </div>
        </section>
        <section class="zh-section"><div class="zh-sec-head"><span class="zh-sec-title">۲. مدت تمرکز</span><span class="zh-sec-hint">خط‌کش را بکش یا لمس کن</span></div>
          <div class="zh-timer-card">
            <div class="zh-time-hero"><div class="zh-nudge-group"><button class="zh-nudge-btn num" data-zh-delta="-5" type="button">−۵</button><button class="zh-nudge-btn num" data-zh-delta="-1" type="button">−۱</button></div>
              <div class="zh-readout-center"><div class="zh-big-min"><strong class="num" id="zhBigMinNum">${toFa(state.minutes)}</strong><span>دقیقه</span></div><span class="zh-eta-pill num" id="zhEtaPill">پایان حدود ${getEndTimeFa(state.minutes)} · ${getCyclesText(state.minutes)}</span></div>
              <div class="zh-nudge-group"><button class="zh-nudge-btn num" data-zh-delta="1" type="button">+۱</button><button class="zh-nudge-btn num" data-zh-delta="5" type="button">+۵</button></div>
            </div>
            <div class="zh-ruler-box"><div class="zh-ruler-needle" aria-hidden="true"></div><div class="zh-ruler-viewport" id="zhRulerViewport" aria-label="خط‌کش تنظیم زمان"><div class="zh-ruler-spacer"></div>${ticks}<div class="zh-ruler-spacer"></div></div></div>
            <div class="zh-presets-row">${presets.map(([minutes, tag]) => `<button type="button" class="zh-preset-pill${state.minutes === minutes ? ' active' : ''}" data-zh-preset="${minutes}"><strong class="num">${toFa(minutes)} دق</strong><span>${tag}</span></button>`).join('')}</div>
          </div>
        </section>
        <section class="zh-sub-card"><span class="zh-sec-title">ریتم مطالعه</span><div class="zh-rhythm-seg">${[['chain', 'زنجیره‌ای'], ['pomodoro', 'پومودورو'], ['deep', 'عمیق']].map(([id, label]) => `<button type="button" class="zh-rhythm-btn${state.rhythm === id ? ' active' : ''}" data-zh-rhythm="${id}">${label}</button>`).join('')}</div><span class="zh-sub-note">${state.rhythm === 'pomodoro' ? 'پومودورو · ۲۵ دقیقه تمرکز عمیق + ۵ دقیقه استراحت کوتاه' : (state.rhythm === 'deep' ? 'عمیق · غوطه‌وری کامل در متن بدون وقفه' : 'زنجیره‌ای · اجرای پیوسته‌ی گام‌های صف امروز')}</span></section>
        <section class="zh-sub-card"><span class="zh-sec-title">فضای صوتی و موسیقی</span><div class="zh-sound-grid">${[['mute', 'بی‌صدا'], ['rain', 'باران آرام'], ['brown', 'نویز قهوه‌ای'], ['library', 'کتابخانه']].map(([id, label]) => `<button type="button" class="zh-sound-chip${state.sound === id ? ' active' : ''}" data-zh-sound="${id}">${label}</button>`).join('')}<label for="zhAudioInput" class="zh-sound-chip zh-audio-label">+ ${escapeHtml(state.customAudioName || 'موسیقی دلخواه')}</label><input id="zhAudioInput" type="file" accept="audio/*" /></div></section>
        <button type="button" class="zh-start-cta" id="btnLaunchZharfaSession"><span>شروع</span><span>←</span></button>
      </div>`;
    initZharfaRuler();
  }

  function renderActive() {
    const tasks = getTodayTasks();
    const doneCount = tasks.filter((task) => task.done).length;
    const nextTask = tasks.find((task) => !task.done);
    const activeStepLabel = state.activeTaskTitle || (nextTask ? nextTask.title : 'مطالعه‌ی آزاد و مرور');
    const minutes = Math.floor(state.leftSec / 60);
    const seconds = state.leftSec % 60;
    const ratio = state.totalSec ? state.leftSec / state.totalSec : 0;
    const content = $('zhScreenContent');
    if (!content) return;
    const studySource = state.pdfDataUrl
      ? `<div class="zh-pdf-viewer"><iframe title="${escapeHtml(state.customTitle)}" src="${escapeHtml(state.pdfDataUrl)}"></iframe></div>`
      : `<p class="zh-reading-text">${escapeHtml(state.customBody)}</p>`;
    content.innerHTML = `
      <header class="zh-topbar"><div class="zh-brand"><span class="zharfa-orb-core" aria-hidden="true"></span><strong class="zh-active-brand">ژَرفا · در حال تمرکز</strong></div><button class="zh-back-btn" id="btnBackToZhSetup" type="button">تنظیمات</button></header>
      <div class="zh-scroll zh-active-scroll"><section class="zh-sub-card zh-active-source"><span class="zh-active-source-label">منبع فعال: ${escapeHtml(state.sourceMode === 'custom' ? state.customTitle : activeStepLabel)}</span>${studySource}</section>
        <section class="zh-timer-card zh-active-timer"><div class="z-timer-ring-wrap"><svg class="z-timer-svg" viewBox="0 0 156 156"><circle class="z-timer-track" cx="78" cy="78" r="68"/><circle class="z-timer-prog" id="zhActiveRing" cx="78" cy="78" r="68" style="stroke-dashoffset:${(427.25 * (1 - ratio)).toFixed(2)}"/></svg><span class="z-timer-digits num" id="zhActiveDigits">${toFa(String(minutes).padStart(2, '0'))}:${toFa(String(seconds).padStart(2, '0'))}</span></div>
          <div class="zh-active-actions"><button type="button" class="zh-start-cta" id="btnToggleZhActiveTimer">${state.running ? 'مکث تایمر' : 'ادامه تمرکز'}</button><button type="button" class="zh-finish-btn" id="btnFinishZhSession">پایان و ثبت ✓</button></div>
        </section><div class="zh-active-progress">${toFa(doneCount)} از ${toFa(tasks.length)} گام برنامه امروز انجام شده</div></div>`;
  }

  function renderZharfaScreen() {
    if (!state.phase || state.phase === 'setup') renderSetup();
    else renderActive();
  }

  function startCountdown() {
    clearInterval(state.timerInt);
    state.running = true;
    state.timerInt = setInterval(() => {
      if (state.leftSec > 0) {
        state.leftSec -= 1;
        const minutes = Math.floor(state.leftSec / 60);
        const seconds = state.leftSec % 60;
        const digits = $('zhActiveDigits');
        if (digits) digits.textContent = `${toFa(String(minutes).padStart(2, '0'))}:${toFa(String(seconds).padStart(2, '0'))}`;
        const ring = $('zhActiveRing');
        if (ring) ring.style.strokeDashoffset = (427.25 * (1 - state.leftSec / state.totalSec)).toFixed(2);
      } else finishZharfaSession();
    }, 1000);
  }

  function markTaskDone() {
    if (typeof window.loadPlannerNew !== 'function' || typeof window.savePlanner !== 'function') return;
    try {
      const planner = window.loadPlannerNew();
      const key = todayKey();
      const day = planner.days && planner.days[key];
      const tasks = day && Array.isArray(day.tasks) ? day.tasks : [];
      const target = state.activeTaskId != null
        ? tasks.find((task) => String(task.id) === String(state.activeTaskId))
        : tasks.find((task) => !task.done);
      if (!target) return;
      target.done = true;
      window.savePlanner(planner);
      if (typeof window.__refreshPlannerBarnameh === 'function') window.__refreshPlannerBarnameh();
    } catch (_) {}
  }

  function finishZharfaSession() {
    clearInterval(state.timerInt);
    state.timerInt = null;
    state.running = false;
    markTaskDone();
    closeZharfaRoom();
    showToast('نشست تمرکز ژَرفا با موفقیت ثبت شد ✨');
  }

  function handleRootChange(event) {
    const target = event.target;
    if (target.id === 'zhFileInput') {
      const file = target.files && target.files[0];
      if (!file) return;
      state.sourceMode = 'custom';
      state.customTitle = file.name.replace(/\.[^/.]+$/, '');
      state.pdfDataUrl = '';
      if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = () => {
          state.pdfDataUrl = String(reader.result || '');
          state.customBody = `فایل PDF «${file.name}» آماده‌ی مطالعه در ژرفا است.`;
          renderZharfaScreen();
          showToast(`منبع «${state.customTitle}» انتخاب شد ✓`);
        };
        reader.onerror = () => showToast('خواندن PDF ناموفق بود.');
        reader.readAsDataURL(file);
      } else {
        const reader = new FileReader();
        reader.onload = () => {
          state.customBody = String(reader.result || '');
          renderZharfaScreen();
          showToast(`منبع «${state.customTitle}» انتخاب شد ✓`);
        };
        reader.onerror = () => showToast('خواندن فایل متنی ناموفق بود.');
        reader.readAsText(file);
      }
      return;
    }
    if (target.id === 'zhAudioInput') {
      const file = target.files && target.files[0];
      if (!file) return;
      state.customAudioName = file.name.slice(0, 24);
      setZharfaAmbientSound('library');
      renderZharfaScreen();
      showToast(`موسیقی «${file.name}» انتخاب شد 🎵`);
    }
  }

  function handleRootClick(event) {
    const target = event.target;
    if (target.closest('#btnExitZharfa')) { closeZharfaRoom(); return; }
    const source = target.closest('[data-zh-src]');
    if (source && (!target.closest('button') || target.closest('button') === source) && !target.closest('label,input,textarea')) {
      state.sourceMode = source.dataset.zhSrc;
      renderZharfaScreen();
      return;
    }
    if (target.closest('#btnToggleZhPaste')) { state.pasteOpen = !state.pasteOpen; renderZharfaScreen(); return; }
    if (target.closest('#btnCancelZhPaste')) { state.pasteOpen = false; renderZharfaScreen(); return; }
    if (target.closest('#btnSaveZhPaste')) {
      const title = ($('zhPasteTitle')?.value || '').trim() || 'متن دلخواه من';
      const body = ($('zhPasteBody')?.value || '').trim();
      if (!body) { showToast('ابتدا متنی داخل کادر وارد کن.'); return; }
      state.customTitle = title;
      state.customBody = body;
      state.pdfDataUrl = '';
      state.sourceMode = 'custom';
      state.pasteOpen = false;
      renderZharfaScreen();
      showToast(`متن «${title}» ذخیره شد ✓`);
      return;
    }
    const delta = target.closest('[data-zh-delta]');
    if (delta) { setZharfaMinutes(state.minutes + Number(delta.dataset.zhDelta), true); return; }
    const preset = target.closest('[data-zh-preset]');
    if (preset) { setZharfaMinutes(Number(preset.dataset.zhPreset), true); return; }
    const rhythm = target.closest('[data-zh-rhythm]');
    if (rhythm) { state.rhythm = rhythm.dataset.zhRhythm; renderZharfaScreen(); return; }
    const sound = target.closest('[data-zh-sound]');
    if (sound) { setZharfaAmbientSound(sound.dataset.zhSound); renderZharfaScreen(); return; }
    if (target.closest('#btnLaunchZharfaSession')) {
      state.totalSec = state.minutes * 60;
      state.leftSec = state.totalSec;
      state.phase = 'active';
      state.running = true;
      renderZharfaScreen();
      startCountdown();
      return;
    }
    if (target.closest('#btnBackToZhSetup')) {
      clearInterval(state.timerInt);
      state.timerInt = null;
      state.running = false;
      state.phase = 'setup';
      renderZharfaScreen();
      return;
    }
    if (target.closest('#btnToggleZhActiveTimer')) {
      if (state.running) {
        clearInterval(state.timerInt);
        state.timerInt = null;
        state.running = false;
        renderZharfaScreen();
      } else {
        state.running = true;
        renderZharfaScreen();
        startCountdown();
      }
      return;
    }
    if (target.closest('#btnFinishZhSession')) finishZharfaSession();
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && $('zharfaRoot')?.classList.contains('open')) closeZharfaRoom();
  });

  window.__openZharfa = openZharfaRoom;
  window.__openStudy = openZharfaRoom;
  window.__openZharfaPdf = function (book) {
    if (!book || !book.data) return false;
    state.phase = 'setup';
    state.sourceMode = 'custom';
    state.customTitle = String(book.name || 'کتاب PDF').replace(/\.pdf$/i, '');
    state.customBody = `فایل PDF «${state.customTitle}» از کتابخانه انتخاب شد و آماده‌ی تمرکز در ژرفا است.`;
    state.pdfDataUrl = String(book.data);
    state.pasteOpen = false;
    openZharfaRoom(null);
    state.sourceMode = 'custom';
    renderZharfaScreen();
    return true;
  };
})();
