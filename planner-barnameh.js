/* =========================================================================
   Siraj AI — Dedicated Planning Page («بَرنامه» + «ژَرفا» + «هدایت‌گر»)
   Isolated module: mounts Right Command Slot into #sidePanel (#panelContent)
   and Main Execution Queue into #view-planner.
   Synced with `siraj-planner` (loadPlannerNew / savePlanner).
   ========================================================================= */
(() => {
  'use strict';

  const PREFS_KEY = 'siraj-barnameh-prefs-v1';
  const ALLOW_SKILLS = ['writing', 'speaking', 'reading', 'listening', 'vocab'];
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /* 1. SAFE DOM HELPERS */
  const $ = (id) => document.getElementById(id);
  const toFa = (v) => String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const toEn = (s) => String(s).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

  function clearEl(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      if (k === 'className') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else node.setAttribute(k, String(v));
    }
    (Array.isArray(children) ? children : [children]).forEach((c) => {
      if (c !== null && c !== undefined) {
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      }
    });
    return node;
  }

  function svgEl(tag, attrs = {}) {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    return n;
  }

  function checkSvg() {
    const s = svgEl('svg', { class: 'pb-ic pb-ic-xs', viewBox: '0 0 24 24', 'aria-hidden': 'true' });
    s.appendChild(svgEl('polyline', { points: '20 6 9 17 4 12' }));
    return s;
  }

  /* 2. PROCEDURAL WEB AUDIO ENGINE */
  const SoundEngine = (() => {
    let ctx = null, gainNode = null, srcNode = null;
    let mode = 'mute', vol = 0.35;

    function ensure() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!ctx) {
        ctx = new Ctx();
        gainNode = ctx.createGain();
        gainNode.gain.value = vol;
        gainNode.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    function stop() {
      if (srcNode) {
        try { srcNode.stop(); srcNode.disconnect(); } catch (_) {}
        srcNode = null;
      }
    }

    function setMode(next) {
      mode = next;
      stop();
      if (next === 'mute') return;
      try {
        const c = ensure();
        if (!c) return;
        const len = c.sampleRate * 3;
        const buf = c.createBuffer(1, len, c.sampleRate);
        const data = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          if (next === 'brown') { last = (last + 0.02 * w) / 1.02; data[i] = last * 2.5; }
          else if (next === 'rain') { data[i] = w * 0.25 + (Math.random() > 0.996 ? w * 0.6 : 0); }
          else { last = (last + 0.05 * w) / 1.05; data[i] = last * 1.1; }
        }
        const s = c.createBufferSource();
        s.buffer = buf;
        s.loop = true;
        const flt = c.createBiquadFilter();
        flt.type = next === 'rain' ? 'bandpass' : 'lowpass';
        flt.frequency.value = next === 'rain' ? 920 : (next === 'brown' ? 320 : 500);
        s.connect(flt);
        flt.connect(gainNode);
        s.start();
        srcNode = s;
      } catch (_) {}
    }

    function setVolume(v) {
      vol = Math.max(0, Math.min(1, Number(v)));
      if (gainNode && ctx) gainNode.gain.setTargetAtTime(vol, ctx.currentTime, 0.05);
    }

    function chime() {
      if (mode === 'mute') return;
      try {
        const c = ensure();
        if (!c) return;
        const now = c.currentTime;
        [523.25, 659.25].forEach((f, i) => {
          const o = c.createOscillator(), g = c.createGain();
          o.frequency.setValueAtTime(f, now + i * 0.09);
          g.gain.setValueAtTime(0.001, now + i * 0.09);
          g.gain.linearRampToValueAtTime(0.07 * vol, now + i * 0.09 + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.55);
          o.connect(g);
          g.connect(c.destination);
          o.start(now + i * 0.09);
          o.stop(now + i * 0.09 + 0.6);
        });
      } catch (_) {}
    }

    return { setMode, setVolume, stop, chime };
  })();

  /* 3. DATA & SYNC LAYER */
  const SKILLS_META = {
    speaking:  { label: 'هم‌سخن', cefr: 'B1', faLevel: 'میانه', pct: 62, cueP: 'ممكن گهوة وسط بلا شكر، بلا زحمة؟', cueD: 'مُمْكِن گَهْوَة وَسَط بَلَا شَكَر، بَلَا زَحْمَة؟', cueFa: 'بی‌زحمت یه قهوه معمولی بدون شکر می‌شه؟', trapWrong: 'أكلتُ الدواء قبل ساعة', trapRight: 'تناولتُ الدواء قبل ساعة', trapWhy: 'در عربی برای خوردن دارو به‌جای «أكل» از «تناول» استفاده می‌شود.' },
    reading:   { label: 'خواندن', cefr: 'B1', faLevel: 'میانه', pct: 70, cueP: 'عندي أشغال كثيرة في الجامعة اليوم.', cueD: 'عِنْدِي أَشْغَالٌ كَثِيرَةٌ فِي الجَامِعَةِ اليَوْمَ.', cueFa: 'امروز در دانشگاه کارها و مشغله‌های زیادی دارم.', trapWrong: 'فکر کردن أشغال = زباله', trapRight: 'أشغال = کارها و مشغله‌ها', trapWhy: 'تله‌ی فارسی‌زدگی: «أشغال» جمع «شغل» است، نه زباله!' },
    listening: { label: 'شنیدن',  cefr: 'A2', faLevel: 'پایه',  pct: 54, cueP: 'حدث هذا اللقاء بالصدفة في المكتبة.', cueD: 'حَدَثَ هٰذَا اللِّقَاءُ بِالصُّدْفَةِ فِي المَكْتَبَةِ.', cueFa: 'این دیدار به‌طور اتفاقی در کتابخانه رخ داد.', trapWrong: 'تصادف = تصادف ماشین', trapRight: 'حادث = تصادف ماشین', trapWhy: '«تصادف/صدفة» یعنی اتفاقی؛ برای تصادف خودرو از «حادث» استفاده کن.' },
    writing:   { label: 'نوشتن',  cefr: 'A2', faLevel: 'پایه',  pct: 42, cueP: 'أُصبتُ بالزكام وتناولتُ الدواء مساءً.', cueD: 'أُصِبْتُ بِالزُّكَامِ وَتَنَاوَلْتُ الدَّوَاءَ مَسَاءً.', cueFa: 'سرما خوردم و عصر دارو مصرف کردم.', trapWrong: 'أكلتُ البرد وأكلتُ الدواء', trapRight: 'أُصبتُ بالزكام وتناولتُ الدواء', trapWhy: 'ترجمه‌ی تحت‌اللفظیِ «خوردن» از فارسی یکی از پرتکرارترین تله‌هاست!' },
    vocab:     { label: 'واژگان', cefr: 'B1', faLevel: 'میانه', pct: 68, cueP: 'سعيد بالتعارف مع زملائي الجدد.', cueD: 'سَعِيدٌ بِالتَّعَارُفِ مَعَ زُمَلَائِي الجُدُدِ.', cueFa: 'از آشنایی با هم‌کلاسی‌های جدیدم خوشحالم.', trapWrong: 'تعارف = تعارف ایرانی', trapRight: 'تعارف = آشنایی با هم', trapWhy: '«تعارف» در عربی یعنی همدیگر را شناختن و آشنا شدن.' }
  };

  const DICT = {
    'أشغال': { d: 'أَشْغَال', trap: true, mean: 'کارها و مشغله‌ها (جمعِ شُغل — نه زباله!)' },
    'تناول': { d: 'تَنَاوُل', trap: true, mean: 'مصرف کردن / خوردن دارو یا غذا (درست‌تر از أكل الدواء)' },
    'تعارف': { d: 'تَعَارُف', trap: true, mean: 'آشنایی با همدیگر (نه تعارفِ ایرانی)' },
    'استمرار': { d: 'اِسْتِمْرَار', trap: false, mean: 'تداوم و پیوستگی (ریشه: م · ر · ر)' }
  };

  const DIALECT_CONV = [
    { fa: 'حالت چطوره؟', fusha: { p: 'كيف حالك؟', d: 'كَيْفَ حَالُكَ؟' }, iraqi: { p: 'شلونك؟', d: 'شْلُونَك؟' }, shami: { p: 'كيفك؟', d: 'كِيفَك؟' } },
    { fa: 'بی‌زحمت', fusha: { p: 'من فضلك', d: 'مِنْ فَضْلِكَ' }, iraqi: { p: 'بلا زحمة', d: 'بَلَا زَحْمَة' }, shami: { p: 'لو سمحت', d: 'لَوْ سَمَحْت' } }
  ];

  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); } catch (_) { return {}; }
  }
  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        budgetMin: store.budgetMin,
        focus: store.focus,
        rhythm: store.rhythm,
        skillPct: Object.fromEntries(ALLOW_SKILLS.map((k) => [k, store.skills[k].pct])),
        notes: store.notes
      }));
    } catch (_) {}
  }

  function normSkill(raw, title) {
    if (raw === 'vocabulary' || raw === 'vocab') return 'vocab';
    if (ALLOW_SKILLS.includes(raw)) return raw;
    const t = String(title || '');
    if (/مکالمه|هم.?سخن|گفتگو|صحبت|لهجه/.test(t)) return 'speaking';
    if (/شنید|صوت|پادکست/.test(t)) return 'listening';
    if (/خوان|متن|خبر|بیت|تحلیل/.test(t)) return 'reading';
    if (/واژه|لغت|کلمه|اصطلاح/.test(t)) return 'vocab';
    return 'writing';
  }

  function toStorageTask(t) {
    const sk = normSkill(t.skill || t.skillId, t.title);
    const mins = Number(t.minutes || t.mins) || 5;
    return {
      id: t.id || `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      skill: sk,
      skillId: sk === 'vocab' ? 'vocabulary' : sk,
      title: String(t.title || 'گام یادگیری'),
      minutes: mins,
      mins: mins,
      done: !!t.done
    };
  }

  function toLocalKey(d) {
    if (typeof window.dateKey === 'function') return window.dateKey(d);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getOffsetDate(offset) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    return d;
  }

  function buildWeekDays() {
    const todayKey = toLocalKey(getOffsetDate(0));
    const yestKey = toLocalKey(getOffsetDate(-1));
    const list = typeof window.getWeekDays === 'function' ? window.getWeekDays() : [];
    if (list.length === 7) {
      return list.map((w) => {
        const dObj = w.dateObj || new Date();
        let num = dObj.getDate();
        try {
          const faNum = dObj.toLocaleDateString('fa-IR-u-nu-latn', { day: 'numeric' });
          if (/^\d+$/.test(faNum)) num = Number(faNum);
        } catch (_) {}
        let full = `${w.name} ${w.date || ''}`.trim();
        try {
          full = dObj.toLocaleDateString('fa-IR', { weekday: 'long', day: 'numeric', month: 'long' });
        } catch (_) {}
        return {
          key: w.key,
          short: w.name ? w.name.charAt(0) : 'ر',
          num,
          full,
          isToday: w.key === todayKey,
          isYesterday: w.key === yestKey
        };
      });
    }
    const out = [];
    for (let i = -3; i <= 3; i++) {
      const d = getOffsetDate(i);
      const k = toLocalKey(d);
      out.push({
        key: k,
        short: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'][(d.getDay() + 1) % 7],
        num: d.getDate(),
        full: d.toLocaleDateString('fa-IR', { weekday: 'long', day: 'numeric', month: 'long' }),
        isToday: k === todayKey,
        isYesterday: k === yestKey
      });
    }
    return out;
  }

  function getPlannerObj() {
    if (typeof window.loadPlannerNew === 'function') return window.loadPlannerNew();
    try {
      const raw = JSON.parse(localStorage.getItem('siraj-planner') || '{}');
      if (!raw.days) raw.days = {};
      return raw;
    } catch (_) { return { days: {} }; }
  }

  function persistPlanner(pl) {
    if (typeof window.savePlanner === 'function') {
      window.savePlanner(pl);
    } else {
      try { localStorage.setItem('siraj-planner', JSON.stringify(pl)); } catch (_) {}
    }
    try { if (typeof window.renderNegahBento === 'function') window.renderNegahBento(true); } catch (_) {}
  }

  function seedIfCompletelyEmpty() {
    const pl = getPlannerObj();
    const hasAnyTask = Object.values(pl.days || {}).some((d) => Array.isArray(d.tasks) && d.tasks.length > 0);
    if (hasAnyTask) return;
    const todayKey = toLocalKey(getOffsetDate(0));
    const yestKey = toLocalKey(getOffsetDate(-1));
    pl.days[yestKey] = {
      hours: {},
      tasks: [
        toStorageTask({ id: 'y1', skill: 'listening', title: 'شنیدار گفتگوی کوتاه', minutes: 6, done: true }),
        toStorageTask({ id: 'y2', skill: 'writing', title: 'اصلاح ۳ جمله‌ی روزمره', minutes: 6, done: false })
      ]
    };
    pl.days[todayKey] = {
      hours: {},
      tasks: [
        toStorageTask({ id: 't1', skill: 'writing', title: 'اصلاح ۳ جمله‌ی کاری با تله‌یاب فارسی', minutes: 7, done: false }),
        toStorageTask({ id: 't2', skill: 'speaking', title: 'سفارش و گپ کوتاه در کافه‌ی بغداد (عراقی)', minutes: 8, done: false }),
        toStorageTask({ id: 't3', skill: 'vocab', title: 'تثبیت ۵ واژه‌ی پرکاربرد و تله‌های فارسی', minutes: 5, done: false })
      ]
    };
    persistPlanner(pl);
  }

  const savedPrefs = loadPrefs();
  const store = {
    todayKey: toLocalKey(getOffsetDate(0)),
    selectedDay: toLocalKey(getOffsetDate(0)),
    carryoverDismissed: false,
    budgetMin: savedPrefs.budgetMin || 20,
    focus: savedPrefs.focus || 'adaptive',
    rhythm: savedPrefs.rhythm || 'chain',
    sound: 'mute',
    undoStack: [],
    skills: JSON.parse(JSON.stringify(SKILLS_META)),
    notes: Array.isArray(savedPrefs.notes) ? savedPrefs.notes : [
      { text: 'تناول الدواء (دارو خوردن) — نه أكل الدواء!', time: 'دیروز' },
      { text: 'أشغال = کارها و مشغله‌ها (جمع شغل)', time: 'دیروز' }
    ]
  };
  if (savedPrefs.skillPct) {
    ALLOW_SKILLS.forEach((k) => {
      if (typeof savedPrefs.skillPct[k] === 'number') store.skills[k].pct = savedPrefs.skillPct[k];
    });
  }

  function getDayTasks(key = store.selectedDay) {
    const pl = getPlannerObj();
    const dd = (pl.days && pl.days[key]) || { tasks: [] };
    return (Array.isArray(dd.tasks) ? dd.tasks : []).map(toStorageTask);
  }

  function setDayTasks(key, tasks) {
    const pl = getPlannerObj();
    if (!pl.days[key]) pl.days[key] = { hours: {}, tasks: [] };
    pl.days[key].tasks = tasks.map(toStorageTask);
    persistPlanner(pl);
  }

  function getStreakDays() {
    const pl = getPlannerObj();
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const k = toLocalKey(getOffsetDate(-i));
      const dd = (pl.days && pl.days[k]) || {};
      const hasDone = Array.isArray(dd.tasks) && dd.tasks.some((t) => t.done);
      if (hasDone) streak++;
      else if (i === 0) continue;
      else break;
    }
    return streak || 6;
  }

  /* 4. UI STATE */
  const ui = {
    slotState: 'A', // 'A' | 'B' | 'C'
    compTab: 'chat',
    toolAcrab: false,
    convIdx: 0,
    qaDur: 10,
    dragId: null,
    openMobMenuId: null,
    diffMessage: '',
    pmSkill: null,
    pmTaskId: null,
    pmAcrab: false,
    messages: [
      { role: 'ai', text: 'سلام! بپرس یا بگو «یه تمرین ۵ دقیقه‌ای به صف اضافه کن» تا همین الان بچینمش.' }
    ],
    zoOpen: false,
    zoTaskId: null,
    zoRunning: false,
    zoBreak: false,
    zoDone: false,
    zoLeft: 420,
    zoTotal: 420,
    zoTimer: null,
    zoZen: false,
    zoAcrab: false,
    vol: 0.35
  };

  function pushUndo() {
    const pl = getPlannerObj();
    store.undoStack.push({
      days: JSON.parse(JSON.stringify(pl.days || {})),
      carryoverDismissed: store.carryoverDismissed
    });
    if (store.undoStack.length > 15) store.undoStack.shift();
  }

  function undoLast() {
    const snap = store.undoStack.pop();
    if (!snap) return;
    const pl = getPlannerObj();
    pl.days = snap.days;
    store.carryoverDismissed = snap.carryoverDismissed;
    ui.diffMessage = '';
    persistPlanner(pl);
    renderAll();
    showToast('تغییر قبلی بازگردانده شد.');
  }

  let toastTimer = null;
  function showToast(msg, withUndo = false) {
    ensureGlobalOverlays();
    const t = $('pbToast');
    if (!t) return;
    $('pbToastText').textContent = msg;
    $('pbToastUndo').style.display = withUndo && store.undoStack.length ? 'inline-flex' : 'none';
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), withUndo ? 4500 : 2500);
  }

  /* 5. RIGHT COMMAND SLOT RENDERER (Desktop #panelContent + Mobile Sheet) */
  function buildSlotNode() {
    const root = el('div', { className: 'pb-slot-root' });

    // STATE A: هدایت‌گر سراج + ◉ ژَرفا Launch Bar
    const stateA = el('div', { className: `pb-slot-state${ui.slotState === 'A' ? ' active' : ''}` });

    const bSeg = el('div', { className: 'pb-seg-4' });
    [10, 20, 30, 45].forEach((m) => {
      bSeg.appendChild(el('button', {
        type: 'button',
        className: `pb-seg-opt pb-num${store.budgetMin === m ? ' active' : ''}`,
        text: `${toFa(m)} دق`,
        onClick: () => { store.budgetMin = m; savePrefs(); renderSlotEverywhere(); }
      }));
    });

    const fGrid = el('div', { className: 'pb-focus-grid' });
    [['adaptive', 'تطبیقی'], ['speaking', 'هم‌سخن'], ['reading', 'خواندن'], ['writing', 'نوشتن'], ['listening', 'شنیدن'], ['vocab', 'واژگان']].forEach(([k, lbl]) => {
      fGrid.appendChild(el('button', {
        type: 'button',
        className: `pb-focus-pill${store.focus === k ? ' active' : ''}`,
        text: lbl,
        onClick: () => { store.focus = k; savePrefs(); renderSlotEverywhere(); }
      }));
    });

    const promptInput = el('input', {
      type: 'text',
      className: 'pb-text-input',
      id: 'pbCoachPrompt',
      maxlength: 120,
      autocomplete: 'off',
      placeholder: 'مثلاً: ۱۷ دقیقه وقت دارم، بیشتر مکالمه عراقی...'
    });

    const diffBar = el('div', { className: `pb-diff-bar${ui.diffMessage ? ' show' : ''}` }, [
      el('span', { className: 'pb-num', text: ui.diffMessage }),
      el('button', { type: 'button', className: 'pb-btn-ghost accent', style: { height: '24px', fontSize: '11px' }, text: 'بازگشت', onClick: undoLast })
    ]);

    const coachCard = el('section', { className: 'pb-glass-card pb-coach-card', 'aria-label': 'هدایت‌گر سراج' }, [
      el('div', { className: 'pb-card-head' }, [
        el('span', { className: 'pb-card-title-row' }, [
          el('span', { style: { color: 'var(--pb-accent)' }, text: '✦' }),
          el('span', { text: 'هدایت‌گر سراج' })
        ]),
        el('span', { className: 'pb-chip pb-num', text: `${toFa(store.budgetMin)} دقیقه` })
      ]),
      el('div', {}, [el('span', { className: 'pb-field-label', text: 'بودجه‌ی زمانی' }), bSeg]),
      el('div', {}, [el('span', { className: 'pb-field-label', text: 'تمرکز دلخواه' }), fGrid]),
      promptInput,
      el('button', {
        type: 'button',
        className: 'pb-btn-primary',
        style: { width: '100%' },
        onClick: () => runCoachReplan(promptInput.value)
      }, [el('span', { text: '✦ بازچینی صف با سراج' })]),
      diffBar
    ]);

    const rMap = { chain: 'زنجیره‌ای', pomodoro: 'پومودورو', deep: 'عمیق' };
    const sMap = { mute: 'بی‌صدا', rain: 'باران', brown: 'قهوه‌ای', library: 'کتابخانه' };

    const playSvg = svgEl('svg', { class: 'pb-ic', viewBox: '0 0 24 24' });
    playSvg.appendChild(svgEl('polygon', { points: '7 4 20 12 7 20 7 4', fill: 'currentColor', stroke: 'none' }));

    const zharfaBar = el('div', { className: 'pb-zharfa-launch-bar', 'aria-label': 'ورود به ژرفا' }, [
      el('button', {
        type: 'button',
        className: 'pb-zharfa-main-trigger',
        onClick: () => setSlotState('B', false)
      }, [
        el('span', { className: 'pb-zharfa-ring', 'aria-hidden': 'true' }, el('span', { className: 'pb-zharfa-ring-core' })),
        el('span', { className: 'pb-zharfa-meta' }, [
          el('span', { className: 'pb-zharfa-title-line' }, [
            el('span', { className: 'pb-zharfa-name', text: 'ژَرفا' }),
            el('span', { className: 'pb-zharfa-preset-tag', text: `${rMap[store.rhythm]} · ${sMap[store.sound]}` })
          ]),
          el('span', { className: 'pb-zharfa-sub', text: 'اتاق تمرکز و تایمر' })
        ])
      ]),
      el('span', { className: 'pb-zharfa-divider', 'aria-hidden': 'true' }),
      el('button', {
        type: 'button',
        className: 'pb-zharfa-quick-play',
        title: 'ورود مستقیم به اتاق ژَرفا (Shift+F)',
        'aria-label': 'ورود مستقیم به اتاق ژَرفا',
        onClick: () => openZharfaRoom()
      }, playSvg)
    ]);

    stateA.append(coachCard, zharfaBar);

    // STATE B: پنل تنظیمات ژَرفا
    const stateB = el('div', { className: `pb-slot-state${ui.slotState === 'B' ? ' active' : ''}` });
    const rList = el('div', { className: 'pb-rhythm-list' });
    [
      ['chain', 'زنجیره‌ای', 'اجرای پشت‌سرهم صف امروز'],
      ['pomodoro', 'پومودورو', '۲۵ دقیقه تمرکز · ۵ استراحت'],
      ['deep', 'عمیق', '۴۵ دقیقه بدون وقفه']
    ].forEach(([id, title, sub]) => {
      rList.appendChild(el('button', {
        type: 'button',
        className: `pb-rhythm-card${store.rhythm === id ? ' active' : ''}`,
        onClick: () => { store.rhythm = id; savePrefs(); renderSlotEverywhere(); }
      }, [
        el('div', {}, [
          el('div', { style: { fontSize: '12px', fontWeight: '700' }, text: title }),
          el('div', { style: { fontSize: '10.5px', color: 'var(--pb-text-3)' }, text: sub })
        ]),
        store.rhythm === id ? el('span', { className: 'pb-copper-badge', text: 'فعال' }) : null
      ]));
    });

    const sGrid = el('div', { className: 'pb-sound-grid' });
    [['mute', 'بی‌صدا'], ['rain', 'باران آرام'], ['brown', 'نویز قهوه‌ای'], ['library', 'کتابخانه']].forEach(([id, lbl]) => {
      const active = store.sound === id;
      const eq = active && id !== 'mute'
        ? el('span', { className: 'pb-eq-4', 'aria-hidden': 'true' }, [el('span'), el('span'), el('span'), el('span')])
        : null;
      sGrid.appendChild(el('button', {
        type: 'button',
        className: `pb-sound-pill${active ? ' active' : ''}`,
        onClick: () => {
          store.sound = id;
          SoundEngine.setMode(id);
          renderSlotEverywhere();
          if (ui.zoOpen) renderZoSounds();
        }
      }, [el('span', { text: lbl }), eq]));
    });

    const volSlider = el('input', {
      type: 'range',
      className: 'pb-vol-range',
      min: 0, max: 1, step: 0.05,
      value: ui.vol,
      'aria-label': 'بلندی صدا',
      onInput: (e) => { ui.vol = Number(e.target.value); SoundEngine.setVolume(ui.vol); }
    });

    const nextTask = getDayTasks(store.todayKey).find((t) => !t.done);
    const nextBox = el('div', {
      style: { padding: '10px 12px', borderRadius: '12px', background: 'var(--pb-glass-inset)', border: '1px solid var(--pb-border)', fontSize: '12px' }
    }, nextTask ? [
      el('div', { style: { fontSize: '10.5px', color: 'var(--pb-text-3)', marginBottom: '3px' }, text: 'گام بعدی آماده‌ی شروع:' }),
      el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' } }, [
        el('strong', { style: { fontSize: '12px' }, text: nextTask.title }),
        el('span', { className: 'pb-num', style: { color: 'var(--pb-copper)', fontWeight: '700', whiteSpace: 'nowrap' }, text: `${toFa(nextTask.minutes)} دق` })
      ])
    ] : el('span', { style: { color: 'var(--pb-emerald)' }, text: 'تمام گام‌های امروز تکمیل شده — آماده‌ی تمرکز آزاد.' }));

    stateB.appendChild(el('section', { className: 'pb-glass-card pb-zharfa-panel', 'aria-label': 'پنل تنظیمات ژرفا' }, [
      el('div', { className: 'pb-card-head' }, [
        el('button', { type: 'button', className: 'pb-btn-ghost', style: { paddingRight: '0' }, text: '→ بازگشت به هدایت‌گر', onClick: () => setSlotState('A', false) }),
        el('span', { className: 'pb-copper-badge', text: '◉ ژَرفا' })
      ]),
      el('div', {}, [el('span', { className: 'pb-field-label', text: 'ریتم تمرکز' }), rList]),
      el('div', {}, [
        el('span', { className: 'pb-field-label', text: 'فضای صوتی محیط' }),
        sGrid,
        el('div', { className: 'pb-vol-row' }, [el('span', { text: 'بلندی صدا' }), volSlider])
      ]),
      nextBox,
      el('button', {
        type: 'button',
        className: 'pb-btn-copper',
        style: { width: '100%', justifyContent: 'space-between' },
        onClick: () => openZharfaRoom()
      }, [
        el('span', { text: '◉ ورود به اتاقِ ژَرفا' }),
        el('kbd', { className: 'pb-kbd', dir: 'ltr', style: { background: 'rgba(8,18,38,0.16)', color: '#081226' }, text: 'Shift+F' })
      ])
    ]));

    // STATE C: هم‌نشین سراج
    const stateC = el('div', { className: `pb-slot-state${ui.slotState === 'C' ? ' active' : ''}` });
    const compCard = el('section', { className: 'pb-glass-card pb-companion-card', id: 'pbCompanionCard', 'aria-label': 'هم‌نشین سراج' });

    const expandSvg = svgEl('svg', { class: 'pb-ic pb-ic-xs', viewBox: '0 0 24 24' });
    [['15 3 21 3 21 9'], ['9 21 3 21 3 15']].forEach(([pts]) => expandSvg.appendChild(svgEl('polyline', { points: pts })));
    expandSvg.appendChild(svgEl('line', { x1: 21, y1: 3, x2: 14, y2: 10 }));
    expandSvg.appendChild(svgEl('line', { x1: 3, y1: 21, x2: 10, y2: 14 }));

    const compHead = el('div', { className: 'pb-card-head' }, [
      el('button', { type: 'button', className: 'pb-btn-ghost', style: { paddingRight: '0' }, text: '→ بازگشت', onClick: () => setSlotState('A', false) }),
      el('strong', { style: { fontSize: '13px' }, text: 'هم‌نشین سراج' }),
      el('button', {
        type: 'button', className: 'pb-icon-btn', title: 'تمام‌صفحه', style: { width: '28px', height: '28px' },
        onClick: () => compCard.classList.toggle('fullscreen')
      }, expandSvg)
    ]);

    const compSeg = el('div', { className: 'pb-seg-2' }, [
      el('button', { type: 'button', className: `pb-seg-opt${ui.compTab === 'chat' ? ' active' : ''}`, text: 'گفتگو', onClick: () => { ui.compTab = 'chat'; renderSlotEverywhere(); } }),
      el('button', { type: 'button', className: `pb-seg-opt${ui.compTab === 'tools' ? ' active' : ''}`, text: 'ابزارک سریع', onClick: () => { ui.compTab = 'tools'; renderSlotEverywhere(); } })
    ]);

    const chatList = el('div', { className: 'pb-chat-list' });
    ui.messages.forEach((m) => chatList.appendChild(el('div', { className: `pb-bubble ${m.role}`, text: m.text })));

    const sugRow = el('div', { style: { display: 'flex', gap: '5px', flexWrap: 'wrap' } },
      ['تله‌های فارسی‌زدگی رو بگو', 'یه تمرین ۵ دقیقه‌ای به صف اضافه کن'].map((txt) =>
        el('button', { type: 'button', className: 'pb-chip', style: { height: '24px', fontSize: '10.5px' }, text: txt, onClick: () => handleCompSend(txt) })
      )
    );

    const chatInput = el('input', { type: 'text', className: 'pb-text-input', id: 'pbCompChatInput', maxlength: 180, placeholder: 'سؤالت را بنویس...' });
    const chatForm = el('form', {
      style: { display: 'flex', gap: '6px' },
      onSubmit: (e) => { e.preventDefault(); handleCompSend(chatInput.value); chatInput.value = ''; }
    }, [chatInput, el('button', { type: 'submit', className: 'pb-btn-outline', text: 'ارسال' })]);

    const chatPane = el('div', { style: { display: ui.compTab === 'chat' ? 'flex' : 'none', flexDirection: 'column', gap: '8px', flex: '1', minHeight: '0' } }, [chatList, sugRow, chatForm]);

    // Quick Tools
    const selectedWord = ui.selectedToolWord || 'أشغال';
    const wInfo = DICT[selectedWord];
    const toolsPane = el('div', { style: { display: ui.compTab === 'tools' ? 'flex' : 'none', flexDirection: 'column', gap: '10px' } }, [
      el('div', { style: { padding: '10px', borderRadius: '12px', background: 'var(--pb-glass-inset)', border: '1px solid var(--pb-border)', display: 'flex', flexDirection: 'column', gap: '7px' } }, [
        el('div', { className: 'pb-card-head' }, [
          el('strong', { style: { fontSize: '12px' }, text: 'واژه‌یاب و تله‌یاب' }),
          el('button', { type: 'button', className: `pb-chip${ui.toolAcrab ? ' active' : ''}`, style: { height: '22px', fontSize: '10px' }, text: 'اعراب', onClick: () => { ui.toolAcrab = !ui.toolAcrab; renderSlotEverywhere(); } })
        ]),
        el('div', { style: { display: 'flex', gap: '5px', flexWrap: 'wrap' } },
          Object.keys(DICT).map((k) => el('button', {
            type: 'button', className: `pb-chip pb-ar${k === selectedWord ? ' active' : ''}`, text: k,
            onClick: () => { ui.selectedToolWord = k; renderSlotEverywhere(); }
          }))
        ),
        el('div', { style: { fontSize: '11.5px', color: 'var(--pb-text-2)', lineHeight: '1.65' } }, [
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' } }, [
            el('strong', { className: 'pb-ar', style: { fontSize: '14.5px', color: 'var(--pb-text-1)' }, text: ui.toolAcrab ? wInfo.d : selectedWord }),
            wInfo.trap ? el('span', { className: 'pb-trap-badge', text: 'تله‌ی فارسی' }) : null
          ]),
          el('div', { text: wInfo.mean })
        ])
      ]),
      el('div', { style: { padding: '10px', borderRadius: '12px', background: 'var(--pb-glass-inset)', border: '1px solid var(--pb-border)', display: 'flex', flexDirection: 'column', gap: '7px' } }, [
        el('strong', { style: { fontSize: '12px' }, text: 'لهجه‌برگردان سریع' }),
        el('div', { style: { display: 'flex', gap: '5px', flexWrap: 'wrap' } },
          DIALECT_CONV.map((c, i) => el('button', {
            type: 'button', className: `pb-chip${i === ui.convIdx ? ' active' : ''}`, text: c.fa,
            onClick: () => { ui.convIdx = i; renderSlotEverywhere(); }
          }))
        ),
        el('div', { style: { display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '11.5px' } },
          [['فصیح', DIALECT_CONV[ui.convIdx].fusha], ['عراقی', DIALECT_CONV[ui.convIdx].iraqi], ['شامی', DIALECT_CONV[ui.convIdx].shami]].map(([lbl, obj]) =>
            el('div', { style: { display: 'flex', justifyContent: 'space-between', padding: '5px 8px', borderRadius: '8px', background: 'var(--pb-glass-subtle)' } }, [
              el('span', { style: { color: 'var(--pb-text-3)' }, text: lbl }),
              el('strong', { className: 'pb-ar', text: ui.toolAcrab ? obj.d : obj.p })
            ])
          )
        )
      ])
    ]);

    compCard.append(compHead, compSeg, chatPane, toolsPane);
    stateC.appendChild(compCard);

    root.append(stateA, stateB, stateC);
    setTimeout(() => { chatList.scrollTop = chatList.scrollHeight; }, 0);
    return root;
  }

  function renderSlotEverywhere() {
    const pc = $('panelContent');
    if (pc && window.currentView === 'planner') {
      clearEl(pc);
      pc.appendChild(buildSlotNode());
    }
    const ms = $('pbMobileSheet');
    if (ms && ms.classList.contains('open')) {
      clearEl(ms);
      ms.appendChild(buildSlotNode());
    }
  }

  function setSlotState(next, openSheetOnMobile = false) {
    ui.slotState = next;
    renderSlotEverywhere();
    if (openSheetOnMobile && window.innerWidth <= 900) {
      ensureGlobalOverlays();
      const ms = $('pbMobileSheet');
      clearEl(ms);
      ms.appendChild(buildSlotNode());
      ms.classList.add('open');
      $('pbSheetScrim').classList.add('open');
    }
    if (next === 'C') {
      setTimeout(() => {
        const inp = $('pbCompChatInput');
        if (inp) inp.focus();
      }, 120);
    }
  }

  function closeMobileSheet() {
    const ms = $('pbMobileSheet');
    const sc = $('pbSheetScrim');
    if (ms) ms.classList.remove('open');
    if (sc) sc.classList.remove('open');
  }

  function runCoachReplan(rawText) {
    const txt = toEn(rawText || '');
    let budget = store.budgetMin;
    const numMatch = txt.match(/\b(\d{1,2})\b/);
    if (numMatch) budget = Math.max(5, Math.min(60, Number(numMatch[1])));
    const dialect = /عراقی/.test(txt) ? 'عراقی' : (/شامی/.test(txt) ? 'شامی' : 'فصیح');

    let picked = [];
    if (/مکالمه|هم.?سخن|صحبت/.test(txt)) picked.push('speaking');
    if (/نوشتن|نگارش/.test(txt)) picked.push('writing');
    if (/خواندن|خبر|متن/.test(txt)) picked.push('reading');
    if (/شنیدن|صوت/.test(txt)) picked.push('listening');
    if (/واژه|لغت/.test(txt)) picked.push('vocab');
    if (picked.length === 0) picked = store.focus !== 'adaptive' ? [store.focus, 'vocab'] : ['writing', 'speaking', 'vocab'];

    pushUndo();
    store.selectedDay = store.todayKey;
    const share = Math.max(4, Math.floor(budget / picked.length));
    const newTasks = picked.map((sk, i) => toStorageTask({
      id: `rp-${Date.now()}-${i}`,
      skill: sk,
      title: sk === 'speaking' ? `گفتگوی کوتاه با لهجه ${dialect}` : `تمرین هدفمند ${store.skills[sk].label}`,
      minutes: i === picked.length - 1 ? Math.max(4, budget - share * (picked.length - 1)) : share,
      done: false
    }));
    setDayTasks(store.todayKey, newTasks);
    ui.diffMessage = `صف بر اساس ${toFa(budget)} دقیقه بازچینی شد`;
    renderAll();
    closeMobileSheet();
  }

  function handleCompSend(raw) {
    const txt = String(raw || '').trim();
    if (!txt) return;
    ui.messages.push({ role: 'user', text: txt });
    if (/اضافه|تمرین/.test(txt)) {
      pushUndo();
      const tasks = getDayTasks(store.todayKey);
      tasks.push(toStorageTask({ id: `ai-${Date.now()}`, skill: 'listening', title: 'شنیدار سریع ۵ دقیقه‌ای', minutes: 5, done: false }));
      setDayTasks(store.todayKey, tasks);
      renderMainQueue();
      ui.messages.push({ role: 'ai', text: 'انجام شد! یک تمرین «شنیدن» ۵ دقیقه‌ای به انتهای صف امروزت اضافه کردم.' });
    } else if (/تله/.test(txt)) {
      ui.messages.push({ role: 'ai', text: 'سه تله‌ی پرتکرار فارسی‌زبان‌ها: «تناول الدواء» (نه أكل الدواء)، «أشغال» یعنی کارها و مشغله‌ها (نه زباله!)، و «تعارف» یعنی آشنایی با هم.' });
    } else {
      ui.messages.push({ role: 'ai', text: `نکته‌ی خوبی پرسیدی! برای «${txt}» پیشنهاد می‌کنم آن را در یک جمله‌ی کوتاه روزمره در اتاقِ ژَرفا تمرین کنی.` });
    }
    renderSlotEverywhere();
  }

  /* 6. MAIN COLUMN RENDERER («صفِ اجرای امروز» INSIDE #view-planner) */
  function renderMainQueue() {
    const view = $('view-planner');
    if (!view) return;
    clearEl(view);

    const scroll = el('div', { className: 'pb-view-scroll' });
    const wrap = el('div', { className: 'pb-main-wrap' });

    // Mobile 2-button command bar (<900px)
    const mobBar = el('div', { className: 'pb-mobile-cmd-bar' }, [
      el('button', { type: 'button', className: 'pb-btn-outline', style: { flex: '1', height: '42px' }, text: '✦ هدایت‌گر', onClick: () => setSlotState('A', true) }),
      el('div', { style: { flex: '1.15', display: 'flex', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--pb-copper-border)', background: 'var(--pb-copper-soft)' } }, [
        el('button', { type: 'button', style: { flex: '1', height: '40px', background: 'none', border: 'none', fontFamily: 'inherit', fontSize: '12.5px', fontWeight: '700', color: 'var(--pb-copper-ink)', cursor: 'pointer' }, text: '◉ ژَرفا', onClick: () => setSlotState('B', true) }),
        el('button', { type: 'button', 'aria-label': 'ورود مستقیم به ژرفا', style: { width: '42px', height: '40px', background: 'none', border: 'none', borderRight: '1px solid var(--pb-copper-border)', color: 'var(--pb-copper)', display: 'grid', placeItems: 'center', cursor: 'pointer' }, text: '▶', onClick: () => openZharfaRoom() })
      ])
    ]);

    // 7-day Week Strip + Progress Readout
    const days = buildWeekDays();
    const curDayObj = days.find((d) => d.key === store.selectedDay) || days.find((d) => d.isToday) || days[0];
    store.selectedDay = curDayObj.key;

    const strip = el('div', { className: 'pb-week-strip', role: 'tablist', 'aria-label': 'نوار هفته' });
    days.forEach((d) => {
      const dt = getDayTasks(d.key);
      const total = dt.length;
      const done = dt.filter((t) => t.done).length;
      let dot = 'empty';
      if (total > 0 && done === total) dot = 'done';
      else if (d.key < store.todayKey && total > done) dot = 'partial';
      else if (d.isToday) dot = 'today-dot';
      else if (total > 0) dot = 'planned';

      strip.appendChild(el('button', {
        type: 'button',
        className: `pb-day-btn${d.key === store.selectedDay ? ' active' : ''}`,
        onClick: () => { store.selectedDay = d.key; renderMainQueue(); }
      }, [
        el('span', { className: 'pb-day-lbl', text: d.isToday ? 'امروز' : d.short }),
        el('span', { className: 'pb-day-num pb-num', text: toFa(d.num) }),
        el('span', { className: `pb-day-dot ${dot}` })
      ]));
    });

    const curTasks = getDayTasks(store.selectedDay);
    const totalMin = curTasks.reduce((a, b) => a + b.minutes, 0);
    const doneMin = curTasks.reduce((a, b) => a + (b.done ? b.minutes : 0), 0);
    const pct = totalMin > 0 ? Math.round((doneMin / totalMin) * 100) : 0;

    const topbar = el('div', { className: 'pb-glass-card pb-queue-topbar' }, [
      strip,
      el('div', { className: 'pb-progress-readout' }, [
        el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', fontSize: '12px' } }, [
          el('span', { className: 'pb-num' }, [
            el('strong', { text: `${toFa(doneMin)} از ${toFa(totalMin)} دقیقه` }),
            el('span', { style: { color: 'var(--pb-text-3)' }, text: ` · ${toFa(curTasks.length)} گام` })
          ]),
          el('span', { className: 'pb-copper-badge pb-num', text: `${toFa(getStreakDays())} روز` })
        ]),
        el('div', { className: 'pb-progress-track' }, el('div', { className: `pb-progress-fill${totalMin > 0 && doneMin === totalMin ? ' complete' : ''}`, style: { width: `${pct}%` } }))
      ])
    ]);

    wrap.append(mobBar, topbar);

    // Conditional Yesterday Carryover Banner
    const yestObj = days.find((d) => d.isYesterday);
    if (store.selectedDay === store.todayKey && !store.carryoverDismissed && yestObj) {
      const yTasks = getDayTasks(yestObj.key);
      const pending = yTasks.find((t) => !t.done);
      if (pending) {
        wrap.appendChild(el('div', { className: 'pb-carryover-banner' }, [
          el('span', { className: 'pb-num', text: `۱ گام از دیروز ناتمام مانده: ${pending.title} (${toFa(pending.minutes)} دقیقه)` }),
          el('div', { style: { display: 'inline-flex', gap: '6px' } }, [
            el('button', {
              type: 'button', className: 'pb-btn-outline',
              style: { height: '30px', fontSize: '11.5px', borderColor: 'var(--pb-copper-border)', color: 'var(--pb-copper-ink)' },
              text: '+ افزودن به امروز',
              onClick: () => {
                pushUndo();
                setDayTasks(yestObj.key, yTasks.filter((t) => t.id !== pending.id));
                const todayTasks = getDayTasks(store.todayKey);
                todayTasks.unshift(pending);
                setDayTasks(store.todayKey, todayTasks);
                renderAll();
                showToast('گام ناتمام دیروز به ابتدای صف امروز اضافه شد.', true);
              }
            }),
            el('button', {
              type: 'button', className: 'pb-btn-ghost', style: { height: '30px', fontSize: '11.5px' },
              text: 'رد کردن',
              onClick: () => { pushUndo(); store.carryoverDismissed = true; renderMainQueue(); }
            })
          ])
        ]));
      }
    }

    // Queue Heading
    const isPast = curDayObj.key < store.todayKey;
    const headingTxt = curDayObj.isToday ? 'صفِ اجرای امروز' : (isPast ? `گزارش ${toFa(curDayObj.full)} — فقط خواندنی` : `صفِ ${toFa(curDayObj.full)}`);
    wrap.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px', gap: '8px', flexWrap: 'wrap' } }, [
      el('h2', { style: { fontSize: '15.5px', fontWeight: '800', margin: '0' }, text: headingTxt }),
      el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, [
        store.undoStack.length ? el('button', { type: 'button', className: 'pb-btn-ghost accent', text: '↶ بازگشت', onClick: undoLast }) : null,
        el('button', {
          type: 'button',
          className: `pb-chip${ui.slotState === 'C' ? ' active' : ''}`,
          title: 'هم‌نشین و ابزارک سریع (Ctrl+K)',
          text: '✦ هم‌نشین سراج',
          onClick: () => setSlotState(ui.slotState === 'C' ? 'A' : 'C', true)
        })
      ])
    ]));

    // Task List
    const list = el('div', { className: 'pb-task-list', role: 'list' });
    if (isPast) {
      const doneCount = curTasks.filter((t) => t.done).length;
      const unfinished = curTasks.find((t) => !t.done);
      list.appendChild(el('div', { className: 'pb-glass-card', style: { padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' } }, [
        el('div', { className: 'pb-card-head' }, [
          el('span', { className: 'pb-chip', text: 'گزارش روز گذشته — فقط خواندنی' }),
          el('span', { className: 'pb-num', style: { fontSize: '12px', color: 'var(--pb-text-3)' }, text: `${toFa(doneCount)} از ${toFa(curTasks.length)} گام انجام شده` })
        ]),
        ...(curTasks.length ? curTasks.map((t) => el('div', { style: { display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: '10px', background: 'var(--pb-glass-inset)', fontSize: '12.5px' } }, [
          el('span', { style: { textDecoration: t.done ? 'line-through' : 'none', color: t.done ? 'var(--pb-text-3)' : 'var(--pb-text-1)' }, text: `${t.done ? '✓ ' : '• '}${t.title}` }),
          el('span', { className: 'pb-num', style: { color: 'var(--pb-text-3)' }, text: `${toFa(t.minutes)} دق` })
        ])) : [el('div', { style: { fontSize: '12.5px', color: 'var(--pb-text-3)' }, text: 'برای این روز گامی ثبت نشده بود.' })]),
        el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [
          el('button', { type: 'button', className: 'pb-btn-outline', text: 'بازگشت به امروز', onClick: () => { store.selectedDay = store.todayKey; renderMainQueue(); } }),
          unfinished ? el('button', {
            type: 'button', className: 'pb-btn-primary', style: { height: '34px', fontSize: '12px' }, text: 'انتقال گام ناتمام به امروز',
            onClick: () => {
              pushUndo();
              setDayTasks(curDayObj.key, curTasks.filter((x) => x.id !== unfinished.id));
              const tList = getDayTasks(store.todayKey);
              tList.unshift(unfinished);
              setDayTasks(store.todayKey, tList);
              store.selectedDay = store.todayKey;
              renderAll();
              showToast('گام ناتمام به امروز منتقل شد.', true);
            }
          }) : null
        ])
      ]));
    } else if (curTasks.length === 0) {
      list.appendChild(el('div', { className: 'pb-state-card' }, [
        el('strong', { text: 'برای این روز گامی ثبت نشده' }),
        el('span', { style: { fontSize: '12px', color: 'var(--pb-text-3)' }, text: 'پایین صفحه گام سریع اضافه کن یا با هدایت‌گر صف را بچین.' })
      ]));
    } else {
      const firstUndoneIdx = curTasks.findIndex((t) => !t.done);
      curTasks.forEach((task, idx) => {
        const sk = store.skills[task.skill] || store.skills.writing;
        const isFirstUndone = idx === firstUndoneIdx;

        const row = el('article', {
          className: `pb-task-row${task.done ? ' done' : ''}${isFirstUndone ? ' is-first-undone' : ''}`,
          role: 'listitem',
          draggable: 'true'
        });

        row.addEventListener('dragstart', () => { ui.dragId = task.id; row.classList.add('dragging'); });
        row.addEventListener('dragend', () => { ui.dragId = null; row.classList.remove('dragging'); list.querySelectorAll('.drag-over').forEach((n) => n.classList.remove('drag-over')); });
        row.addEventListener('dragover', (e) => { e.preventDefault(); if (ui.dragId && ui.dragId !== task.id) row.classList.add('drag-over'); });
        row.addEventListener('dragleave', () => row.classList.remove('drag-over'));
        row.addEventListener('drop', (e) => {
          e.preventDefault();
          row.classList.remove('drag-over');
          if (!ui.dragId || ui.dragId === task.id) return;
          const items = getDayTasks(store.selectedDay);
          const from = items.findIndex((x) => x.id === ui.dragId);
          const to = items.findIndex((x) => x.id === task.id);
          if (from < 0 || to < 0) return;
          pushUndo();
          const [m] = items.splice(from, 1);
          items.splice(to, 0, m);
          setDayTasks(store.selectedDay, items);
          renderAll();
        });

        const moveUp = () => { if (idx > 0) { pushUndo(); const items = getDayTasks(store.selectedDay); const [m] = items.splice(idx, 1); items.splice(idx - 1, 0, m); setDayTasks(store.selectedDay, items); renderAll(); } };
        const moveDown = () => { if (idx < curTasks.length - 1) { pushUndo(); const items = getDayTasks(store.selectedDay); const [m] = items.splice(idx, 1); items.splice(idx + 1, 0, m); setDayTasks(store.selectedDay, items); renderAll(); } };
        const removeTask = () => { pushUndo(); const items = getDayTasks(store.selectedDay); items.splice(idx, 1); setDayTasks(store.selectedDay, items); renderAll(); showToast(`گام «${task.title}» حذف شد.`, true); };

        const right = el('div', { className: 'pb-task-right' }, [
          el('span', { className: 'pb-drag-grip', text: '⋮⋮', 'aria-hidden': 'true' }),
          el('button', {
            type: 'button',
            className: `pb-check-btn${task.done ? ' done' : ''}`,
            'aria-label': `تکمیل ${task.title}`,
            onClick: () => {
              pushUndo();
              const items = getDayTasks(store.selectedDay);
              const target = items[idx];
              if (target) {
                target.done = !target.done;
                store.skills[target.skill].pct = Math.max(10, Math.min(100, store.skills[target.skill].pct + (target.done ? 4 : -4)));
                savePrefs();
                setDayTasks(store.selectedDay, items);
                renderAll();
              }
            }
          }, task.done ? checkSvg() : null),
          el('div', { style: { minWidth: '0', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
            el('span', { className: `pb-skill-pill ${task.skill}`, text: sk.label }),
            el('span', { className: 'pb-task-title', text: task.title })
          ])
        ]);

        const mobPop = el('div', { className: `pb-mob-menu-pop${ui.openMobMenuId === task.id ? ' open' : ''}` }, [
          el('button', { type: 'button', text: 'بالا بردن ↑', onClick: () => { ui.openMobMenuId = null; moveUp(); } }),
          el('button', { type: 'button', text: 'پایین آوردن ↓', onClick: () => { ui.openMobMenuId = null; moveDown(); } }),
          el('button', { type: 'button', style: { color: 'var(--pb-rose)' }, text: 'حذف ×', onClick: () => { ui.openMobMenuId = null; removeTask(); } })
        ]);
        const mobWrap = el('div', { className: 'pb-mob-menu-wrap' }, [
          el('button', {
            type: 'button', className: 'pb-mini-btn', 'aria-label': 'گزینه‌های گام', text: '⋮',
            onClick: (e) => { e.stopPropagation(); ui.openMobMenuId = ui.openMobMenuId === task.id ? null : task.id; renderMainQueue(); }
          }),
          mobPop
        ]);

        const left = el('div', { className: 'pb-task-left' }, [
          el('div', { className: 'pb-row-tools' }, [
            el('button', { type: 'button', className: 'pb-mini-btn', title: 'بالا', text: '↑', onClick: moveUp }),
            el('button', { type: 'button', className: 'pb-mini-btn', title: 'پایین', text: '↓', onClick: moveDown }),
            el('button', { type: 'button', className: 'pb-mini-btn del', title: 'حذف', text: '×', onClick: removeTask })
          ]),
          mobWrap,
          el('span', { className: 'pb-num', style: { fontSize: '12px', color: 'var(--pb-text-3)', whiteSpace: 'nowrap' }, text: `${toFa(task.minutes)} دقیقه` }),
          el('button', {
            type: 'button',
            className: isFirstUndone ? 'pb-btn-primary' : 'pb-btn-outline',
            style: { height: '32px', padding: '0 12px', fontSize: '11.5px' },
            text: isFirstUndone ? 'شروع ←' : (task.done ? 'مرور' : 'شروع'),
            onClick: () => openPracticeModal(task.skill, task.id, task.title)
          })
        ]);

        row.append(right, left);
        list.appendChild(row);
      });

      if (firstUndoneIdx === -1) {
        list.appendChild(el('div', { className: 'pb-state-card', style: { borderColor: 'var(--pb-emerald-border)', background: 'var(--pb-emerald-soft)' } }, [
          el('strong', { style: { fontSize: '15px' }, text: 'برنامه‌ی امروز کامل شد ✓' }),
          el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' } }, [
            el('button', {
              type: 'button', className: 'pb-btn-outline', text: '+ یک گام سبک ۵ دقیقه‌ای',
              onClick: () => {
                pushUndo();
                const items = getDayTasks(store.selectedDay);
                items.push(toStorageTask({ id: `t-${Date.now()}`, skill: 'vocab', title: 'مرور سبک ۴ واژه و تله‌ی فارسی', minutes: 5, done: false }));
                setDayTasks(store.selectedDay, items);
                renderAll();
              }
            }),
            el('button', {
              type: 'button', className: 'pb-btn-primary', style: { height: '34px', fontSize: '12px' },
              text: 'دریافت کارنامه‌ی امروز (PNG)',
              onClick: () => openReportModal('writing', 'جمع‌بندی برنامه‌ی امروز')
            })
          ])
        ]));
      }
    }

    wrap.appendChild(list);

    // Quick-Add Bar (Hidden on past days)
    if (!isPast) {
      const qaSelect = el('select', { className: 'pb-skill-select', 'aria-label': 'انتخاب مهارت' },
        [['writing', 'نوشتن'], ['speaking', 'هم‌سخن'], ['reading', 'خواندن'], ['listening', 'شنیدن'], ['vocab', 'واژگان']].map(([v, lbl]) =>
          el('option', { value: v, text: lbl })
        )
      );
      const durGroup = el('div', { className: 'pb-dur-group' });
      [5, 10, 15, 20].forEach((m) => {
        durGroup.appendChild(el('button', {
          type: 'button',
          className: `pb-dur-opt pb-num${ui.qaDur === m ? ' active' : ''}`,
          text: toFa(m),
          onClick: () => { ui.qaDur = m; renderMainQueue(); }
        }));
      });
      const qaTitle = el('input', {
        type: 'text',
        className: 'pb-text-input',
        maxlength: 80,
        autocomplete: 'off',
        placeholder: 'عنوان کوتاه گام (اختیاری)...',
        style: { flex: '1', minWidth: '150px' }
      });
      const qaForm = el('form', {
        className: 'pb-quick-add',
        onSubmit: (e) => {
          e.preventDefault();
          const sk = ALLOW_SKILLS.includes(qaSelect.value) ? qaSelect.value : 'writing';
          const title = qaTitle.value.trim().slice(0, 80) || `تمرین کوتاه ${store.skills[sk].label}`;
          pushUndo();
          const items = getDayTasks(store.selectedDay);
          items.push(toStorageTask({ id: `qa-${Date.now()}`, skill: sk, title, minutes: ui.qaDur, done: false }));
          setDayTasks(store.selectedDay, items);
          renderAll();
          showToast(`گام «${title}» اضافه شد.`, true);
        }
      }, [qaSelect, durGroup, qaTitle, el('button', { type: 'submit', className: 'pb-btn-outline', text: '+ افزودن' })]);
      wrap.appendChild(qaForm);
    }

    // Utility Row
    wrap.appendChild(el('div', {
      style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 4px 0', borderTop: '1px solid var(--pb-border)', fontSize: '12px', color: 'var(--pb-text-3)', flexWrap: 'wrap', gap: '8px' }
    }, [
      el('span', { text: 'صفِ تمرین امروزت همگام با نِما و تَوان است.' }),
      el('button', {
        type: 'button',
        className: 'pb-btn-ghost accent',
        text: 'کپی برنامه‌ی امروز',
        onClick: () => {
          const lines = getDayTasks(store.selectedDay).map((t, i) => `${toFa(i + 1)}. ${t.title} (${toFa(t.minutes)} دقیقه)`).join('\n');
          const ta = document.createElement('textarea');
          ta.value = `برنامه‌ی امروز سراج:\n${lines}`;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (_) {}
          document.body.removeChild(ta);
          showToast('برنامه‌ی امروز کپی شد.');
        }
      })
    ]));

    scroll.appendChild(wrap);
    view.appendChild(scroll);
  }

  /* 7. GLOBAL OVERLAYS (Zharfa Room + Practice Modal + Report Modal + Mobile Sheet + Toast) */
  function ensureGlobalOverlays() {
    if ($('pbZharfaOverlay')) return;

    // Mobile Bottom Sheet Scrim + Sheet
    document.body.appendChild(el('div', { className: 'pb-sheet-scrim', id: 'pbSheetScrim', onClick: closeMobileSheet }));
    document.body.appendChild(el('div', { className: 'pb-mobile-sheet', id: 'pbMobileSheet', role: 'dialog', 'aria-label': 'هدایت‌گر و ژرفا' }));

    // Zharfa Fullscreen Overlay
    const zo = el('div', { className: 'pb-zharfa-overlay', id: 'pbZharfaOverlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'اتاق ژرفا', 'aria-hidden': 'true' }, [
      el('div', { className: 'pb-zharfa-aurora', 'aria-hidden': 'true' }),
      el('header', { className: 'pb-zo-top' }, [
        el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px' } }, [
          el('span', { className: 'pb-copper-badge', text: '◉ اتاقِ ژَرفا' }),
          el('span', { className: 'pb-chip', id: 'pbZoRhythmBadge', text: 'زنجیره‌ای' })
        ]),
        el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } }, [
          el('button', { type: 'button', className: 'pb-chip', id: 'pbBtnZoZen', text: 'حالت سکوت', onClick: () => { ui.zoZen = !ui.zoZen; renderZharfaRoom(); } }),
          el('button', { type: 'button', className: 'pb-btn-outline', style: { height: '30px', fontSize: '11.5px' }, text: 'خروج (Esc)', onClick: closeZharfaRoom })
        ])
      ]),
      el('div', { className: 'pb-zo-body' }, [
        el('section', { className: 'pb-zo-stage', id: 'pbZoStage' }),
        el('aside', { className: 'pb-zo-side' }, [
          el('div', {}, [
            el('span', { className: 'pb-field-label', text: 'صفِ امروز' }),
            el('div', { id: 'pbZoQueueList', style: { display: 'flex', flexDirection: 'column', gap: '6px' } })
          ]),
          el('div', { style: { paddingTop: '10px', borderTop: '1px solid var(--pb-border)', display: 'flex', flexDirection: 'column', gap: '8px' } }, [
            el('span', { className: 'pb-field-label', text: 'فضای صوتی' }),
            el('div', { id: 'pbZoSoundChips', style: { display: 'flex', gap: '5px', flexWrap: 'wrap' } }),
            el('input', {
              type: 'range', className: 'pb-vol-range', id: 'pbZoVolSlider', min: 0, max: 1, step: 0.05, value: ui.vol, 'aria-label': 'بلندی صدا',
              onInput: (e) => { ui.vol = Number(e.target.value); SoundEngine.setVolume(ui.vol); }
            })
          ]),
          el('div', { style: { paddingTop: '10px', borderTop: '1px solid var(--pb-border)', display: 'flex', flexDirection: 'column', gap: '8px', flex: '1' } }, [
            el('span', { className: 'pb-field-label', text: 'یادداشت سریع نشست' }),
            el('textarea', { className: 'pb-scratch-area', id: 'pbZoNoteInput', placeholder: 'نکته‌ها یا واژه‌های این نشست را بنویس...' }),
            el('button', {
              type: 'button', className: 'pb-btn-outline', style: { width: '100%' }, text: 'ذخیره در کتابخانه‌ی تَوان',
              onClick: () => {
                const inp = $('pbZoNoteInput');
                const val = inp ? inp.value.trim() : '';
                if (!val) return;
                store.notes.unshift({ text: val.slice(0, 120), time: 'همین الان' });
                savePrefs();
                inp.value = '';
                showToast('یادداشت در کتابخانه‌ی تَوان ذخیره شد.');
              }
            })
          ])
        ])
      ])
    ]);
    document.body.appendChild(zo);

    // Practice Modal
    const closePm = () => $('pbPracticeModal').classList.remove('open');
    document.body.appendChild(el('div', { className: 'pb-modal-backdrop', id: 'pbPracticeModal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'نشست تمرین' }, [
      el('div', { className: 'pb-modal-box' }, [
        el('div', { className: 'pb-modal-head' }, [
          el('div', {}, [
            el('h3', { id: 'pbPmTitle', style: { fontSize: '15px', fontWeight: '800', margin: '0' } }),
            el('span', { id: 'pbPmSub', className: 'pb-num', style: { fontSize: '11.5px', color: 'var(--pb-text-3)' } })
          ]),
          el('div', { style: { display: 'inline-flex', gap: '6px', alignItems: 'center' } }, [
            el('button', { type: 'button', className: 'pb-chip', id: 'pbBtnPmAcrab', text: 'اعراب', onClick: () => { ui.pmAcrab = !ui.pmAcrab; renderPracticeModal(); } }),
            el('button', { type: 'button', className: 'pb-icon-btn', 'aria-label': 'بستن', text: '×', onClick: closePm })
          ])
        ]),
        el('div', { className: 'pb-modal-body', id: 'pbPmBody' }),
        el('div', { className: 'pb-modal-foot' }, [
          el('button', { type: 'button', className: 'pb-btn-outline', text: 'بستن', onClick: closePm }),
          el('button', {
            type: 'button', className: 'pb-btn-primary pb-num', text: 'تکمیل و ثبت (+۶٪)',
            onClick: () => {
              if (ui.pmTaskId) {
                const items = getDayTasks(store.selectedDay);
                const t = items.find((x) => x.id === ui.pmTaskId);
                if (t) { t.done = true; setDayTasks(store.selectedDay, items); }
              }
              if (ui.pmSkill && store.skills[ui.pmSkill]) {
                store.skills[ui.pmSkill].pct = Math.min(100, store.skills[ui.pmSkill].pct + 6);
                savePrefs();
              }
              const title = $('pbPmTitle').textContent;
              closePm();
              renderAll();
              openReportModal(ui.pmSkill, title);
            }
          })
        ])
      ])
    ]));

    // Report Modal
    const closeRep = () => $('pbReportModal').classList.remove('open');
    document.body.appendChild(el('div', { className: 'pb-modal-backdrop', id: 'pbReportModal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'کارنامه پایان نشست' }, [
      el('div', { className: 'pb-modal-box', style: { width: 'min(580px,100%)' } }, [
        el('div', { className: 'pb-modal-head' }, [
          el('div', {}, [
            el('h3', { style: { fontSize: '15px', fontWeight: '800', margin: '0' }, text: 'کارنامه‌ی پایانِ نشست (قابل ارسال برای استاد)' }),
            el('span', { style: { fontSize: '11.5px', color: 'var(--pb-text-3)' }, text: 'خروجی مستقیم روی Canvas با فونت خوانا و کد پیگیری' })
          ]),
          el('button', { type: 'button', className: 'pb-icon-btn', 'aria-label': 'بستن', text: '×', onClick: closeRep })
        ]),
        el('div', { className: 'pb-modal-body', style: { alignItems: 'center' } }, [
          el('canvas', { id: 'pbReportCanvas', width: 840, height: 500, style: { width: '100%', height: 'auto', borderRadius: '14px', border: '1px solid var(--pb-border-strong)' } })
        ]),
        el('div', { className: 'pb-modal-foot' }, [
          el('button', { type: 'button', className: 'pb-btn-outline', text: 'بستن', onClick: closeRep }),
          el('button', {
            type: 'button', className: 'pb-btn-primary', text: 'دانلود تصویر گزارش (PNG)',
            onClick: () => {
              const link = document.createElement('a');
              link.download = `siraj-report-${Date.now()}.png`;
              link.href = $('pbReportCanvas').toDataURL('image/png');
              link.click();
              showToast('تصویر کارنامه‌ی نشست دانلود شد.');
            }
          })
        ])
      ])
    ]));

    // Toast
    document.body.appendChild(el('div', { className: 'pb-toast', id: 'pbToast', role: 'status', 'aria-live': 'polite' }, [
      el('span', { id: 'pbToastText' }),
      el('button', { type: 'button', className: 'pb-chip active', id: 'pbToastUndo', style: { display: 'none', height: '24px' }, text: 'بازگشت', onClick: () => { $('pbToast').classList.remove('show'); undoLast(); } })
    ]));
  }

  /* 8. ZHARFA FULLSCREEN ROOM */
  function stopZoTimer() {
    clearInterval(ui.zoTimer);
    ui.zoTimer = null;
    ui.zoRunning = false;
    const zo = $('pbZharfaOverlay');
    if (zo) zo.classList.remove('running');
  }

  function getZoDuration(task) {
    if (store.rhythm === 'pomodoro') return 25 * 60;
    if (store.rhythm === 'deep') return 45 * 60;
    return (task ? task.minutes : 10) * 60;
  }

  function openZharfaRoom(taskId = null) {
    ensureGlobalOverlays();
    closeMobileSheet();
    stopZoTimer();
    const todayTasks = getDayTasks(store.todayKey);
    const target = (taskId && todayTasks.find((t) => t.id === taskId)) || todayTasks.find((t) => !t.done) || todayTasks[0] || null;
    ui.zoOpen = true;
    ui.zoBreak = false;
    ui.zoDone = false;
    ui.zoTaskId = target ? target.id : null;
    ui.zoTotal = getZoDuration(target);
    ui.zoLeft = ui.zoTotal;
    ui.zoAcrab = false;

    const zo = $('pbZharfaOverlay');
    zo.classList.add('open');
    zo.setAttribute('aria-hidden', 'false');
    renderZharfaRoom();
  }

  function closeZharfaRoom() {
    stopZoTimer();
    SoundEngine.stop();
    if (store.sound !== 'mute') { store.sound = 'mute'; renderSlotEverywhere(); }
    ui.zoOpen = false;
    const zo = $('pbZharfaOverlay');
    if (zo) {
      zo.classList.remove('open', 'zen-dim', 'running');
      zo.setAttribute('aria-hidden', 'true');
    }
    renderAll();
  }

  function toggleZoTimer() {
    if (ui.zoDone) return;
    if (ui.zoRunning) { stopZoTimer(); renderZoStage(); return; }
    ui.zoRunning = true;
    $('pbZharfaOverlay').classList.add('running');
    renderZoStage();
    ui.zoTimer = setInterval(() => {
      if (ui.zoLeft > 0) {
        ui.zoLeft -= 1;
        const mm = String(Math.floor(ui.zoLeft / 60)).padStart(2, '0');
        const ss = String(ui.zoLeft % 60).padStart(2, '0');
        const d = $('pbZoDigits');
        if (d) d.textContent = toFa(`${mm}:${ss}`);
        const p = $('pbZoRingProg');
        if (p) p.setAttribute('stroke-dashoffset', (2 * Math.PI * 110 * (ui.zoLeft / Math.max(1, ui.zoTotal))).toFixed(1));
      } else {
        stopZoTimer();
        SoundEngine.chime();
        if (ui.zoBreak) nextAfterBreak();
        else completeZoStep();
      }
    }, 1000);
  }

  function completeZoStep() {
    stopZoTimer();
    SoundEngine.chime();
    const todayTasks = getDayTasks(store.todayKey);
    const t = todayTasks.find((x) => x.id === ui.zoTaskId);
    if (t && !t.done) {
      t.done = true;
      store.skills[t.skill].pct = Math.min(100, store.skills[t.skill].pct + 6);
      savePrefs();
      setDayTasks(store.todayKey, todayTasks);
    }
    const next = todayTasks.find((x) => !x.done);
    if (!next) { ui.zoDone = true; ui.zoBreak = false; renderZharfaRoom(); return; }
    ui.zoBreak = true;
    ui.zoTotal = 120;
    ui.zoLeft = 120;
    renderZharfaRoom();
  }

  function nextAfterBreak() {
    stopZoTimer();
    ui.zoBreak = false;
    const next = getDayTasks(store.todayKey).find((x) => !x.done);
    if (!next) { ui.zoDone = true; renderZharfaRoom(); return; }
    ui.zoTaskId = next.id;
    ui.zoTotal = getZoDuration(next);
    ui.zoLeft = ui.zoTotal;
    renderZharfaRoom();
  }

  function renderZoSounds() {
    const box = $('pbZoSoundChips');
    if (!box) return;
    clearEl(box);
    [['mute', 'بی‌صدا'], ['rain', 'باران'], ['brown', 'قهوه‌ای'], ['library', 'کتابخانه']].forEach(([id, lbl]) => {
      box.appendChild(el('button', {
        type: 'button', className: `pb-chip${store.sound === id ? ' active' : ''}`, text: lbl,
        onClick: () => { store.sound = id; SoundEngine.setMode(id); renderZoSounds(); renderSlotEverywhere(); }
      }));
    });
  }

  function renderZharfaRoom() {
    const rMap = { chain: 'زنجیره‌ای', pomodoro: 'پومودورو', deep: 'عمیق' };
    $('pbZoRhythmBadge').textContent = rMap[store.rhythm];
    $('pbBtnZoZen').classList.toggle('active', ui.zoZen);
    $('pbZharfaOverlay').classList.toggle('zen-dim', ui.zoZen);
    $('pbZoVolSlider').value = ui.vol;
    renderZoSounds();

    const qList = $('pbZoQueueList');
    clearEl(qList);
    getDayTasks(store.todayKey).forEach((t) => {
      qList.appendChild(el('button', {
        type: 'button',
        style: {
          width: '100%', padding: '9px 10px', borderRadius: '10px', textAlign: 'right',
          display: 'flex', justifyContent: 'space-between', gap: '8px', fontSize: '12px', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer',
          background: t.id === ui.zoTaskId && !ui.zoDone ? 'var(--pb-copper-soft)' : 'var(--pb-glass-subtle)',
          border: `1px solid ${t.id === ui.zoTaskId && !ui.zoDone ? 'var(--pb-copper-border)' : 'transparent'}`,
          opacity: t.done ? '0.55' : '1'
        },
        onClick: () => { stopZoTimer(); ui.zoBreak = false; ui.zoDone = false; ui.zoTaskId = t.id; ui.zoTotal = getZoDuration(t); ui.zoLeft = ui.zoTotal; renderZharfaRoom(); }
      }, [
        el('span', { style: { textDecoration: t.done ? 'line-through' : 'none' }, text: `${t.done ? '✓ ' : ''}${t.title}` }),
        el('span', { className: 'pb-num', style: { color: 'var(--pb-text-3)' }, text: `${toFa(t.minutes)} دق` })
      ]));
    });

    renderZoStage();
  }

  function renderZoStage() {
    const stage = $('pbZoStage');
    if (!stage) return;
    clearEl(stage);
    if (ui.zoDone) {
      stage.append(
        el('span', { className: 'pb-copper-badge', text: 'پایانِ نشستِ ژَرفا ✨' }),
        el('h2', { style: { fontSize: '24px', fontWeight: '800' }, text: 'آفرین! صف امروز کامل شد' }),
        el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' } }, [
          el('button', { type: 'button', className: 'pb-btn-copper', text: 'دریافت کارنامه‌ی نشست (PNG)', onClick: () => openReportModal('writing', 'تکمیل صف امروز در اتاق ژَرفا') }),
          el('button', { type: 'button', className: 'pb-btn-outline', style: { height: '40px' }, text: 'بازگشت به بَرنامه', onClick: closeZharfaRoom })
        ])
      );
      return;
    }

    if (ui.zoBreak) {
      const mm = String(Math.floor(ui.zoLeft / 60)).padStart(2, '0');
      const ss = String(ui.zoLeft % 60).padStart(2, '0');
      stage.append(
        el('span', { className: 'pb-copper-badge', text: 'استراحت کوتاه · ۲ دقیقه' }),
        el('h2', { style: { fontSize: '21px', fontWeight: '700' }, text: 'نفس عمیق بکش؛ آماده‌ی گام بعدی' }),
        el('div', { id: 'pbZoDigits', className: 'pb-timer-digits pb-num', dir: 'ltr', text: toFa(`${mm}:${ss}`) }),
        el('div', { style: { display: 'flex', gap: '8px' } }, [
          el('button', { type: 'button', className: 'pb-btn-copper', text: ui.zoRunning ? 'توقف' : 'شروع استراحت', onClick: toggleZoTimer }),
          el('button', { type: 'button', className: 'pb-btn-outline', style: { height: '40px' }, text: 'رد کردن ←', onClick: nextAfterBreak })
        ])
      );
      return;
    }

    const todayTasks = getDayTasks(store.todayKey);
    const task = todayTasks.find((t) => t.id === ui.zoTaskId) || todayTasks[0];
    const sk = task ? store.skills[task.skill] : store.skills.writing;
    const mm = String(Math.floor(ui.zoLeft / 60)).padStart(2, '0');
    const ss = String(ui.zoLeft % 60).padStart(2, '0');
    const circ = 2 * Math.PI * 110;

    const svg = svgEl('svg', { viewBox: '0 0 248 248' });
    svg.appendChild(svgEl('circle', { cx: 124, cy: 124, r: 110, fill: 'none', stroke: 'var(--pb-border)', 'stroke-width': '7' }));
    svg.appendChild(svgEl('circle', {
      id: 'pbZoRingProg', cx: 124, cy: 124, r: 110, fill: 'none',
      stroke: 'var(--pb-copper)', 'stroke-width': '7', 'stroke-linecap': 'round',
      'stroke-dasharray': circ.toFixed(1),
      'stroke-dashoffset': (circ * (ui.zoLeft / Math.max(1, ui.zoTotal))).toFixed(1)
    }));

    stage.append(
      el('span', { className: `pb-skill-pill ${task ? task.skill : 'writing'}`, text: `${sk.label} · ${sk.cefr} ${sk.faLevel}` }),
      el('h2', { style: { fontSize: '21px', fontWeight: '800' }, text: task ? task.title : 'تمرکز آزاد' }),
      el('div', { className: 'pb-cue-box' }, [
        el('div', {}, [
          el('div', { className: 'pb-ar', style: { fontSize: '16px', fontWeight: '600' }, text: ui.zoAcrab ? sk.cueD : sk.cueP }),
          el('div', { style: { fontSize: '11.5px', color: 'var(--pb-text-3)' }, text: sk.cueFa })
        ]),
        el('button', { type: 'button', className: `pb-chip${ui.zoAcrab ? ' active' : ''}`, text: 'اعراب', onClick: () => { ui.zoAcrab = !ui.zoAcrab; renderZoStage(); } })
      ]),
      el('div', { className: 'pb-timer-ring-box' }, [
        svg,
        el('span', { id: 'pbZoDigits', className: 'pb-timer-digits pb-num', dir: 'ltr', style: { position: 'absolute' }, text: toFa(`${mm}:${ss}`) })
      ]),
      el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' } }, [
        el('button', { type: 'button', className: 'pb-btn-copper', text: ui.zoRunning ? 'توقف (Space)' : 'شروع تمرکز (Space)', onClick: toggleZoTimer }),
        el('button', { type: 'button', className: 'pb-btn-outline', style: { height: '40px' }, text: 'بازنشانی', onClick: () => { stopZoTimer(); ui.zoLeft = ui.zoTotal; renderZoStage(); } }),
        el('button', { type: 'button', className: 'pb-btn-outline', style: { height: '40px', borderColor: 'var(--pb-emerald-border)', color: 'var(--pb-emerald)' }, text: 'تکمیل گام ✓', onClick: completeZoStep })
      ])
    );
  }

  /* 9. PRACTICE & REPORT MODALS */
  function openPracticeModal(skillId, taskId, title) {
    ensureGlobalOverlays();
    ui.pmSkill = store.skills[skillId] ? skillId : 'writing';
    ui.pmTaskId = taskId;
    ui.pmAcrab = false;
    const sk = store.skills[ui.pmSkill];
    $('pbPmTitle').textContent = title;
    $('pbPmSub').textContent = `${sk.label} · سطح ${sk.cefr} (${sk.faLevel})`;
    renderPracticeModal();
    $('pbPracticeModal').classList.add('open');
  }

  function renderPracticeModal() {
    const sk = store.skills[ui.pmSkill];
    $('pbBtnPmAcrab').classList.toggle('active', ui.pmAcrab);
    const body = $('pbPmBody');
    clearEl(body);
    body.append(
      el('div', { style: { padding: '14px', borderRadius: '14px', background: 'var(--pb-glass-inset)', border: '1px solid var(--pb-border)', textAlign: 'center' } }, [
        el('div', { className: 'pb-ar', style: { fontSize: '19px', fontWeight: '600' }, text: ui.pmAcrab ? sk.cueD : sk.cueP }),
        el('div', { style: { fontSize: '12px', color: 'var(--pb-text-3)', marginTop: '4px' }, text: sk.cueFa })
      ]),
      el('div', { style: { padding: '13px', borderRadius: '14px', background: 'var(--pb-trap-bg)', border: '1px solid var(--pb-trap-border)', display: 'flex', flexDirection: 'column', gap: '6px' } }, [
        el('span', { className: 'pb-trap-badge', style: { alignSelf: 'flex-start' }, text: '⚡ تله‌یاب فارسی‌زدگی' }),
        el('div', { className: 'pb-ar', style: { fontSize: '13.5px' }, text: `✗ ${sk.trapWrong}   ←   ✓ ${sk.trapRight}` }),
        el('div', { style: { fontSize: '12px', color: 'var(--pb-text-2)' }, text: sk.trapWhy })
      ])
    );
  }

  function openReportModal(skillId, title) {
    ensureGlobalOverlays();
    const sk = store.skills[skillId] || store.skills.writing;
    const code = `SRJ-${Math.floor(1000 + Math.random() * 8999)}`;
    const canvas = $('pbReportCanvas');
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#07132B');
    grad.addColorStop(1, '#0F1F44');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 179, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 20px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText('هوشواره سراج · کارنامه‌ی پایانِ نشست', w - 48, 70);

    ctx.fillStyle = '#F3F1EA';
    ctx.font = 'bold 26px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText(title, w - 48, 118);

    const todayStr = new Date().toLocaleDateString('fa-IR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    ctx.fillStyle = '#94A3B8';
    ctx.font = '16px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText(`مهارت: ${sk.label}  |  سطح CEFR: ${sk.cefr} (${sk.faLevel})  |  ${todayStr}`, w - 48, 156);

    const scores = [['روانی و انسجام', '۸۸٪'], ['دقت صرف و نحو', '۸۴٪'], ['دایره‌ی واژگان', '۹۱٪']];
    scores.forEach(([lbl, val], i) => {
      const bx = w - 48 - i * 255 - 235;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(bx, 188, 235, 86);
      ctx.strokeStyle = 'rgba(56,189,248,0.28)';
      ctx.strokeRect(bx, 188, 235, 86);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '14px Vazirmatn, Tahoma, sans-serif';
      ctx.fillText(lbl, bx + 215, 220);
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 26px Vazirmatn, Tahoma, sans-serif';
      ctx.fillText(val, bx + 215, 256);
    });

    ctx.fillStyle = 'rgba(224, 161, 90, 0.12)';
    ctx.fillRect(48, 304, w - 96, 108);
    ctx.strokeStyle = 'rgba(224, 161, 90, 0.45)';
    ctx.strokeRect(48, 304, w - 96, 108);

    ctx.fillStyle = '#E0A15A';
    ctx.font = 'bold 16px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText('تله‌ی فارسی‌زدگی کشف‌شده و اصلاح‌شده در این نشست:', w - 68, 338);

    ctx.fillStyle = '#F3F1EA';
    ctx.font = '18px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText(`✗ ${sk.trapWrong}   ←   ✓ ${sk.trapRight}`, w - 68, 374);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '14px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText(`کد پیگیری نشست: ${code}  ·  استودیو داهپت (Studio Dahept)`, w - 48, 456);

    $('pbReportModal').classList.add('open');
  }

  function renderAll() {
    renderSlotEverywhere();
    renderMainQueue();
  }

  /* 10. GLOBAL HOOKS INTO SIRAJ-AI SHELL */
  function installHooks() {
    seedIfCompletelyEmpty();

    window.__mountPlannerRightPanel = function (mountEl) {
      if (!mountEl) return;
      clearEl(mountEl);
      mountEl.appendChild(buildSlotNode());
    };

    window.renderPanelForPlanner = function () {
      const t = $('panelTitleText');
      const s = $('panelSubText');
      const pc = $('panelContent');
      if (t) t.textContent = 'برنامه و ژَرفا';
      if (s) s.textContent = 'هدایت‌گر سراج · اتاق تمرکز';
      if (pc) window.__mountPlannerRightPanel(pc);
    };

    window.renderPlanner = function () {
      renderMainQueue();
    };

    window.__refreshPlannerBarnameh = renderAll;

    // Close mobile task ⋮ popups on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.pb-mob-menu-wrap') && ui.openMobMenuId) {
        ui.openMobMenuId = null;
        renderMainQueue();
      }
    });

    // Scoped keyboard shortcuts for Planner & Zharfa
    document.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      const onPlanner = window.currentView === 'planner';
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && onPlanner && !ui.zoOpen) {
        e.preventDefault();
        setSlotState(ui.slotState === 'C' ? 'A' : 'C', true);
      } else if (e.shiftKey && e.key.toLowerCase() === 'f' && (onPlanner || ui.zoOpen) && tag !== 'input' && tag !== 'textarea') {
        e.preventDefault();
        ui.zoOpen ? closeZharfaRoom() : openZharfaRoom();
      } else if (e.key === 'Escape') {
        closeMobileSheet();
        const pm = $('pbPracticeModal'); if (pm) pm.classList.remove('open');
        const rep = $('pbReportModal'); if (rep) rep.classList.remove('open');
        if (ui.zoOpen) closeZharfaRoom();
      } else if (e.code === 'Space' && ui.zoOpen && tag !== 'input' && tag !== 'textarea') {
        e.preventDefault();
        toggleZoTimer();
      }
    });

    // If user is already on planner view on boot, render immediately
    if (window.currentView === 'planner') {
      window.renderPanelForPlanner();
      window.renderPlanner();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installHooks);
  } else {
    installHooks();
  }
})();
