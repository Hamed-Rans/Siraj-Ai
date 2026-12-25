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

  const FLASHCARDS_KEY = 'zharfa-flashcards-v1';
  function loadFlashcards() {
    try {
      const cards = JSON.parse(localStorage.getItem(FLASHCARDS_KEY) || '[]');
      return Array.isArray(cards) ? cards.filter((card) => card && typeof card.text === 'string').slice(0, 500) : [];
    } catch (_) { return []; }
  }
  function saveFlashcards() {
    try { localStorage.setItem(FLASHCARDS_KEY, JSON.stringify(state.flashcards)); }
    catch (_) { showToast('ذخیره‌ی فلش‌کارت ممکن نشد.'); }
  }

  const state = {
    phase: 'setup',
    sourceMode: 'today',
    customTitle: 'مطالعه‌ی آزاد',
    customBody: '',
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
    timerInt: null,
    theme: 'lapis',
    fontSize: 20,
    lineHeight: 2.15,
    spotlight: false,
    readerSheet: '',
    islandExpanded: false,
    volume: 0.24,
    bookmarks: [],
    flashcards: loadFlashcards(),
    flippedFlashcards: [],
    selectedText: '',
    selectionVisible: false,
    sirajContext: '',
    sirajQuestion: '',
    sirajAnswer: '',
    sirajLoading: false,
    sirajFlashcardId: null,
    sirajFlashcardSaved: false,
    lastReaderScroll: 0,
    focusedParagraph: 0,
    wordQuery: '',
    customAudioUrl: '',
    customAudio: null,
    desktopAsstOpen: false,
    desktopAsstTab: 'chat',
    desktopLibOpen: false,
    desktopQuickOpen: false,
    desktopAudioOpen: false,
    desktopChatLoading: false,
    desktopChatMessages: [
      { role: 'ai', text: 'سلام! من هوش مصنوعی سراج در ژَرفا هستم. درباره متن یا PDF بازشده بپرس یا واژه‌ای را در نوار بالا جستجو کن.' }
    ]
  };

  function isDesktopZharfa() {
    return !!(window.matchMedia && window.matchMedia('(min-width: 760px)').matches);
  }

  function getActiveModelLabel() {
    try {
      const cfg = typeof window.getCurrentModelConfig === 'function' ? window.getCurrentModelConfig() : null;
      return (cfg && cfg.name) ? cfg.name : 'سراج';
    } catch (_) { return 'سراج'; }
  }

  function toggleTodayTaskById(taskId) {
    if (typeof window.loadPlannerNew !== 'function' || typeof window.savePlanner !== 'function') return;
    try {
      const planner = window.loadPlannerNew();
      const key = todayKey();
      const day = planner.days && planner.days[key];
      const tasks = day && Array.isArray(day.tasks) ? day.tasks : [];
      const target = tasks.find((t) => String(t.id) === String(taskId));
      if (!target) return;
      target.done = !target.done;
      window.savePlanner(planner);
      if (typeof window.__refreshPlannerBarnameh === 'function') window.__refreshPlannerBarnameh();
    } catch (_) {}
  }

  let pdfJsPromise = null;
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

  async function extractPdfText(file) {
    if (!pdfJsPromise) {
      pdfJsPromise = import(new URL('assets/pdfjs/pdf.min.mjs?v=4.10.38', document.baseURI).href);
    }
    const pdfjs = await pdfJsPromise;
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('assets/pdfjs/pdf.worker.min.mjs?v=4.10.38', document.baseURI).href;
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      cMapUrl: new URL('assets/pdfjs/cmaps/', document.baseURI).href,
      cMapPacked: true,
      standardFontDataUrl: new URL('assets/pdfjs/standard_fonts/', document.baseURI).href
    });
    let pdf;
    try {
      pdf = await loadingTask.promise;
      const pages = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const lines = [];
        let line = '';
        for (const item of content.items) {
          if (!item.str) continue;
          line += item.str;
          if (item.hasEOL) { lines.push(line.trim()); line = ''; }
          else line += ' ';
        }
        if (line.trim()) lines.push(line.trim());
        const pageText = lines.join('\n').replace(/[ \t]+/g, ' ').trim();
        if (pageText) pages.push(pageText);
      }
      return pages.join('\n\n').trim();
    } finally {
      if (pdf) await pdf.destroy();
      else await loadingTask.destroy();
    }
  }

  function setZharfaAmbientSound(mode) {
    state.sound = mode;
    if (ambientNode) {
      try { ambientNode.stop(); ambientNode.disconnect(); } catch (_) {}
      ambientNode = null;
    }
    if (state.customAudio) { state.customAudio.pause(); state.customAudio.currentTime = 0; }
    if (mode === 'mute') return;
    if (mode === 'library' && state.customAudio) {
      state.customAudio.volume = state.volume;
      state.customAudio.play().catch(() => showToast('برای پخش موسیقی، یک‌بار صفحه را لمس کن.'));
      return;
    }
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
      ambientGain.gain.value = state.volume;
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
    root.addEventListener('input', handleRootInput);
    root.addEventListener('scroll', handleRootScroll, true);
    document.body.appendChild(root);
    return root;
  }

  function openZharfaRoom(task) {
    const tasks = getTodayTasks();
    if (typeof task === 'string' && task) {
      task = tasks.find((item) => item.title === task && !item.done) || { title: task };
    }
    state.phase = 'setup';
    state.readerSheet = '';
    state.islandExpanded = false;
    state.pasteOpen = false;
    state.bookmarks = [];
    state.focusedParagraph = 0;
    state.wordQuery = '';
    state.selectedText = '';
    state.selectionVisible = false;
    state.lastReaderScroll = 0;
    state.flippedFlashcards = [];
    state.sirajContext = '';
    state.sirajQuestion = '';
    state.sirajAnswer = '';
    state.sirajLoading = false;
    state.sirajFlashcardId = null;
    state.sirajFlashcardSaved = false;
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
    const previousReader = $('zhReaderScroll');
    if (previousReader) previousReader.scrollTop = 0;
    root.classList.remove('reader-scrolled-down');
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
    state.readerSheet = '';
    state.islandExpanded = false;
    state.selectionVisible = false;
    $('zharfaRoot')?.classList.remove('reader-scrolled-down');
    setZharfaAmbientSound('mute');
    const root = $('zharfaRoot');
    if (root) {
      root.classList.remove('open', 'reader-scrolled-down', 'has-reader-sheet');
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
    const content = $('zhScreenContent');
    if (!content) return;
    const previousScrollTop = content.querySelector('.zh-scroll')?.scrollTop || 0;
    const tasks = getTodayTasks();
    const doneCount = tasks.filter((task) => task.done).length;
    const ticks = Array.from({ length: 24 }, (_, index) => {
      const minutes = RULER_MIN + index * RULER_STEP_MIN;
      const major = minutes % 15 === 0 || minutes === RULER_MIN;
      return `<div class="zh-tick-item${major ? ' major' : ''}${minutes === Math.round(state.minutes / RULER_STEP_MIN) * RULER_STEP_MIN ? ' active' : ''}" data-tick-min="${minutes}"><span class="zh-tick-lbl num">${major ? toFa(minutes) : ''}</span><span class="zh-tick-bar"></span></div>`;
    }).join('');
    const presets = [[10, 'مرور'], [25, 'استاندارد'], [45, 'عمیق'], [60, 'ماراتن']];
    content.innerHTML = `
      <header class="zh-topbar">
        <div class="zh-brand"><span class="zharfa-orb-core" aria-hidden="true"></span><div><div class="zh-brand-title"><strong>ژَرفا</strong><span class="zharfa-badge">اتاق مطالعه هوشمند</span></div><p>تنظیم تایمر، منبع PDF/متن و فضای تمرکز</p></div></div>
        <button class="zh-back-btn" id="btnExitZharfa" type="button">← بازگشت</button>
      </header>
      <div class="zh-scroll">
        <section class="zh-section">
          <div class="zh-sec-head"><span class="zh-sec-title">مسیر مطالعه</span></div>
          <div class="zh-source-stack">
            <button class="zh-src-card${state.sourceMode === 'today' ? ' active' : ''}" data-zh-src="today" type="button">
              <span class="zh-source-row"><strong>ادامه‌ی مسیر برنامه‌ی امروز</strong><span class="zh-status num">${toFa(tasks.length)} گام</span></span>
              <span class="zh-source-note">${toFa(doneCount)} از ${toFa(tasks.length)} کار انجام شده</span>
            </button>
            <button class="zh-src-card zh-free-study${state.sourceMode === 'custom' ? ' active' : ''}" data-zh-src="custom" type="button">
              <strong>مطالعه‌ی آزاد</strong><span class="zh-source-note">مطالعه با هدف و منبعی که خودت انتخاب می‌کنی</span>
            </button>
          </div>
        </section>
        <section class="zh-section"><div class="zh-sec-head"><span class="zh-sec-title">مدت تمرکز</span><span class="zh-sec-hint">خط‌کش را بکش یا لمس کن</span></div>
          <div class="zh-timer-card">
            <div class="zh-time-hero">
              <div class="zh-readout-center"><div class="zh-big-min"><strong class="num" id="zhBigMinNum">${toFa(state.minutes)}</strong><span>دقیقه</span></div><span class="zh-eta-pill num" id="zhEtaPill">پایان حدود ${getEndTimeFa(state.minutes)} · ${getCyclesText(state.minutes)}</span></div>
            </div>
            <div class="zh-ruler-box"><div class="zh-ruler-needle" aria-hidden="true"></div><div class="zh-ruler-viewport" id="zhRulerViewport" aria-label="خط‌کش تنظیم زمان"><div class="zh-ruler-spacer"></div>${ticks}<div class="zh-ruler-spacer"></div></div></div>
            <div class="zh-presets-row">${presets.map(([minutes, tag]) => `<button type="button" class="zh-preset-pill${state.minutes === minutes ? ' active' : ''}" data-zh-preset="${minutes}"><strong class="num">${toFa(minutes)} دق</strong><span>${tag}</span></button>`).join('')}</div>
          </div>
        </section>
        <section class="zh-sub-card"><span class="zh-sec-title">ریتم مطالعه</span><div class="zh-rhythm-seg">${[['chain', 'زنجیره‌ای'], ['pomodoro', 'پومودورو'], ['deep', 'عمیق']].map(([id, label]) => `<button type="button" class="zh-rhythm-btn${state.rhythm === id ? ' active' : ''}" data-zh-rhythm="${id}">${label}</button>`).join('')}</div><span class="zh-sub-note">${state.rhythm === 'pomodoro' ? 'پومودورو · ۲۵ دقیقه تمرکز عمیق + ۵ دقیقه استراحت کوتاه' : (state.rhythm === 'deep' ? 'عمیق · غوطه‌وری کامل در متن بدون وقفه' : 'زنجیره‌ای · اجرای پیوسته‌ی گام‌های صف امروز')}</span></section>
        <section class="zh-sub-card"><span class="zh-sec-title">فضای صوتی و موسیقی</span><div class="zh-sound-grid">${[['mute', 'بی‌صدا'], ['rain', 'باران آرام'], ['brown', 'نویز قهوه‌ای'], ['library', 'کتابخانه']].map(([id, label]) => `<button type="button" class="zh-sound-chip${state.sound === id ? ' active' : ''}" data-zh-sound="${id}">${label}</button>`).join('')}<label for="zhAudioInput" class="zh-sound-chip zh-audio-label">+ ${escapeHtml(state.customAudioName || 'موسیقی دلخواه')}</label><input id="zhAudioInput" type="file" accept="audio/*" /></div></section>
        <button type="button" class="zh-start-cta" id="btnLaunchZharfaSession"><span>شروع</span><span>←</span></button>
      </div>`;
    const scrollArea = content.querySelector('.zh-scroll');
    if (scrollArea) scrollArea.scrollTop = previousScrollTop;
    initZharfaRuler();
  }

  function getReaderParagraphs() {
    const text = String(state.customBody || '').trim();
    return text.split(/\n\s*\n|\n/).map((part) => part.trim()).filter(Boolean);
  }

  function getReaderPercent() {
    const reader = $('zhReaderScroll');
    if (!reader) return 0;
    const max = Math.max(1, reader.scrollHeight - reader.clientHeight);
    return Math.max(0, Math.min(100, Math.round(reader.scrollTop / max * 100)));
  }

  function updateReaderChrome() {
    const minutes = Math.floor(state.leftSec / 60);
    const seconds = state.leftSec % 60;
    const time = `${toFa(String(minutes).padStart(2, '0'))}:${toFa(String(seconds).padStart(2, '0'))}`;
    document.querySelectorAll('#zharfaRoot [data-zh-reader-time]').forEach((node) => { node.textContent = time; });
    document.querySelectorAll('#zharfaRoot [data-zh-reader-state]').forEach((node) => { node.textContent = state.running ? 'تمرکز فعال' : 'مکث'; });
    const percent = Math.max(0, Math.min(100, Math.round((1 - state.leftSec / Math.max(1, state.totalSec)) * 100)));
    const fill = $('zhReaderTimerProgress');
    if (fill) fill.style.width = `${percent}%`;
    const readPercent = getReaderPercent();
    const readFill = $('zhReaderReadProgress');
    const readLabel = $('zhReaderReadLabel');
    if (readFill) readFill.style.width = `${readPercent}%`;
    if (readLabel) readLabel.textContent = `${toFa(readPercent)}٪ خوانده شده`;
    const trigger = $('zhReaderIslandToggle');
    if (trigger) trigger.setAttribute('aria-expanded', String(state.islandExpanded));
    const island = $('zhReaderIsland');
    if (island) island.classList.toggle('expanded', state.islandExpanded);
    const pulse = $('zhReaderPulse');
    if (pulse) pulse.classList.toggle('running', state.running);
  }

  function getReaderSheetMarkup(paragraphs, title) {
    if (!state.readerSheet) return '';
    const tasks = getTodayTasks();
    const taskCards = tasks.length ? tasks.map((task,index) => `<button type="button" class="zh-reader-task-card${String(task.id) === String(state.activeTaskId) ? ' selected' : ''}${task.done ? ' done' : ''}" data-zh-reader-task="${index}"><span class="zh-reader-task-check">${task.done ? '✓' : toFa('•')}</span><span class="zh-reader-task-copy"><strong>${escapeHtml(task.title)}</strong><small>${toFa(task.min)} دقیقه${task.done ? ' · انجام‌شده' : ''}</small></span></button>`).join('') : '<p class="zh-reader-sheet-note">برای امروز کاری در برنامه ثبت نشده است.</p>';
    let titleText = 'ابزار مطالعه';
    let body = '';
    if (state.readerSheet === 'settings') {
      titleText = 'ظاهر و تنظیمات خوانش';
      body = `<div class="zh-reader-theme-grid">${[['lapis','لاجوردی'],['cream','استخوانی'],['sepia','شبانه'],['oled','OLED']].map(([theme,label]) => `<button type="button" class="zh-reader-theme${state.theme === theme ? ' active' : ''}" data-zh-theme="${theme}"><i class="zh-theme-dot ${theme}"></i>${label}</button>`).join('')}</div>
        <div class="zh-reader-control"><strong>اندازه‌ی قلم</strong><div class="zh-reader-control-actions"><button type="button" data-zh-font="-1" aria-label="کوچک‌تر">−</button><span>${toFa(state.fontSize)}</span><button type="button" data-zh-font="1" aria-label="بزرگ‌تر">+</button></div></div>
        <div class="zh-reader-control"><strong>فاصله‌ی خطوط</strong><div class="zh-reader-segments">${[[1.8,'فشرده'],[2.15,'متعادل'],[2.45,'باز']].map(([value,label]) => `<button type="button" class="${state.lineHeight === value ? 'active' : ''}" data-zh-line-height="${value}">${label}</button>`).join('')}</div></div>
        <button type="button" class="zh-reader-toggle${state.spotlight ? ' active' : ''}" data-zh-spotlight="1"><span>تمرکز روی بند خوانده‌شده</span><i></i></button>
        <button type="button" class="zh-reader-word-action" data-zh-sheet="word"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><span>واژه‌یاب متن</span></button>`;
    } else if (state.readerSheet === 'program') {
      titleText = 'برنامه‌ی مطالعه';
      body = state.sourceMode === 'today'
        ? `<div class="zh-reader-task-list">${taskCards}</div>`
        : `<div class="zh-reader-program-choices"><button type="button" class="zh-reader-program-choice" data-zh-reader-use-plan="1"><span class="zh-program-icon">▤</span><strong>استفاده از برنامه‌ی امروز</strong><small>دیدن و انتخاب کارهای برنامه‌ریزی‌شده</small></button><button type="button" class="zh-reader-program-choice" data-zh-reader-goal="1"><span class="zh-program-icon">＋</span><strong>افزودن هدف خودم</strong><small>ساختن هدف یا انتخاب منبع دلخواه</small></button></div>`;
    } else if (state.readerSheet === 'programTasks') {
      titleText = 'کارهای برنامه‌ی امروز';
      body = `<button type="button" class="zh-reader-back-link" data-zh-reader-back-program="1">← بازگشت به برنامه</button><div class="zh-reader-task-list">${taskCards}</div>`;
    } else if (state.readerSheet === 'goal') {
      titleText = 'افزودن هدف خودم';
      body = `<div class="zh-paste-box"><input class="zh-input" id="zhPasteTitle" type="text" value="${escapeHtml(state.customTitle)}" placeholder="عنوان هدف یا متن..." /><textarea class="zh-textarea" id="zhPasteBody" placeholder="هدف یا متن مطالعه‌ات را اینجا بنویس...">${escapeHtml(state.customBody)}</textarea><div class="zh-upload-row"><label for="zhFileInput" class="zh-file-label">انتخاب PDF / متن</label><input id="zhFileInput" type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" /></div><div class="zh-paste-actions"><button type="button" class="zh-pill zh-pill-gold" id="btnSaveZhPaste">ذخیره‌ی هدف ✓</button></div></div>`;
    } else if (state.readerSheet === 'word') {
      titleText = 'واژه‌یاب متن';
      body = state.pdfDataUrl ? '<p class="zh-reader-sheet-note">جست‌وجوی واژه برای متن‌های واردشده فعال است؛ متن داخل PDF در این نسخه قابل جست‌وجوی داخلی نیست.</p>' : `<input class="zh-word-input" id="zhWordQuery" type="search" value="${escapeHtml(state.wordQuery)}" placeholder="واژه یا عبارت را بنویس…" autocomplete="off" /><div class="zh-word-results" id="zhWordResults"><p class="zh-reader-sheet-note">${state.wordQuery ? 'در حال جست‌وجو…' : 'برای پیدا کردن محل واژه در متن، جست‌وجو را شروع کن.'}</p></div>`;
    } else if (state.readerSheet === 'siraj') {
      titleText = 'همراه مطالعه‌ی سراج';
      body = `<div class="zh-reader-siraj-mark">✦</div>${state.sirajContext ? `<blockquote class="zh-reader-context">${escapeHtml(state.sirajContext)}</blockquote>` : ''}<textarea class="zh-siraj-question" id="zhSirajQuestion" placeholder="درباره‌ی متن یا واژه‌ای بپرس...">${escapeHtml(state.sirajQuestion)}</textarea><button type="button" class="zh-siraj-send" id="btnSendSirajQuestion"${state.sirajLoading ? ' disabled' : ''}>${state.sirajLoading ? 'سراج در حال پاسخ‌گویی…' : 'پرسیدن از سراج'}</button>${state.sirajLoading ? '<div class="zh-siraj-loading"><i></i><i></i><i></i></div>' : state.sirajAnswer ? `<div class="zh-siraj-answer">${escapeHtml(state.sirajAnswer)}${state.sirajFlashcardSaved ? '<small>معنی به فلش‌کارت اضافه شد.</small>' : ''}</div>` : '<p class="zh-reader-sheet-note">سراج با توجه به متن انتخاب‌شده و زمینه‌ی مطالعه پاسخ می‌دهد.</p>'}`;
    } else if (state.readerSheet === 'flashcards') {
      titleText = `فلش‌کارت‌ها · ${toFa(state.flashcards.length)}`;
      body = state.flashcards.length ? `<div class="zh-flashcard-list">${state.flashcards.map((card) => { const id = String(card.id || ''); const flipped = state.flippedFlashcards.includes(id); return `<article class="zh-flashcard-item"><button type="button" class="zh-flashcard${flipped ? ' flipped' : ''}" data-zh-flashcard-flip="${escapeHtml(id)}" aria-label="برگرداندن کارت"><span class="zh-flashcard-inner"><span class="zh-flashcard-face front"><small>روی کارت · لمس برای برگرداندن</small><strong>${escapeHtml(card.text)}</strong></span><span class="zh-flashcard-face back"><small>معنی از سراج</small><strong>${escapeHtml(card.meaning || 'برای دریافت معنی، از سراج بپرس.')}</strong></span></span></button><div class="zh-flashcard-actions"><button type="button" data-zh-ask-flashcard="${escapeHtml(id)}">${card.meaning ? 'پرسیدن دوباره از سراج' : 'پرسیدن معنی از سراج'}</button><button type="button" class="remove" data-zh-remove-flashcard="${escapeHtml(id)}" aria-label="حذف فلش‌کارت">×</button></div></article>`; }).join('')}</div>` : '<div class="zh-reader-sheet-note">هنوز فلش‌کارتی نداری. یک عبارت را در متن انتخاب کن و «افزودن به فلش‌کارت» را بزن.</div>';
    } else {
      titleText = 'نشانک‌های این نشست';
      const marks = state.bookmarks;
      body = marks.length ? `<div class="zh-reader-outline">${marks.map((item,index) => `<button type="button" data-zh-scroll-to="${item.index}"><span>★</span>${escapeHtml(item.text.slice(0,90))}${item.text.length > 90 ? '…' : ''}</button>`).join('')}</div>` : '<div class="zh-reader-sheet-note">هنوز نشانکی ذخیره نشده.</div>';
    }
    return `<div class="zh-reader-scrim" data-zh-close-sheet="1"></div><section class="zh-reader-sheet" role="dialog" aria-modal="true"><div class="zh-reader-sheet-handle"></div><header><strong>${titleText}</strong><button type="button" aria-label="بستن" data-zh-close-sheet="1">×</button></header><div class="zh-reader-sheet-body">${body}</div></section>`;
  }

  function renderActive() {
    const content = $('zhScreenContent');
    if (!content) return;
    const oldScrollTop = $('zhReaderScroll')?.scrollTop || 0;
    const title = state.activeTaskTitle || state.customTitle || 'مطالعه‌ی ژَرفا';
    const paragraphs = getReaderParagraphs();
    const ratio = state.totalSec ? state.leftSec / state.totalSec : 0;
    const readView = state.pdfDataUrl
      ? `<div class="zh-reader-pdf"><iframe title="${escapeHtml(title)}" src="${escapeHtml(state.pdfDataUrl)}"></iframe></div>`
      : paragraphs.length
        ? `<div class="zh-reader-prose${state.spotlight ? ' spotlight-on' : ''}" style="--zh-reader-size:${state.fontSize}px;--zh-reader-line:${state.lineHeight}">${paragraphs.map((text,index) => `<p class="zh-reader-paragraph${state.spotlight && index === state.focusedParagraph ? ' is-focused' : ''}" id="zhReaderPara${index}" data-zh-paragraph="${index}"><button type="button" class="zh-reader-bookmark${state.bookmarks.some((item) => item.index === index) ? ' saved' : ''}" data-zh-bookmark="${index}" aria-label="نشانک‌گذاری بند" title="نشانک‌گذاری">☆</button>${escapeHtml(text)}</p>`).join('')}</div>`
        : `<section class="zh-reader-empty"><p>برای شروع، یک PDF بارگذاری کن یا متن آن را استخراج کن.</p><div class="zh-reader-empty-actions"><label class="zh-reader-empty-action" for="zhReaderUploadPdf"><svg viewBox="0 0 24 24"><path d="M12 16V4m0 0L7 9m5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></svg>بارگذاری PDF</label><input class="zh-reader-file-input" id="zhReaderUploadPdf" type="file" accept=".pdf,application/pdf"><label class="zh-reader-empty-action extract" for="zhReaderExtractPdf"><svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6"/></svg>استخراج متن از PDF</label><input class="zh-reader-file-input" id="zhReaderExtractPdf" type="file" accept=".pdf,application/pdf"></div></section>`;
    content.innerHTML = `
      <div class="zh-reader-hairline"><span id="zhReaderTimerProgress" style="width:${Math.round((1-ratio)*100)}%"></span></div>
      <header class="zh-reader-topbar">
        <button type="button" class="zh-reader-circle" data-zh-sheet="settings" aria-label="تنظیمات خوانش"><svg class="zh-reader-gear" viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.07-.94l2.03-1.58-1.92-3.32-2.39.96a7.28 7.28 0 0 0-1.63-.94L14.86 3.5h-3.84l-.36 2.51a7.28 7.28 0 0 0-1.63.94l-2.39-.96-1.92 3.32 2.03 1.58a7.48 7.48 0 0 0 0 1.88l-2.03 1.58 1.92 3.32 2.39-.96c.5.39 1.05.71 1.63.94l.36 2.51h3.84l.36-2.51a7.28 7.28 0 0 0 1.63-.94l2.39.96 1.92-3.32-2.02-1.59Z"/><circle cx="12" cy="12" r="3"/></svg></button>
        <div class="zh-reader-island-anchor">
          <div class="zh-reader-island${state.islandExpanded ? ' expanded' : ''}" id="zhReaderIsland">
            <button type="button" class="zh-reader-island-pill" id="zhReaderIslandToggle" aria-expanded="${state.islandExpanded}"><span class="zh-reader-pulse${state.running ? ' running' : ''}" id="zhReaderPulse"></span><span class="num" data-zh-reader-time>${toFa(String(Math.floor(state.leftSec / 60)).padStart(2,'0'))}:${toFa(String(state.leftSec % 60).padStart(2,'0'))}</span><span data-zh-reader-state>${state.running ? 'تمرکز فعال' : 'مکث'}</span><span class="zh-reader-eq" aria-hidden="true"><i></i><i></i><i></i></span></button>
            <div class="zh-reader-island-body">
              <div class="zh-reader-island-actions"><button type="button" class="${state.running ? 'active' : ''}" id="btnToggleZhActiveTimer">${state.running ? '⏸ مکث' : '▶ ادامه'}</button><button type="button" id="btnZhAddFive">+۵ دقیقه</button><button type="button" id="btnZhResetTimer" aria-label="بازنشانی">↺</button></div>
              <div class="zh-reader-sounds">${[['mute','بی‌صدا'],['rain','باران'],['brown','نویز'],['library','محیط']].map(([mode,label]) => `<button type="button" class="${state.sound === mode ? 'active' : ''}" data-zh-sound="${mode}">${label}</button>`).join('')}</div>
              <label class="zh-reader-volume"><span>صدا</span><input type="range" id="zhReaderVolume" min="0" max="1" step="0.05" value="${state.volume}"><span id="zhReaderVolumeLabel">${toFa(Math.round(state.volume * 100))}٪</span></label>
            </div>
          </div>
        </div>
        <button type="button" class="zh-reader-circle" id="btnExitZharfa" aria-label="بازگشت"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button>
      </header>
      <main class="zh-reader-scroll" id="zhReaderScroll">
        <article class="zh-reader-article" dir="auto">
          <div class="zh-reader-kicker"><span>${escapeHtml(state.activeTaskTitle ? 'گام مطالعه‌ی امروز' : 'نشست تمرکز ژَرفا')}</span><span class="num" id="zhReaderReadLabel">۰٪ خوانده شده</span></div>
          <h1>${escapeHtml(title)}</h1><div class="zh-reader-rule"></div>
          ${readView}
          ${paragraphs.length ? `<footer class="zh-reader-endnote"><span>با نشانک‌ها نکته‌های مهم را نگه دار</span><span>${toFa(paragraphs.length)} بند</span></footer>` : ''}
        </article>
      </main>
      <div class="zh-selection-actions${state.selectionVisible ? ' visible' : ''}" id="zhSelectionActions" role="toolbar" aria-label="اقدام برای متن انتخاب‌شده"><button type="button" data-zh-selection-ask="1">پرسیدن از سراج</button><button type="button" data-zh-selection-flashcard="1">افزودن به فلش‌کارت</button></div>
      <div class="zh-reader-dock-wrap"><nav class="zh-reader-dock" aria-label="ابزارهای مطالعه">
        <button type="button" data-zh-sheet="program"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.3 17.2C11.2 15.6 10.6 11.4 13.2 9.4C14.6 8.3 16 7.5 16.8 6.8"/><circle cx="6.6" cy="18.2" r="2.1"/><circle cx="17.8" cy="5.8" r="2.1" fill="currentColor" stroke="none"/><path d="M7.8 5.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" fill="currentColor" stroke="none"/></svg><span>برنامه</span></button>
        <button type="button" class="siraj" data-zh-sheet="siraj"><span>✦</span><span>سراج</span></button>
        <button type="button" data-zh-sheet="flashcards"><svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M8 8h8M8 12h6M3 7v13a2 2 0 0 0 2 2h11"/></svg><span>فلش‌کارت</span>${state.flashcards.length ? `<b>${toFa(state.flashcards.length)}</b>` : ''}</button>
        <button type="button" class="finish" id="btnFinishZhSession"><svg viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg><span>پایان</span></button>
      </nav></div>
      ${getReaderSheetMarkup(paragraphs,title)}`;
    const reader = $('zhReaderScroll');
    if (reader) reader.scrollTop = oldScrollTop;
    const selectionToolbar = $('zhSelectionActions');
    if (selectionToolbar && !state.selectionVisible) selectionToolbar.classList.remove('visible');
    const root = $('zharfaRoot');
    if (root) root.dataset.theme = state.theme;
    if (state.readerSheet) root?.classList.add('has-reader-sheet');
    else root?.classList.remove('has-reader-sheet');
    updateReaderChrome();
  }

  function renderDesktopSetup() {
    const content = $('zhScreenContent');
    if (!content) return;
    const tasks = getTodayTasks();
    const doneCount = tasks.filter((task) => task.done).length;
    const activeTask = tasks.find((t) => !t.done);
    const ticks = Array.from({ length: 24 }, (_, index) => {
      const minutes = RULER_MIN + index * RULER_STEP_MIN;
      const major = minutes % 15 === 0 || minutes === RULER_MIN;
      return `<div class="zh-tick-item${major ? ' major' : ''}${minutes === Math.round(state.minutes / RULER_STEP_MIN) * RULER_STEP_MIN ? ' active' : ''}" data-tick-min="${minutes}"><span class="zh-tick-lbl num">${major ? toFa(minutes) : ''}</span><span class="zh-tick-bar"></span></div>`;
    }).join('');
    const presets = [[10, 'مرور'], [25, 'استاندارد'], [45, 'عمیق'], [60, 'ماراتن']];

    content.innerHTML = `
      <div class="zhd-setup-wrap">
        <div class="zhd-setup-card">
          <div class="zhd-setup-head">
            <div class="zh-brand">
              <span class="zharfa-orb-core" aria-hidden="true"></span>
              <div>
                <div class="zh-brand-title"><strong>ژَرفا</strong><span class="zharfa-badge">اتاق مطالعه هوشمند</span></div>
                <p>تنظیم تایمر، منبع PDF/متن و فضای تمرکز</p>
              </div>
            </div>
            <button class="zhd-pill-btn" id="btnExitZharfa" type="button">← بازگشت</button>
          </div>

          <section>
            <div class="zh-sec-head"><span class="zh-sec-title">۱. منبع مطالعه</span><span class="zh-sec-hint">${escapeHtml(state.pdfDataUrl ? `PDF: ${state.customTitle}` : (state.customBody ? state.customTitle : 'آماده انتخاب منبع'))}</span></div>
            <div class="zhd-setup-sources">
              <div class="zh-src-card${state.sourceMode === 'custom' ? ' active' : ''}" data-zh-src="custom" role="button" tabindex="0">
                <div>
                  <strong style="font-size:13.5px;display:block;margin-bottom:4px;">بارگذاری PDF یا متن دلخواه</strong>
                  <span class="zh-source-note">انتخاب فایل PDF/TXT یا چسباندن متن عربی و فارسی</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <label class="zhd-pill-btn copper" for="zhFileInput" style="height:29px;font-size:11px;padding:0 10px;cursor:pointer;">+ فایل PDF / متن</label>
                  <input id="zhFileInput" type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" style="display:none;" />
                  <button class="zhd-pill-btn" id="btnToggleZhPaste" type="button" style="height:29px;font-size:11px;padding:0 10px;">چسباندن متن</button>
                </div>
              </div>

              <button class="zh-src-card${state.sourceMode === 'today' ? ' active' : ''}" data-zh-src="today" type="button">
                <span class="zh-source-row"><strong>ادامه‌ی مسیر برنامه‌ی امروز</strong><span class="zh-status num">${toFa(tasks.length)} گام</span></span>
                <span class="zh-source-note">${tasks.length ? `${toFa(doneCount)} از ${toFa(tasks.length)} کار انجام شده` : 'فعلاً گامی در صف امروز ثبت نشده'}</span>
                <span style="font-size:11px;color:#E8B878;font-weight:700;">● ${escapeHtml(activeTask ? `گام بعدی: ${activeTask.title}` : 'تمرکز آزاد ژَرفا')}</span>
              </button>
            </div>
            ${state.pasteOpen ? `
              <div class="zh-paste-box" style="margin-top:10px;">
                <input class="zh-input" id="zhPasteTitle" type="text" value="${escapeHtml(state.customTitle)}" placeholder="عنوان متن..." />
                <textarea class="zh-textarea" id="zhPasteBody" placeholder="متن عربی یا فارسی خود را اینجا بچسبانید...">${escapeHtml(state.customBody)}</textarea>
                <div class="zh-paste-actions">
                  <button type="button" class="zhd-pill-btn" id="btnCancelZhPaste">انصراف</button>
                  <button type="button" class="zhd-btn-copper" id="btnSaveZhPaste" style="height:34px;font-size:12px;">ذخیره و انتخاب ✓</button>
                </div>
              </div>
            ` : ''}
          </section>

          <section>
            <div class="zh-sec-head"><span class="zh-sec-title">۲. مدت تمرکز</span><span class="zh-sec-hint">خط‌کش را بکش یا لمس کن</span></div>
            <div class="zh-timer-card">
              <div class="zh-time-hero">
                <div class="zh-readout-center">
                  <div class="zh-big-min"><strong class="num" id="zhBigMinNum">${toFa(state.minutes)}</strong><span>دقیقه</span></div>
                  <span class="zh-eta-pill num" id="zhEtaPill">پایان حدود ${getEndTimeFa(state.minutes)} · ${getCyclesText(state.minutes)}</span>
                </div>
              </div>
              <div class="zh-ruler-box">
                <div class="zh-ruler-needle" aria-hidden="true"></div>
                <div class="zh-ruler-viewport" id="zhRulerViewport" aria-label="خط‌کش تنظیم زمان">
                  <div class="zh-ruler-spacer"></div>${ticks}<div class="zh-ruler-spacer"></div>
                </div>
              </div>
              <div class="zh-presets-row">
                ${presets.map(([minutes, tag]) => `<button type="button" class="zh-preset-pill${state.minutes === minutes ? ' active' : ''}" data-zh-preset="${minutes}"><strong class="num">${toFa(minutes)} دق</strong><span>${tag}</span></button>`).join('')}
              </div>
            </div>
          </section>

          <div class="zhd-setup-bottom">
            <section class="zh-sub-card">
              <span class="zh-sec-title">ریتم مطالعه</span>
              <div class="zh-rhythm-seg">
                ${[['chain', 'زنجیره‌ای'], ['pomodoro', 'پومودورو'], ['deep', 'عمیق']].map(([id, label]) => `<button type="button" class="zh-rhythm-btn${state.rhythm === id ? ' active' : ''}" data-zh-rhythm="${id}">${label}</button>`).join('')}
              </div>
              <span class="zh-sub-note">${state.rhythm === 'pomodoro' ? 'پومودورو · ۲۵ دق تمرکز + ۵ دق استراحت' : (state.rhythm === 'deep' ? 'عمیق · تمرکز یکپارچه بدون وقفه' : 'زنجیره‌ای · اجرای پیوسته‌ی صف امروز')}</span>
            </section>

            <section class="zh-sub-card">
              <span class="zh-sec-title">فضای صوتی و موسیقی</span>
              <div class="zh-sound-grid">
                ${[['mute', 'بی‌صدا'], ['rain', 'باران آرام'], ['brown', 'نویز قهوه‌ای'], ['library', 'کتابخانه']].map(([id, label]) => `<button type="button" class="zh-sound-chip${state.sound === id ? ' active' : ''}" data-zh-sound="${id}">${label}</button>`).join('')}
                <label for="zhAudioInput" class="zh-sound-chip zh-audio-label">+ ${escapeHtml(state.customAudioName || 'موسیقی دلخواه')}</label>
                <input id="zhAudioInput" type="file" accept="audio/*" />
              </div>
            </section>
          </div>

          <button type="button" class="zhd-btn-copper" id="btnLaunchZharfaSession" style="width:100%;">شروع ←</button>
        </div>
      </div>
    `;
    initZharfaRuler();
  }

  function renderDesktopActive() {
    const content = $('zhScreenContent');
    if (!content) return;
    const oldScrollTop = $('zhReaderScroll')?.scrollTop || 0;
    const title = state.activeTaskTitle || state.customTitle || 'مطالعه‌ی ژَرفا';
    const paragraphs = getReaderParagraphs();
    const tasks = getTodayTasks();
    const firstUndone = tasks.findIndex((t) => !t.done);
    const elapsedPct = state.totalSec ? Math.max(0, Math.min(100, (1 - state.leftSec / state.totalSec) * 100)) : 0;
    const dashOffset = (100 - elapsedPct).toFixed(2);
    const timeStr = `${toFa(String(Math.floor(state.leftSec / 60)).padStart(2, '0'))}:${toFa(String(state.leftSec % 60).padStart(2, '0'))}`;
    const modelName = getActiveModelLabel();

    const readView = state.pdfDataUrl
      ? `<div class="zh-reader-pdf"><iframe title="${escapeHtml(title)}" src="${escapeHtml(state.pdfDataUrl)}"></iframe></div>`
      : paragraphs.length
        ? `<div class="zh-reader-prose${state.spotlight ? ' spotlight-on' : ''}" id="zhReaderScroll" style="--zh-reader-size:${state.fontSize}px;--zh-reader-line:${state.lineHeight}">${paragraphs.map((text, index) => `<p class="zh-reader-paragraph${state.spotlight && index === state.focusedParagraph ? ' is-focused' : ''}" id="zhReaderPara${index}" data-zh-paragraph="${index}"><button type="button" class="zh-reader-bookmark${state.bookmarks.some((item) => item.index === index) ? ' saved' : ''}" data-zh-bookmark="${index}" aria-label="نشانک‌گذاری بند">☆</button>${escapeHtml(text)}</p>`).join('')}</div>`
        : `<section class="zh-reader-empty"><p>برای شروع، یک فایل PDF یا متن بارگذاری کن.</p><div class="zh-reader-empty-actions"><label class="zh-reader-empty-action" for="zhReaderUploadPdf">بارگذاری PDF</label><input class="zh-reader-file-input" id="zhReaderUploadPdf" type="file" accept=".pdf,application/pdf"><label class="zh-reader-empty-action extract" for="zhReaderExtractPdf">استخراج متن از PDF</label><input class="zh-reader-file-input" id="zhReaderExtractPdf" type="file" accept=".pdf,application/pdf"></div></section>`;

    const queueMarkup = tasks.length
      ? tasks.map((t, idx) => {
          const isAct = idx === firstUndone || String(t.id) === String(state.activeTaskId);
          return `<button type="button" class="zhd-q-step${t.done ? ' done' : ''}${isAct && !t.done ? ' active' : ''}" data-zhd-toggle-task="${escapeHtml(String(t.id))}">
            <span class="zhd-q-dot">${t.done ? '✓' : (isAct ? '●' : '○')}</span>
            <span style="min-width:0;flex:1;display:flex;flex-direction:column;">
              <strong style="font-size:12px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;${t.done ? 'text-decoration:line-through;opacity:.65;' : ''}">${escapeHtml(t.title)}</strong>
              <small class="num" style="font-size:10.5px;color:#9AA8C7;">${toFa(t.min)} دقیقه</small>
            </span>
          </button>`;
        }).join('')
      : `<div style="padding:10px;border-radius:13px;background:rgba(6,14,36,.5);font-size:11.5px;color:#9AA8C7;text-align:center;">هنوز گامی در صف امروز ثبت نشده (تمرکز آزاد).</div>`;

    const fcListHtml = state.flashcards.length
      ? state.flashcards.map((card) => {
          const id = String(card.id || '');
          const flipped = state.flippedFlashcards.includes(id);
          return `<article class="zh-flashcard-item"><button type="button" class="zh-flashcard${flipped ? ' flipped' : ''}" data-zh-flashcard-flip="${escapeHtml(id)}"><span class="zh-flashcard-inner"><span class="zh-flashcard-face front"><small>روی کارت</small><strong>${escapeHtml(card.text)}</strong></span><span class="zh-flashcard-face back"><small>معنی</small><strong>${escapeHtml(card.meaning || 'برای دریافت معنی، از سراج بپرس.')}</strong></span></span></button><div class="zh-flashcard-actions"><button type="button" data-zh-ask-flashcard="${escapeHtml(id)}">${card.meaning ? 'پرسیدن دوباره' : 'معنی از سراج'}</button><button type="button" class="remove" data-zh-remove-flashcard="${escapeHtml(id)}">×</button></div></article>`;
        }).join('')
      : '<p class="zh-reader-sheet-note">هنوز فلش‌کارتی ذخیره نشده.</p>';

    const chatHtml = state.desktopChatMessages.map((m) =>
      `<div class="zh-siraj-answer" style="align-self:${m.role === 'user' ? 'flex-end' : 'flex-start'};max-width:92%;${m.role === 'user' ? 'background:rgba(92,200,255,.14);border-color:rgba(92,200,255,.36);' : ''}">${escapeHtml(m.text)}</div>`
    ).join('') + (state.desktopChatLoading ? '<div class="zh-siraj-loading"><i></i><i></i><i></i></div>' : '');

    content.innerHTML = `
      <div class="zhd-room">
        <header class="zhd-top-islands">
          <!-- Top-Right Island: Exit -->
          <div class="zhd-top-right">
            <div class="zhd-island">
              <button class="zhd-pill-btn" id="btnBackToZhSetup" type="button">← تنظیمات</button>
              <button class="zhd-pill-btn" id="btnExitZharfa" type="button" style="padding:0 10px;" title="خروج از ژرفا">×</button>
            </div>
          </div>

          <!-- Top-Center Dynamic Island (matches main app Dynamic Island aesthetic) -->
          <div class="zhd-top-center">
            <form class="zhd-island zhd-ai-island" id="zhdAiForm">
              <span class="zhd-ai-dot" aria-hidden="true"></span>
              <input class="zhd-ai-input" id="zhdAiInput" type="text" maxlength="200" autocomplete="off" placeholder="سؤال از متن یا درس فعلی (${escapeHtml(modelName)})..." />
              <span class="zhd-ai-tag">AI</span>
              <button class="zhd-fc-pill num" id="zhdBtnFcOpen" type="button" title="فلش‌کارت‌ها">
                <svg class="zhd-ic" viewBox="0 0 24 24" style="width:13px;height:13px;"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>
                <span>${toFa(state.flashcards.length)}</span>
              </button>
            </form>
            <div class="zhd-quick-card${state.desktopQuickOpen ? ' open' : ''}" id="zhdQuickCard">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <strong style="font-size:12px;color:#5CC8FF;">✦ پاسخ سریع سراج (${escapeHtml(modelName)})</strong>
                <div style="display:inline-flex;gap:5px;">
                  <button class="zhd-pill-btn sky" id="zhdBtnOpenLeftFromQuick" type="button" style="height:26px;font-size:10.5px;padding:0 9px;">◧ پنل چپ</button>
                  <button class="zhd-pill-btn" id="zhdBtnCloseQuick" type="button" style="width:26px;height:26px;padding:0;">×</button>
                </div>
              </div>
              <div style="font-size:12.5px;line-height:1.75;color:#F2EFE9;white-space:pre-wrap;">${state.sirajLoading ? 'در حال دریافت پاسخ از سراج...' : escapeHtml(state.sirajAnswer || 'پاسخ سراج اینجا نمایش داده می‌شود.')}</div>
            </div>
          </div>

          <!-- Top-Left: Centered Oval Timer flanked symmetrically by circular SVG buttons -->
          <div class="zhd-top-left">
            <div class="zhd-timer-group">
              <button class="zhd-t-circle${state.running ? ' active' : ''}" id="btnToggleZhActiveTimer" type="button" title="${state.running ? 'مکث' : 'شروع'}" aria-label="${state.running ? 'مکث' : 'شروع'}">
                ${state.running
                  ? '<svg class="zhd-ic" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>'
                  : '<svg class="zhd-ic" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>'}
              </button>
              <button class="zhd-t-circle num" id="btnZhAddFive" type="button" title="افزودن ۵ دقیقه" aria-label="افزودن ۵ دقیقه">+۵</button>

              <div class="zhd-timer-oval${state.running ? '' : ' paused'}" id="zhdTimerOval">
                <svg class="zhd-timer-oval-svg" viewBox="0 0 116 48" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="zhdOvalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#E8B878" />
                      <stop offset="100%" stop-color="#F59E0B" />
                    </linearGradient>
                  </defs>
                  <rect class="zhd-oval-track" x="2" y="2" width="112" height="44" rx="22" ry="22" />
                  <rect class="zhd-oval-prog" id="zhdOvalProg" x="2" y="2" width="112" height="44" rx="22" ry="22" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${dashOffset}" />
                </svg>
                <span class="zhd-timer-oval-digits num" id="zhdOvalDigits">${timeStr}</span>
              </div>

              <button class="zhd-t-circle" id="btnZhResetTimer" type="button" title="بازنشانی" aria-label="بازنشانی">
                <svg class="zhd-ic" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
              </button>

              <div class="zhd-audio-wrap">
                <button class="zhd-t-circle${state.sound !== 'mute' ? ' active' : ''}" id="zhdBtnAudio" type="button" title="صدای محیط" aria-label="صدای محیط">
                  ${state.sound === 'mute'
                    ? '<svg class="zhd-ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
                    : '<svg class="zhd-ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'}
                </button>
                <div class="zhd-audio-pop${state.desktopAudioOpen ? ' open' : ''}" id="zhdAudioPop">
                  <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#9AA8C7;">
                    <span>بلندی صدا</span>
                    <span class="num" id="zhReaderVolumeLabel">${toFa(Math.round(state.volume * 100))}٪</span>
                  </div>
                  <input type="range" id="zhReaderVolume" min="0" max="1" step="0.05" value="${state.volume}" />
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                    ${[['mute', 'بی‌صدا'], ['rain', 'باران'], ['brown', 'نویز قهوه‌ای'], ['library', 'کتابخانه']].map(([mode, lbl]) => `<button type="button" class="zhd-pill-btn${state.sound === mode ? ' copper' : ''}" data-zh-sound="${mode}" style="height:30px;font-size:11px;">${lbl}</button>`).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div class="zhd-workspace${state.desktopAsstOpen ? ' asst-open' : ''}" id="zhdWorkspace">
          <!-- RIGHT RAIL: Dynamic from Planner + Inline Animated Library -->
          <aside class="zhd-right-rail" aria-label="مسیر مطالعه امروز">
            <button class="zhd-pill-btn copper${state.desktopLibOpen ? ' open' : ''}" id="zhdBtnOpenLib" type="button" style="width:100%;height:38px;justify-content:space-between;padding:0 13px;">
              <span style="display:inline-flex;align-items:center;gap:7px;">
                <svg class="zhd-ic" viewBox="0 0 24 24" style="width:15px;height:15px;"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20"/></svg>
                <span>کتابخانه</span>
              </span>
              <svg class="zhd-ic zhd-lib-chevron" viewBox="0 0 24 24" style="width:14px;height:14px;"><polyline points="6 9 12 15 18 9"/></svg>
            </button>

            <div class="zhd-lib-inline${state.desktopLibOpen ? ' open' : ''}" id="zhdLibInline">
              <div class="zhd-lib-inline-inner">
                <div class="zhd-lib-inline-box">
                  <label class="zhd-pill-btn copper" for="zhFileInput" style="width:100%;height:33px;font-size:11px;cursor:pointer;">+ بارگذاری PDF / متن</label>
                  <input id="zhFileInput" type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" style="display:none;" />
                  <label class="zhd-pill-btn" for="zhReaderExtractPdf" style="width:100%;height:33px;font-size:11px;cursor:pointer;">استخراج متن از PDF</label>
                  <input class="zh-reader-file-input" id="zhReaderExtractPdf" type="file" accept=".pdf,application/pdf" style="display:none;" />
                  <button class="zhd-pill-btn" id="btnToggleZhPaste" type="button" style="width:100%;height:33px;font-size:11px;">+ چسباندن متن دلخواه</button>
                  ${state.pasteOpen ? `
                    <div class="zh-paste-box" style="margin-top:4px;">
                      <input class="zh-input" id="zhPasteTitle" type="text" value="${escapeHtml(state.customTitle)}" placeholder="عنوان متن..." />
                      <textarea class="zh-textarea" id="zhPasteBody" placeholder="متن را بچسبانید..." style="min-height:86px;">${escapeHtml(state.customBody)}</textarea>
                      <button type="button" class="zhd-btn-copper" id="btnSaveZhPaste" style="height:34px;min-height:34px;font-size:11.5px;">ذخیره و نمایش ✓</button>
                    </div>
                  ` : ''}
                  ${state.customTitle ? `<div style="padding:7px 9px;border-radius:10px;background:rgba(217,160,91,0.12);border:1px solid rgba(217,160,91,0.32);font-size:11px;color:#FDE68A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">منبع فعال: ${escapeHtml(state.customTitle)}</div>` : ''}
                </div>
              </div>
            </div>

            <div class="zhd-rail-queue">${queueMarkup}</div>
            <button class="zhd-btn-copper" id="btnFinishZhSession" type="button" style="width:100%;height:40px;min-height:40px;font-size:12.5px;">پایان و ثبت ✓</button>
          </aside>

          <!-- CENTER: Widened Book / PDF Canvas -->
          <main class="zhd-book-stage">
            <article class="zhd-book-card" data-theme="${state.theme}">
              <div class="zhd-book-header">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0;">
                  <strong style="font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:340px;">${escapeHtml(title)}</strong>
                  <label class="zhd-pill-btn copper" for="zhReaderUploadPdf" style="height:30px;font-size:11px;padding:0 11px;cursor:pointer;">
                    <svg class="zhd-ic" viewBox="0 0 24 24" style="width:13px;height:13px;"><path d="M12 5v14M5 12h14"/></svg>
                    <span>باز کردن PDF</span>
                  </label>
                  <input class="zh-reader-file-input" id="zhReaderUploadPdf" type="file" accept=".pdf,application/pdf" style="display:none;">
                  <label class="zhd-pill-btn" for="zhReaderExtractPdf" style="height:30px;font-size:11px;padding:0 11px;cursor:pointer;">
                    <svg class="zhd-ic" viewBox="0 0 24 24" style="width:13px;height:13px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>
                    <span>استخراج متن</span>
                  </label>
                </div>
                <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <div class="zhd-surface-seg">
                    ${[['lapis', 'نیلگون شب'], ['sepia', 'کاغذ شبانه'], ['oled', 'OLED']].map(([t, lbl]) => `<button type="button" class="zhd-surface-opt${state.theme === t ? ' active' : ''}" data-zh-theme="${t}">${lbl}</button>`).join('')}
                  </div>
                  <button class="zhd-pill-btn" data-zh-font="-1" type="button" style="height:28px;padding:0 9px;font-size:11px;">آ-</button>
                  <button class="zhd-pill-btn" data-zh-font="1" type="button" style="height:28px;padding:0 9px;font-size:11px;">آ+</button>
                </div>
              </div>
              <div class="zhd-book-body">${readView}</div>
            </article>
          </main>

          <!-- LEFT: Docked Siraj AI Panel -->
          <aside class="zhd-asst-panel" aria-label="دستیار هوش مصنوعی سراج">
            <div class="zhd-asst-head">
              <span style="font-size:12px;font-weight:800;color:#5CC8FF;padding-right:4px;">✦ ${escapeHtml(modelName)}</span>
              <div class="zhd-asst-tabs">
                ${[['chat', 'گفتگو'], ['dict', 'واژه‌یاب'], ['cards', 'فلش‌کارت']].map(([id, lbl]) => `<button type="button" class="zhd-asst-tab${state.desktopAsstTab === id ? ' active' : ''}" data-zhd-tab="${id}">${lbl}</button>`).join('')}
              </div>
              <button class="zhd-pill-btn" id="zhdBtnCloseAsst" type="button" style="width:28px;height:28px;padding:0;">×</button>
            </div>

            ${state.desktopAsstTab === 'chat' ? `
              <div class="zhd-asst-scroll" id="zhdChatScroll">${chatHtml}</div>
              <form id="zhdChatForm" style="padding:10px 12px;border-top:1px solid rgba(148,179,255,.14);display:flex;gap:6px;">
                <input class="zh-input" id="zhdChatInput" type="text" placeholder="سؤال درباره همین درس..." style="margin:0;flex:1;height:36px;border-radius:999px;" />
                <button class="zhd-pill-btn sky" type="submit">ارسال</button>
              </form>
            ` : state.desktopAsstTab === 'dict' ? `
              <div class="zhd-asst-scroll">
                <form id="zhdDictForm" style="display:flex;gap:6px;">
                  <input class="zh-input" id="zhdDictInput" type="text" placeholder="واژه عربی یا فارسی..." style="margin:0;flex:1;height:36px;border-radius:999px;" />
                  <button class="zhd-pill-btn copper" type="submit">بررسی</button>
                </form>
                <div class="zh-siraj-answer" style="margin-top:6px;">${state.sirajLoading ? 'در حال بررسی...' : escapeHtml(state.sirajAnswer || 'یک واژه وارد کن تا معنی و ریشه‌اش را از سراج بپرسی.')}</div>
              </div>
            ` : `<div class="zhd-asst-scroll">${fcListHtml}</div>`}
          </aside>
        </div>
      </div>
    `;
    const reader = $('zhReaderScroll');
    if (reader) reader.scrollTop = oldScrollTop;
    const chatScroll = $('zhdChatScroll');
    if (chatScroll) chatScroll.scrollTop = chatScroll.scrollHeight;
  }

  function renderZharfaScreen() {
    const root = $('zharfaRoot');
    if (root) { root.dataset.phase = state.phase || 'setup'; root.dataset.theme = state.theme; }
    const desktop = isDesktopZharfa();
    if (!state.phase || state.phase === 'setup') {
      if (desktop) renderDesktopSetup();
      else renderSetup();
    } else {
      if (desktop) renderDesktopActive();
      else renderActive();
    }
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
        const dDigits = $('zhdOvalDigits');
        if (dDigits) dDigits.textContent = `${toFa(String(minutes).padStart(2, '0'))}:${toFa(String(seconds).padStart(2, '0'))}`;
        const dOval = $('zhdOvalProg');
        if (dOval) {
          const pct = state.totalSec ? Math.max(0, Math.min(100, (1 - state.leftSec / state.totalSec) * 100)) : 0;
          dOval.setAttribute('stroke-dashoffset', (100 - pct).toFixed(2));
        }
        updateReaderChrome();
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

  function addSelectedFlashcard(text) {
    const value = String(text || '').trim();
    if (!value) { showToast('ابتدا بخشی از متن را انتخاب کن.'); return; }
    if (state.flashcards.some((card) => card.text === value)) {
      showToast('این عبارت از قبل در فلش‌کارت‌هاست.');
      return;
    }
    const card = { id: `fc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, text: value, meaning: '', createdAt: Date.now() };
    state.flashcards.unshift(card);
    state.selectionVisible = false;
    saveFlashcards();
    window.getSelection?.()?.removeAllRanges();
    state.readerSheet = 'flashcards';
    renderZharfaScreen();
    showToast('به فلش‌کارت‌ها اضافه شد ✓');
  }

  async function askReaderSiraj(question, context = state.sirajContext, flashcardId = state.sirajFlashcardId) {
    const promptQuestion = String(question || '').trim();
    if (!promptQuestion || state.sirajLoading) return;
    state.sirajQuestion = promptQuestion;
    state.sirajContext = String(context || '').trim();
    state.sirajFlashcardId = flashcardId || null;
    state.sirajAnswer = '';
    state.sirajFlashcardSaved = false;
    state.sirajLoading = true;
    state.readerSheet = 'siraj';
    state.selectionVisible = false;
    renderZharfaScreen();
    try {
      if (typeof window.__callSirajAI !== 'function') throw new Error('Siraj AI helper is unavailable');
      const prompt = `${state.sirajContext ? `متن انتخاب‌شده:
${state.sirajContext}

` : ''}پرسش کاربر:
${promptQuestion}`;
      const answer = await window.__callSirajAI(prompt, false, 'کاربر در اتاق مطالعه‌ی ژرفا است. اگر متن عربی فرستاده شده، معنی و نکته‌ی لازم را روشن و کوتاه به فارسی توضیح بده.');
      state.sirajAnswer = String(answer || '').trim() || 'پاسخی دریافت نشد؛ دوباره تلاش کن.';
      if (state.sirajFlashcardId) {
        const card = state.flashcards.find((item) => String(item.id) === String(state.sirajFlashcardId));
        if (card) { card.meaning = state.sirajAnswer; state.sirajFlashcardSaved = true; saveFlashcards(); }
      }
    } catch (error) {
      console.error('Zharfa Siraj request failed', error);
      state.sirajAnswer = 'اتصال به سراج برقرار نشد. اتصال اینترنت یا سرویس هوش مصنوعی را بررسی کن و دوباره تلاش کن.';
    } finally {
      state.sirajLoading = false;
      renderZharfaScreen();
    }
  }

  function updateReaderSelectionToolbar() {
    const toolbar = $('zhSelectionActions');
    const root = $('zharfaRoot');
    const reader = $('zhReaderScroll');
    if (!toolbar || !root || !reader || state.phase !== 'active' || state.pdfDataUrl || !root.classList.contains('open')) return;
    const selection = window.getSelection && window.getSelection();
    const text = selection ? selection.toString().trim() : '';
    if (!selection || !text || !selection.rangeCount) {
      state.selectionVisible = false;
      toolbar.classList.remove('visible');
      toolbar.setAttribute('aria-hidden', 'true');
      return;
    }
    const range = selection.getRangeAt(0);
    const node = range.commonAncestorContainer;
    const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    if (!element || !element.closest('#zhReaderScroll [data-zh-paragraph]')) {
      state.selectionVisible = false;
      toolbar.classList.remove('visible');
      toolbar.setAttribute('aria-hidden', 'true');
      return;
    }
    state.selectedText = text;
    state.selectionVisible = true;
    const bounds = range.getBoundingClientRect();
    const rootBounds = root.getBoundingClientRect();
    const toolbarWidth = Math.min(310, rootBounds.width - 20);
    const center = Math.max(toolbarWidth / 2 + 10, Math.min(rootBounds.width - toolbarWidth / 2 - 10, bounds.left + bounds.width / 2 - rootBounds.left));
    toolbar.style.left = `${center}px`;
    toolbar.style.top = `${Math.max(8, bounds.top - rootBounds.top - 56)}px`;
    toolbar.classList.add('visible');
    toolbar.setAttribute('aria-hidden', 'false');
  }

  function handleRootInput(event) {
    const target = event.target;
    if (target.id === 'zhSirajQuestion') { state.sirajQuestion = target.value; return; }
    if (target.id === 'zhWordQuery') {
      state.wordQuery = target.value;
      const results = $('zhWordResults');
      if (results) {
        const query = state.wordQuery.trim().toLocaleLowerCase();
        if (!query) results.innerHTML = '<p class="zh-reader-sheet-note">واژه یا عبارت را وارد کن تا محل‌های آن نمایش داده شوند.</p>';
        else {
          const matches = getReaderParagraphs().map((text,index) => ({ text,index })).filter((item) => item.text.toLocaleLowerCase().includes(query)).slice(0,20);
          results.innerHTML = matches.length ? matches.map((item) => `<button type="button" data-zh-scroll-to="${item.index}"><span>${toFa(item.index + 1)}</span>${escapeHtml(item.text.slice(0,110))}${item.text.length > 110 ? '…' : ''}</button>`).join('') : '<p class="zh-reader-sheet-note">این واژه در متن فعلی پیدا نشد.</p>';
        }
      }
      return;
    }
    if (target.id === 'zhReaderVolume') {
      state.volume = Math.max(0, Math.min(1, Number(target.value) || 0));
      if (ambientGain) ambientGain.gain.value = state.volume;
      if (state.customAudio) state.customAudio.volume = state.volume;
      const label = $('zhReaderVolumeLabel');
      if (label) label.textContent = `${toFa(Math.round(state.volume * 100))}٪`;
    }
  }

  function handleRootScroll(event) {
    if (event.target?.id !== 'zhReaderScroll') return;
    const currentScrollTop = event.target.scrollTop;
    const previousScrollTop = state.lastReaderScroll || 0;
    const root = $('zharfaRoot');
    if (currentScrollTop > 45 && currentScrollTop > previousScrollTop + 2) root?.classList.add('reader-scrolled-down');
    else if (currentScrollTop < previousScrollTop - 2 || currentScrollTop <= 12) root?.classList.remove('reader-scrolled-down');
    state.lastReaderScroll = currentScrollTop;
    const paragraphs = Array.from(event.target.querySelectorAll('[data-zh-paragraph]'));
    if (!paragraphs.length) { updateReaderChrome(); return; }
    const anchor = event.target.getBoundingClientRect().top + Math.min(150, event.target.clientHeight * 0.28);
    let focused = 0;
    paragraphs.forEach((paragraph, index) => {
      if (paragraph.getBoundingClientRect().top <= anchor) focused = index;
    });
    if (state.focusedParagraph !== focused) {
      state.focusedParagraph = focused;
      if (state.spotlight) paragraphs.forEach((paragraph, index) => paragraph.classList.toggle('is-focused', index === focused));
    }
    updateReaderChrome();
    updateReaderSelectionToolbar();
  }

  function handleReaderSheetAction(event) {
    const target = event.target;
    const close = target.closest('[data-zh-close-sheet]');
    if (close) { state.readerSheet = ''; renderZharfaScreen(); return true; }
    const sheet = target.closest('[data-zh-sheet]');
    if (sheet) { state.readerSheet = sheet.dataset.zhSheet; state.islandExpanded = false; state.selectionVisible = false; renderZharfaScreen(); return true; }
    if (target.closest('[data-zh-reader-use-plan]')) { state.readerSheet = 'programTasks'; renderZharfaScreen(); return true; }
    if (target.closest('[data-zh-reader-goal]')) { state.readerSheet = 'goal'; renderZharfaScreen(); return true; }
    if (target.closest('[data-zh-reader-back-program]')) { state.readerSheet = 'program'; renderZharfaScreen(); return true; }
    const flipCard = target.closest('[data-zh-flashcard-flip]');
    if (flipCard) {
      const id = String(flipCard.dataset.zhFlashcardFlip);
      const isFlipped = state.flippedFlashcards.includes(id);
      state.flippedFlashcards = isFlipped ? state.flippedFlashcards.filter((item) => item !== id) : [...state.flippedFlashcards, id];
      flipCard.classList.toggle('flipped', !isFlipped);
      return true;
    }
    const readerTask = target.closest('[data-zh-reader-task]');
    if (readerTask) {
      const selectedTask = getTodayTasks()[Number(readerTask.dataset.zhReaderTask)];
      if (selectedTask) {
        state.activeTaskId = selectedTask.id == null ? null : selectedTask.id;
        state.activeTaskTitle = selectedTask.title;
        state.sourceMode = 'today';
        showToast(`«${selectedTask.title}» انتخاب شد.`);
      }
      renderZharfaScreen();
      return true;
    }
    if (target.closest('#zhReaderIslandToggle')) { state.islandExpanded = !state.islandExpanded; renderZharfaScreen(); return true; }
    const theme = target.closest('[data-zh-theme]');
    if (theme) { state.theme = theme.dataset.zhTheme; renderZharfaScreen(); return true; }
    const font = target.closest('[data-zh-font]');
    if (font) { state.fontSize = Math.max(15, Math.min(32, state.fontSize + Number(font.dataset.zhFont))); renderZharfaScreen(); return true; }
    const line = target.closest('[data-zh-line-height]');
    if (line) { state.lineHeight = Number(line.dataset.zhLineHeight); renderZharfaScreen(); return true; }
    if (target.closest('[data-zh-spotlight]')) {
      state.spotlight = !state.spotlight;
      renderZharfaScreen();
      return true;
    }
    const bookmark = target.closest('[data-zh-bookmark]');
    if (bookmark) {
      const index = Number(bookmark.dataset.zhBookmark);
      const existing = state.bookmarks.findIndex((item) => item.index === index);
      if (existing >= 0) { state.bookmarks.splice(existing, 1); showToast('نشانک حذف شد.'); }
      else { state.bookmarks.push({ index, text: getReaderParagraphs()[index] || '' }); showToast('بند به نشانک‌ها افزوده شد ★'); }
      renderZharfaScreen();
      return true;
    }
    const jump = target.closest('[data-zh-scroll-to]');
    if (jump) {
      const index = Number(jump.dataset.zhScrollTo);
      state.readerSheet = '';
      state.focusedParagraph = index;
      renderZharfaScreen();
      requestAnimationFrame(() => $('zhReaderPara' + index)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      return true;
    }
    if (target.closest('#btnZhAddFive')) {
      state.leftSec += 300;
      state.totalSec += 300;
      renderZharfaScreen();
      showToast('۵ دقیقه به نشست اضافه شد.');
      return true;
    }
    if (target.closest('#btnZhResetTimer')) {
      state.leftSec = state.totalSec;
      renderZharfaScreen();
      showToast('زمان نشست بازنشانی شد.');
      return true;
    }
    return false;
  }

  function handleRootChange(event) {
    const target = event.target;
    if (target.id === 'zhReaderUploadPdf' || target.id === 'zhReaderExtractPdf') {
      const file = target.files && target.files[0];
      if (!file) return;
      const shouldExtract = target.id === 'zhReaderExtractPdf';
      state.customTitle = file.name.replace(/\.[^/.]+$/, '') || 'PDF مطالعه';
      state.sourceMode = 'custom';
      state.pdfDataUrl = '';
      state.readerSheet = '';
      state.bookmarks = [];
      if (shouldExtract) {
        showToast('در حال استخراج متن PDF…');
        extractPdfText(file).then((text) => {
          if (!text) { renderZharfaScreen(); showToast('متنی از این PDF پیدا نشد؛ ممکن است اسکن‌شده باشد.'); return; }
          state.customBody = text;
          renderZharfaScreen();
          showToast('متن PDF استخراج شد ✓');
        }).catch((error) => {
          console.error('Zharfa PDF text extraction failed', error);
          renderZharfaScreen();
          showToast('استخراج متن PDF ناموفق بود.');
        });
      } else {
        const reader = new FileReader();
        reader.onload = () => {
          state.pdfDataUrl = String(reader.result || '');
          state.customBody = '';
          renderZharfaScreen();
          showToast(`PDF «${state.customTitle}» بارگذاری شد ✓`);
        };
        reader.onerror = () => showToast('بارگذاری PDF ناموفق بود.');
        reader.readAsDataURL(file);
      }
      return;
    }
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
          state.customBody = '';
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
      if (state.customAudioUrl) URL.revokeObjectURL(state.customAudioUrl);
      state.customAudioUrl = URL.createObjectURL(file);
      state.customAudio = new Audio(state.customAudioUrl);
      state.customAudio.loop = true;
      state.customAudio.volume = state.volume;
      state.customAudioName = file.name.slice(0, 24);
      state.sound = 'library';
      setZharfaAmbientSound('library');
      renderZharfaScreen();
      showToast(`موسیقی «${file.name}» انتخاب شد ✓`);
    }
  }

  async function askDesktopSiraj(rawQuestion, openInPanel = false) {
    const q = String(rawQuestion || '').trim();
    if (!q || state.sirajLoading) return;
    state.sirajQuestion = q;
    state.sirajLoading = true;
    state.desktopChatLoading = true;
    state.desktopChatMessages.push({ role: 'user', text: q });
    if (openInPanel) { state.desktopAsstOpen = true; state.desktopAsstTab = 'chat'; state.desktopQuickOpen = false; }
    else { state.desktopQuickOpen = true; }
    renderZharfaScreen();
    try {
      if (typeof window.__callSirajAI !== 'function') throw new Error('no AI');
      const lessonTitle = state.activeTaskTitle || state.customTitle || 'مطالعه فعلی';
      const context = state.customBody ? state.customBody.slice(0, 1800) : '';
      const todayTaskTitles = getTodayTasks().map((t) => t.title).filter(Boolean).join('، ');
      const fullPrompt =
        `درس یا منبع فعلی کاربر: «${lessonTitle}»` +
        (todayTaskTitles ? `\nگام‌های برنامه‌ی امروز کاربر: ${todayTaskTitles}` : '') +
        (context ? `\nمتن فعال:\n${context}` : '') +
        `\n\nپرسش کاربر:\n${q}`;
      const strictScopePrompt =
        'تو در اتاق مطالعه‌ی متمرکز «ژَرفا» هستی. ' +
        'قانون بسیار مهم: فقط و فقط به سؤال‌هایی پاسخ بده که به درس، متن، PDF یا گام‌های برنامه‌ی فعلی کاربر مرتبط هستند (شامل معنی واژه، ترجمه، تحلیل، خلاصه و توضیح مفهومی همان درس). ' +
        'اگر سؤال کاربر بی‌ربط به درس یا برنامه فعلی او بود، کوتاه و محترمانه بگو که در اتاق ژَرفا فقط می‌توانی درباره‌ی همین درس و برنامه کمک کنی و از او بخواه بعد از پایان نشست در گفتگوی اصلی بپرسد.';
      const ans = await window.__callSirajAI(fullPrompt, false, strictScopePrompt);
      state.sirajAnswer = String(ans || '').trim() || 'پاسخی دریافت نشد.';
      state.desktopChatMessages.push({ role: 'ai', text: state.sirajAnswer });
    } catch (_) {
      state.sirajAnswer = 'اتصال به سراج برقرار نشد.';
      state.desktopChatMessages.push({ role: 'ai', text: state.sirajAnswer });
    } finally {
      state.sirajLoading = false;
      state.desktopChatLoading = false;
      renderZharfaScreen();
    }
  }

  function handleRootClick(event) {
    const target = event.target;
    // Desktop-specific controls
    const dTask = target.closest('[data-zhd-toggle-task]');
    if (dTask) { toggleTodayTaskById(dTask.dataset.zhdToggleTask); renderZharfaScreen(); return; }
    if (target.closest('#zhdBtnAudio')) { state.desktopAudioOpen = !state.desktopAudioOpen; renderZharfaScreen(); return; }
    if (target.closest('#zhdBtnOpenLib')) { state.desktopLibOpen = !state.desktopLibOpen; renderZharfaScreen(); return; }
    if (target.closest('#zhdBtnCloseLib')) { state.desktopLibOpen = false; renderZharfaScreen(); return; }
    if (target.closest('#zhdBtnCloseQuick')) { state.desktopQuickOpen = false; renderZharfaScreen(); return; }
    if (target.closest('#zhdBtnOpenLeftFromQuick')) { state.desktopQuickOpen = false; state.desktopAsstOpen = true; state.desktopAsstTab = 'chat'; renderZharfaScreen(); return; }
    if (target.closest('#zhdBtnFcOpen')) { state.desktopAsstOpen = true; state.desktopAsstTab = 'cards'; state.desktopQuickOpen = false; renderZharfaScreen(); return; }
    if (target.closest('#zhdBtnCloseAsst')) { state.desktopAsstOpen = false; renderZharfaScreen(); return; }
    const dTab = target.closest('[data-zhd-tab]');
    if (dTab) { state.desktopAsstTab = dTab.dataset.zhdTab; renderZharfaScreen(); return; }

    if (handleReaderSheetAction(event)) return;
    if (target.closest('#btnExitZharfa')) { closeZharfaRoom(); return; }
    if (target.closest('[data-zh-selection-ask]')) {
      state.selectionVisible = false;
      window.getSelection?.()?.removeAllRanges();
      askReaderSiraj('این عبارت چه معنی و مفهومی دارد؟ لطفاً کوتاه توضیح بده.', state.selectedText, null);
      return;
    }
    if (target.closest('[data-zh-selection-flashcard]')) { addSelectedFlashcard(state.selectedText); return; }
    if (target.closest('#btnSendSirajQuestion')) {
      const question = $('zhSirajQuestion')?.value || '';
      askReaderSiraj(question, state.sirajContext, state.sirajFlashcardId);
      return;
    }
    const askCard = target.closest('[data-zh-ask-flashcard]');
    if (askCard) {
      const card = state.flashcards.find((item) => String(item.id) === askCard.dataset.zhAskFlashcard);
      if (card) askReaderSiraj(`معنی دقیق این واژه یا عبارت چیست؟ ترجمه‌ی فارسی و یک توضیح کوتاه بده.
${card.text}`, card.text, card.id);
      return;
    }
    const removeCard = target.closest('[data-zh-remove-flashcard]');
    if (removeCard) {
      const id = removeCard.dataset.zhRemoveFlashcard;
      state.flashcards = state.flashcards.filter((item) => String(item.id) !== id);
      state.flippedFlashcards = state.flippedFlashcards.filter((item) => item !== id);
      saveFlashcards();
      renderZharfaScreen();
      showToast('فلش‌کارت حذف شد.');
      return;
    }
    if (target.closest('#btnUseTodayPlan')) { state.sourceMode = 'today'; state.pasteOpen = false; renderZharfaScreen(); return; }
    if (target.closest('#btnOpenFreeGoal')) { state.sourceMode = 'custom'; state.activeTaskId = null; state.activeTaskTitle = ''; state.pasteOpen = true; renderZharfaScreen(); return; }
    const source = target.closest('[data-zh-src]');
    if (source && (!target.closest('button') || target.closest('button') === source) && !target.closest('label,input,textarea')) {
      state.sourceMode = source.dataset.zhSrc;
      if (state.sourceMode === 'custom') { state.activeTaskId = null; state.activeTaskTitle = ''; }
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
      if (state.phase === 'active') state.readerSheet = '';
      renderZharfaScreen();
      showToast(`متن «${title}» ذخیره شد ✓`);
      return;
    }
    const preset = target.closest('[data-zh-preset]');
    if (preset) { setZharfaMinutes(Number(preset.dataset.zhPreset), true); return; }
    const rhythm = target.closest('[data-zh-rhythm]');
    if (rhythm) { state.rhythm = rhythm.dataset.zhRhythm; renderZharfaScreen(); return; }
    const sound = target.closest('[data-zh-sound]');
    if (sound) { setZharfaAmbientSound(sound.dataset.zhSound); renderZharfaScreen(); return; }
    if (target.closest('#btnLaunchZharfaSession')) {
      if (state.sourceMode === 'today' && state.activeTaskId == null) {
        const nextTask = getTodayTasks().find((task) => !task.done);
        if (nextTask) { state.activeTaskId = nextTask.id == null ? null : nextTask.id; state.activeTaskTitle = nextTask.title; }
      }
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

  document.addEventListener('submit', (event) => {
    if (event.target.id === 'zhdAiForm') {
      event.preventDefault();
      const inp = $('zhdAiInput');
      if (inp && inp.value.trim()) { const val = inp.value; inp.value = ''; askDesktopSiraj(val, false); }
    } else if (event.target.id === 'zhdChatForm') {
      event.preventDefault();
      const inp = $('zhdChatInput');
      if (inp && inp.value.trim()) { const val = inp.value; inp.value = ''; askDesktopSiraj(val, true); }
    } else if (event.target.id === 'zhdDictForm') {
      event.preventDefault();
      const inp = $('zhdDictInput');
      if (inp && inp.value.trim()) {
        const w = inp.value.trim();
        inp.value = '';
        askDesktopSiraj(`معنی دقیق، جذر و تله‌ی احتمالی فارسی‌زدگی واژه‌ی «${w}» را کوتاه توضیح بده.`, true);
        state.desktopAsstTab = 'dict';
        renderZharfaScreen();
      }
    }
  });

  document.addEventListener('selectionchange', updateReaderSelectionToolbar);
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
