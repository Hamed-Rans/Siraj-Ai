/* =========================================================================
   Siraj AI — Dedicated Planning Page («بَرنامه» + «هدایت‌گر سراج»)
   - Right Panel (#sidePanel -> #panelContent):
     State A: هدایت‌گر سراج (AI-powered) + Styled «حالت مطالعه» Launch Bar -> opens original window.__openStudy()
     State C: هم‌نشین سراج (Real AI Chat + Dynamic Quick Tools)
   - Main View (#view-planner):
     Dynamic execution queue synced 1:1 with `siraj-planner` (loadPlannerNew / savePlanner).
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

  /* 2. REAL SIRAJ AI HELPER */
  async function callSirajAI(promptText, expectJson = false, systemExtra = '') {
    const modelCfg = typeof window.getCurrentModelConfig === 'function' ? window.getCurrentModelConfig() : null;
    const url = (modelCfg && modelCfg.baseURL && modelCfg.baseURL.trim())
      ? modelCfg.baseURL.trim()
      : ((typeof window.APP_CONFIG !== 'undefined' && window.APP_CONFIG && window.APP_CONFIG.baseURL) || 'https://siraj-proxy.hamedansarifar.workers.dev/openai/chat/completions');
    const apiModel = (modelCfg && modelCfg.apiModel) ? modelCfg.apiModel : 'gemini-4-hydrogen';
    const sysMsg = expectJson
      ? 'شما هسته‌ی آموزشی «هوشواره سراج» هستید. فقط خروجی JSON معتبر بدون هیچ متن یا مارک‌داون اضافی برگردانید.'
      : ('شما «هم‌نشین سراج»، دستیار تخصصی یادگیری زبان و ادبیات عربی هستید. کوتاه، دقیق و کاربردی به فارسی پاسخ دهید.' + (systemExtra ? '\n' + systemExtra : ''));

    const messages = [
      { role: 'system', content: sysMsg },
      { role: 'user', content: promptText }
    ];
    const payload = typeof window.buildChatPayload === 'function'
      ? window.buildChatPayload(apiModel, messages, { stream: false, temperature: expectJson ? 0.45 : 0.6, reasoningEffort: 'low' })
      : { model: apiModel, messages, stream: false };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const rawText = (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content)
      || (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text)
      || '';
    if (!expectJson) return String(rawText).trim();
    const cleaned = String(rawText).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const match = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    return JSON.parse(match ? match[0] : cleaned);
  }

  /* 3. DATA & SYNC LAYER */
  const SKILLS_META = {
    speaking:  { label: 'هم‌سخن', cefr: 'B1', faLevel: 'میانه', pct: 62 },
    reading:   { label: 'خواندن', cefr: 'B1', faLevel: 'میانه', pct: 70 },
    listening: { label: 'شنیدن',  cefr: 'A2', faLevel: 'پایه',  pct: 54 },
    writing:   { label: 'نوشتن',  cefr: 'A2', faLevel: 'پایه',  pct: 42 },
    vocab:     { label: 'واژگان', cefr: 'B1', faLevel: 'میانه', pct: 68 }
  };

  const PRACTICE_FALLBACK = {
    speaking:  { q: 'در لهجه عراقی کدام عبارت برای «بی‌زحمت یه قهوه معمولی می‌شه؟» طبیعی‌تر است؟', arP: 'ممكن گهوة وسط بلا زحمة؟', arD: 'مُمْكِن گَهْوَة وَسَط بَلَا زَحْمَة؟', opts: ['ممكن گهوة وسط بلا زحمة؟', 'أريد قهوة بالمساعدة!'], ok: 0, why: '«بلا زحمة» در عراقی معادل رایج «بی‌زحمت» است.' },
    reading:   { q: 'معنای درست «عندي أشغال كثيرة اليوم» چیست؟', arP: 'عندي أشغال كثيرة اليوم.', arD: 'عِنْدِي أَشْغَالٌ كَثِيرَةٌ اليَوْمَ.', opts: ['امروز کارها و مشغله‌های زیادی دارم', 'امروز زباله‌های زیادی دارم'], ok: 0, why: '«أشغال» جمع «شُغل» یعنی کارها و مشغله‌ها (تله‌ی فارسی‌زدگی!).' },
    listening: { q: 'معنای «بالصدفة» در جمله‌ی «التقينا بالصدفة» چیست؟', arP: 'التقينا بالصدفة في المكتبة.', arD: 'اِلْتَقَيْنَا بِالصُّدْفَةِ فِي المَكْتَبَةِ.', opts: ['به‌طور اتفاقی', 'با تصادف خودرو'], ok: 0, why: 'برای تصادف خودرو از «حادث» و برای اتفاقی از «بالصدفة» استفاده می‌شود.' },
    writing:   { q: 'برای «دارو خوردم» کدام فعل در عربی درست است؟', arP: 'تناولتُ الدواء قبل ساعة.', arD: 'تَنَاوَلْتُ الدَّوَاءَ قَبْلَ سَاعَةٍ.', opts: ['تناولتُ الدواء', 'أكلتُ الدواء'], ok: 0, why: 'در عربی برای مصرف دارو به‌جای «أكل» از «تناول» استفاده می‌شود.' },
    vocab:     { q: 'واژه‌ی «تعارف» در عربی دقیقاً به چه معناست؟', arP: 'جلسة تعارف بين الطلاب.', arD: 'جَلْسَةُ تَعَارُفٍ بَيْنَ الطُّلَّابِ.', opts: ['آشنایی با یکدیگر', 'تعارف کردن ایرانی'], ok: 0, why: '«تعارف» یعنی همدیگر را شناختن و آشنا شدن.' }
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
        skillPct: Object.fromEntries(ALLOW_SKILLS.map((k) => [k, store.skills[k].pct]))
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

  // Remove the accidental v1.0.0 demo seed if untouched
  function cleanupLegacyDemoSeed() {
    if (localStorage.getItem('siraj-barnameh-cleaned-v1')) return;
    localStorage.setItem('siraj-barnameh-cleaned-v1', '1');
    const pl = getPlannerObj();
    const demoIds = new Set(['t1', 't2', 't3', 'y1', 'y2']);
    const demoTitles = new Set([
      'اصلاح ۳ جمله‌ی کاری با تله‌یاب فارسی',
      'سفارش و گپ کوتاه در کافه‌ی بغداد (عراقی)',
      'تثبیت ۵ واژه‌ی پرکاربرد و تله‌های فارسی',
      'شنیدار گفتگوی کوتاه',
      'اصلاح ۳ جمله‌ی روزمره'
    ]);
    let changed = false;
    Object.keys(pl.days || {}).forEach((k) => {
      const dd = pl.days[k];
      if (!dd || !Array.isArray(dd.tasks)) return;
      const filtered = dd.tasks.filter((t) => !(demoIds.has(t.id) && demoTitles.has(t.title)));
      if (filtered.length !== dd.tasks.length) {
        dd.tasks = filtered;
        changed = true;
      }
    });
    if (changed) persistPlanner(pl);
  }

  const savedPrefs = loadPrefs();
  const store = {
    todayKey: toLocalKey(getOffsetDate(0)),
    selectedDay: toLocalKey(getOffsetDate(0)),
    carryoverDismissed: false,
    budgetMin: savedPrefs.budgetMin || 20,
    focus: savedPrefs.focus || 'adaptive',
    undoStack: [],
    skills: JSON.parse(JSON.stringify(SKILLS_META))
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
    return streak;
  }

  /* 4. UI STATE */
  const ui = {
    slotState: 'A', // 'A' (Coach + Study Launch Bar) | 'C' (Companion)
    compTab: 'chat',
    toolAcrab: false,
    convIdx: 0,
    selectedToolWord: 'أشغال',
    customWordInfo: null,
    customWordLoading: false,
    qaDur: 10,
    qaSkill: 'writing',
    qaTitleText: '',
    coachPromptText: '',
    coachLoading: false,
    compLoading: false,
    dragId: null,
    openMobMenuId: null,
    diffMessage: '',
    pmSkill: null,
    pmTaskId: null,
    pmTitle: '',
    pmAcrab: false,
    pmLoading: false,
    pmData: null,
    pmChoice: null,
    messages: [
      { role: 'ai', text: 'سلام! سؤالت را درباره عربی یا برنامه امروز بپرس، یا بگو چه تمرینی به صفت اضافه کنم.' }
    ]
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

  function openZharfaRoom(customTitle) {
    closeMobileSheet();
    if (typeof window.__openZharfa === 'function') {
      window.__openZharfa(customTitle);
    } else if (typeof window.__openStudy === 'function') {
      window.__openStudy(customTitle);
    } else {
      showToast('ژَرفا در حال بارگذاری است...');
    }
  }

  /* 5. RIGHT COMMAND SLOT RENDERER (Desktop #panelContent + Mobile Sheet) */
  function buildSlotNode() {
    const root = el('div', { className: 'pb-slot-root' });

    // STATE A: هدایت‌گر سراج + Styled «حالت مطالعه» Launch Bar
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
      placeholder: 'مثلاً: ۱۷ دقیقه وقت دارم، بیشتر مکالمه عراقی...',
      onInput: (e) => { ui.coachPromptText = e.target.value; }
    });
    promptInput.value = ui.coachPromptText;

    const diffBar = el('div', { className: `pb-diff-bar${ui.diffMessage ? ' show' : ''}` }, [
      el('span', { className: 'pb-num', text: ui.diffMessage }),
      el('button', { type: 'button', className: 'pb-btn-ghost accent', style: { height: '24px', fontSize: '11px' }, text: 'بازگشت', onClick: undoLast })
    ]);

    const replanBtn = el('button', {
      type: 'button',
      className: 'pb-btn-primary',
      style: { width: '100%' },
      onClick: () => runCoachReplan(promptInput.value)
    }, [el('span', { text: ui.coachLoading ? 'در حال چیدن برنامه با سراج...' : '✦ بازچینی صف با سراج' })]);
    if (ui.coachLoading) replanBtn.disabled = true;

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
      replanBtn,
      diffBar
    ]);

    // Styled Launch Bar for «ژَرفا» (formerly Study Mode)
    const playSvg = svgEl('svg', { class: 'pb-ic', viewBox: '0 0 24 24' });
    playSvg.appendChild(svgEl('polygon', { points: '7 4 20 12 7 20 7 4', fill: 'currentColor', stroke: 'none' }));

    const studyBar = el('div', { className: 'pb-zharfa-launch-bar', 'aria-label': 'ژرفا' }, [
      el('button', {
        type: 'button',
        className: 'pb-zharfa-main-trigger',
        onClick: () => openZharfaRoom()
      }, [
        el('span', { className: 'pb-zharfa-ring', 'aria-hidden': 'true' }, el('span', { className: 'pb-zharfa-ring-core' })),
        el('span', { className: 'pb-zharfa-meta' }, [
          el('span', { className: 'pb-zharfa-title-line' }, [
            el('span', { className: 'pb-zharfa-name', text: 'ژَرفا' }),
            el('span', { className: 'pb-zharfa-preset-tag', text: 'اتاق تمرکز' })
          ]),
          el('span', { className: 'pb-zharfa-sub', text: 'مطالعه با PDF، تایمر و سراج' })
        ])
      ]),
      el('span', { className: 'pb-zharfa-divider', 'aria-hidden': 'true' }),
      el('button', {
        type: 'button',
        className: 'pb-zharfa-quick-play',
        title: 'ورود به ژَرفا',
        'aria-label': 'ورود به ژَرفا',
        onClick: () => openZharfaRoom()
      }, playSvg)
    ]);

    // Optional clean access to original Study Library
    const libBtn = el('button', {
      type: 'button',
      className: 'pb-btn-outline',
      style: { width: '100%', justifyContent: 'space-between', height: '36px' },
      onClick: () => {
        closeMobileSheet();
        if (typeof window.__openLibrary === 'function') window.__openLibrary();
      }
    }, [
      el('span', { text: '📚 کتابخانه یادگیری' }),
      el('span', { style: { fontSize: '11px', color: 'var(--pb-text-3)' }, text: 'یادگرفته‌ها و تمرین‌ها' })
    ]);

    stateA.append(coachCard, studyBar, libBtn);

    // STATE C: هم‌نشین سراج (Real AI Chat + Dynamic Quick Tools)
    const stateC = el('div', { className: `pb-slot-state${ui.slotState === 'C' ? ' active' : ''}` });
    const compCard = el('section', { className: 'pb-glass-card pb-companion-card', id: 'pbCompanionCard', 'aria-label': 'هم‌نشین سراج' });

    const expandSvg = svgEl('svg', { className: 'pb-ic pb-ic-xs', viewBox: '0 0 24 24' });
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
    if (ui.compLoading) chatList.appendChild(el('div', { className: 'pb-bubble ai', style: { opacity: '0.75' }, text: 'در حال پاسخ...' }));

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

    // Quick Tools (Preset chips + Dynamic AI Word Lookup)
    const wInfo = ui.customWordInfo || DICT[ui.selectedToolWord] || DICT['أشغال'];
    const wordDisplay = ui.customWordInfo ? ui.customWordInfo.word : ui.selectedToolWord;
    const wordInput = el('input', { type: 'text', className: 'pb-text-input', style: { height: '30px', fontSize: '11.5px' }, placeholder: 'واژه دلخواه برای بررسی با سراج...' });
    const wordForm = el('form', {
      style: { display: 'flex', gap: '5px' },
      onSubmit: (e) => { e.preventDefault(); lookupWordWithAI(wordInput.value); }
    }, [
      wordInput,
      el('button', { type: 'submit', className: 'pb-btn-outline', style: { height: '30px', fontSize: '11px' }, text: ui.customWordLoading ? '...' : 'بررسی' })
    ]);

    const toolsPane = el('div', { style: { display: ui.compTab === 'tools' ? 'flex' : 'none', flexDirection: 'column', gap: '10px' } }, [
      el('div', { style: { padding: '10px', borderRadius: '12px', background: 'var(--pb-glass-inset)', border: '1px solid var(--pb-border)', display: 'flex', flexDirection: 'column', gap: '7px' } }, [
        el('div', { className: 'pb-card-head' }, [
          el('strong', { style: { fontSize: '12px' }, text: 'واژه‌یاب و تله‌یاب' }),
          el('button', { type: 'button', className: `pb-chip${ui.toolAcrab ? ' active' : ''}`, style: { height: '22px', fontSize: '10px' }, text: 'اعراب', onClick: () => { ui.toolAcrab = !ui.toolAcrab; renderSlotEverywhere(); } })
        ]),
        el('div', { style: { display: 'flex', gap: '5px', flexWrap: 'wrap' } },
          Object.keys(DICT).map((k) => el('button', {
            type: 'button', className: `pb-chip pb-ar${!ui.customWordInfo && k === ui.selectedToolWord ? ' active' : ''}`, text: k,
            onClick: () => { ui.customWordInfo = null; ui.selectedToolWord = k; renderSlotEverywhere(); }
          }))
        ),
        wordForm,
        el('div', { style: { fontSize: '11.5px', color: 'var(--pb-text-2)', lineHeight: '1.65' } }, [
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' } }, [
            el('strong', { className: 'pb-ar', style: { fontSize: '14.5px', color: 'var(--pb-text-1)' }, text: ui.toolAcrab ? wInfo.d : wordDisplay }),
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

    root.append(stateA, stateC);
    setTimeout(() => { chatList.scrollTop = chatList.scrollHeight; }, 0);
    return root;
  }

  function isPlannerActive() {
    const vp = $('view-planner');
    return !!(vp && vp.classList.contains('active'));
  }

  function renderSlotEverywhere() {
    const pc = $('panelContent');
    if (pc && isPlannerActive()) {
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

  async function runCoachReplan(rawText) {
    if (ui.coachLoading) return;
    const txt = toEn(rawText || '');
    let budget = store.budgetMin;
    const numMatch = txt.match(/\b(\d{1,2})\b/);
    if (numMatch) budget = Math.max(5, Math.min(60, Number(numMatch[1])));

    const focusLabel = store.focus === 'adaptive' ? 'تطبیقی و متوازن' : (store.skills[store.focus] ? store.skills[store.focus].label : 'تطبیقی');
    ui.coachLoading = true;
    renderSlotEverywhere();

    let steps = null;
    try {
      const res = await callSirajAI(
        `یک برنامه کوتاه یادگیری عربی برای امروز بساز.\n` +
        `بودجه زمانی: ${budget} دقیقه | تمرکز: ${focusLabel} | درخواست کاربر: "${rawText || 'بدون توضیح اضافه'}".\n` +
        `خروجی فقط JSON با فرمت زیر باشد (۲ تا ۳ گام کاربردی با skill از بین writing, speaking, reading, listening, vocab):\n` +
        `{"steps":[{"title":"عنوان کوتاه فارسی","skill":"speaking","minutes":7}]}`,
        true
      );
      if (res && Array.isArray(res.steps) && res.steps.length) {
        steps = res.steps.slice(0, 4).map((st, i) => toStorageTask({
          id: `rp-${Date.now()}-${i}`,
          skill: ALLOW_SKILLS.includes(st.skill) ? st.skill : normSkill('', st.title),
          title: String(st.title || 'تمرین عربی').slice(0, 75),
          minutes: Math.max(3, Math.min(35, Number(st.minutes) || 6)),
          done: false
        }));
      }
    } catch (_) {
      // Fallback only if network/API fails
    }

    if (!steps || !steps.length) {
      const dialect = /عراقی/.test(txt) ? 'عراقی' : (/شامی/.test(txt) ? 'شامی' : 'فصیح');
      let picked = [];
      if (/مکالمه|هم.?سخن|صحبت/.test(txt)) picked.push('speaking');
      if (/نوشتن|نگارش/.test(txt)) picked.push('writing');
      if (/خواندن|خبر|متن/.test(txt)) picked.push('reading');
      if (/شنیدن|صوت/.test(txt)) picked.push('listening');
      if (/واژه|لغت/.test(txt)) picked.push('vocab');
      if (!picked.length) picked = store.focus !== 'adaptive' ? [store.focus, 'vocab'] : ['writing', 'speaking', 'vocab'];
      const share = Math.max(4, Math.floor(budget / picked.length));
      steps = picked.map((sk, i) => toStorageTask({
        id: `rp-${Date.now()}-${i}`,
        skill: sk,
        title: sk === 'speaking' ? `گفتگوی کوتاه با لهجه ${dialect}` : `تمرین هدفمند ${store.skills[sk].label}`,
        minutes: i === picked.length - 1 ? Math.max(4, budget - share * (picked.length - 1)) : share,
        done: false
      }));
    }

    pushUndo();
    store.selectedDay = store.todayKey;
    setDayTasks(store.todayKey, steps);
    ui.coachLoading = false;
    ui.diffMessage = `صف بر اساس ${toFa(budget)} دقیقه با سراج چیده شد`;
    renderAll();
    closeMobileSheet();
    showToast('صف امروز با هدایت‌گر سراج چیده شد ✓', true);
  }

  async function lookupWordWithAI(rawWord) {
    const w = String(rawWord || '').trim();
    if (!w || ui.customWordLoading) return;
    ui.customWordLoading = true;
    renderSlotEverywhere();
    try {
      const res = await callSirajAI(
        `واژه یا عبارت «${w}» را در زبان عربی برای یک فارسی‌زبان بررسی کن.\n` +
        `فقط JSON برگردان:\n` +
        `{"word":"${w}","d":"با اعراب کامل","trap":true/false,"mean":"معنی دقیق و اشاره به تله فارسی‌زدگی در ۱ جمله"}`,
        true
      );
      if (res && res.mean) {
        ui.customWordInfo = {
          word: String(res.word || w),
          d: String(res.d || w),
          trap: !!res.trap,
          mean: String(res.mean)
        };
      }
    } catch (_) {
      showToast('خطا در دریافت معنی از سراج');
    } finally {
      ui.customWordLoading = false;
      renderSlotEverywhere();
    }
  }

  async function handleCompSend(raw) {
    const txt = String(raw || '').trim();
    if (!txt || ui.compLoading) return;
    ui.messages.push({ role: 'user', text: txt });

    if (/اضافه|بذار.*صف|به صف/.test(txt)) {
      const numMatch = toEn(txt).match(/\b(\d{1,2})\b/);
      const mins = numMatch ? Math.max(3, Math.min(45, Number(numMatch[1]))) : 5;
      const sk = normSkill('', txt);
      pushUndo();
      const tasks = getDayTasks(store.todayKey);
      const title = txt.replace(/اضافه کن|به صف|یه|یک/g, '').trim() || `تمرین ${store.skills[sk].label}`;
      tasks.push(toStorageTask({ id: `ai-${Date.now()}`, skill: sk, title: title.slice(0, 60), minutes: mins, done: false }));
      setDayTasks(store.todayKey, tasks);
      renderMainQueue();
      ui.messages.push({ role: 'ai', text: `انجام شد! گام «${title.slice(0, 60)}» (${toFa(mins)} دقیقه) به صف امروز اضافه شد.` });
      renderSlotEverywhere();
      return;
    }

    ui.compLoading = true;
    renderSlotEverywhere();
    try {
      const todayCount = getDayTasks(store.todayKey).length;
      const reply = await callSirajAI(txt, false, `کاربر در صفحه برنامه است (${todayCount} گام برای امروز دارد).`);
      ui.messages.push({ role: 'ai', text: reply || 'پاسخی دریافت نشد.' });
    } catch (_) {
      ui.messages.push({ role: 'ai', text: 'ارتباط با سراج برقرار نشد؛ اینترنت یا سرور را بررسی کن.' });
    } finally {
      ui.compLoading = false;
      renderSlotEverywhere();
    }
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
        el('button', { type: 'button', style: { flex: '1', height: '40px', background: 'none', border: 'none', fontFamily: 'inherit', fontSize: '12.5px', fontWeight: '700', color: 'var(--pb-copper-ink)', cursor: 'pointer' }, text: '◉ ژَرفا', onClick: () => openZharfaRoom() }),
        el('button', { type: 'button', 'aria-label': 'ورود به ژرفا', style: { width: '42px', height: '40px', background: 'none', border: 'none', borderRight: '1px solid var(--pb-copper-border)', color: 'var(--pb-copper)', display: 'grid', placeItems: 'center', cursor: 'pointer' }, text: '▶', onClick: () => openZharfaRoom() })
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

    // Conditional Yesterday Carryover Banner (only if yesterday truly has unfinished tasks)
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
        el('span', { style: { fontSize: '12px', color: 'var(--pb-text-3)' }, text: 'پایین صفحه گام سریع اضافه کن یا با هدایت‌گر سراج در پنل راست بچین.' })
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
                items.push(toStorageTask({ id: `t-${Date.now()}`, skill: 'vocab', title: 'مرور سبک واژگان و تله‌های فارسی', minutes: 5, done: false }));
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
      const qaSelect = el('select', {
        className: 'pb-skill-select',
        'aria-label': 'انتخاب مهارت',
        onChange: (e) => { ui.qaSkill = e.target.value; }
      }, [['writing', 'نوشتن'], ['speaking', 'هم‌سخن'], ['reading', 'خواندن'], ['listening', 'شنیدن'], ['vocab', 'واژگان']].map(([v, lbl]) =>
        el('option', { value: v, text: lbl })
      ));
      qaSelect.value = ui.qaSkill;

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
        style: { flex: '1', minWidth: '150px' },
        onInput: (e) => { ui.qaTitleText = e.target.value; }
      });
      qaTitle.value = ui.qaTitleText;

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
          ui.qaTitleText = '';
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
          const items = getDayTasks(store.selectedDay);
          if (!items.length) { showToast('گامی برای کپی وجود ندارد.'); return; }
          const lines = items.map((t, i) => `${toFa(i + 1)}. ${t.title} (${toFa(t.minutes)} دقیقه)`).join('\n');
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

  /* 7. GLOBAL OVERLAYS (Practice Modal + Report Modal + Mobile Sheet + Toast) */
  function ensureGlobalOverlays() {
    if ($('pbPracticeModal')) return;

    // Mobile Bottom Sheet Scrim + Sheet
    document.body.appendChild(el('div', { className: 'pb-sheet-scrim', id: 'pbSheetScrim', onClick: closeMobileSheet }));
    document.body.appendChild(el('div', { className: 'pb-mobile-sheet', id: 'pbMobileSheet', role: 'dialog', 'aria-label': 'هدایت‌گر و مطالعه' }));

    // Practice Modal (Real Dynamic AI Exercise + Study Mode link)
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
          el('button', {
            type: 'button', className: 'pb-btn-outline', text: '◉ ورود به ژَرفا',
            onClick: () => { const t = ui.pmTitle; closePm(); openZharfaRoom(t); }
          }),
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

  /* 8. DYNAMIC PRACTICE MODAL & REPORT */
  async function openPracticeModal(skillId, taskId, title) {
    ensureGlobalOverlays();
    ui.pmSkill = store.skills[skillId] ? skillId : 'writing';
    ui.pmTaskId = taskId;
    ui.pmTitle = title;
    ui.pmAcrab = false;
    ui.pmChoice = null;
    ui.pmLoading = true;
    ui.pmData = PRACTICE_FALLBACK[ui.pmSkill] || PRACTICE_FALLBACK.writing;

    const sk = store.skills[ui.pmSkill];
    $('pbPmTitle').textContent = title;
    $('pbPmSub').textContent = `${sk.label} · سطح ${sk.cefr} (${sk.faLevel})`;
    renderPracticeModal();
    $('pbPracticeModal').classList.add('open');

    try {
      const res = await callSirajAI(
        `یک تمرین کوتاه ۲ گزینه‌ای برای یادگیری عربی بساز.\n` +
        `مهارت: ${sk.label} | عنوان گام: "${title}".\n` +
        `فقط JSON با این کلیدها برگردان:\n` +
        `{"q":"پرسش فارسی کوتاه","arP":"عبارت عربی بدون اعراب","arD":"همان عبارت با اعراب کامل","opts":["گزینه درست یا ۱","گزینه ۲"],"ok":0,"why":"توضیح ۱ جمله‌ای فارسی"}`,
        true
      );
      if (res && res.q && res.arP && Array.isArray(res.opts) && res.opts.length >= 2) {
        ui.pmData = {
          q: String(res.q),
          arP: String(res.arP),
          arD: String(res.arD || res.arP),
          opts: res.opts.slice(0, 3).map(String),
          ok: Number(res.ok) >= 0 && Number(res.ok) < res.opts.length ? Number(res.ok) : 0,
          why: String(res.why || '')
        };
      }
    } catch (_) {
      // keep fallback
    } finally {
      ui.pmLoading = false;
      renderPracticeModal();
    }
  }

  function renderPracticeModal() {
    $('pbBtnPmAcrab').classList.toggle('active', ui.pmAcrab);
    const body = $('pbPmBody');
    clearEl(body);

    if (ui.pmLoading) {
      body.appendChild(el('div', { style: { padding: '26px 12px', textAlign: 'center', color: 'var(--pb-text-3)', fontSize: '12.5px' }, text: 'سراج در حال آماده‌سازی تمرین اختصاصی برای این گام است...' }));
      return;
    }

    const data = ui.pmData || PRACTICE_FALLBACK.writing;
    body.append(
      el('p', { style: { margin: '0', fontSize: '13px', color: 'var(--pb-text-2)', lineHeight: '1.7' }, text: data.q }),
      el('div', { style: { padding: '14px', borderRadius: '14px', background: 'var(--pb-glass-inset)', border: '1px solid var(--pb-border)', textAlign: 'center' } }, [
        el('div', { className: 'pb-ar', style: { fontSize: '19px', fontWeight: '600' }, text: ui.pmAcrab ? data.arD : data.arP })
      ]),
      ...data.opts.map((opt, i) => {
        let cls = 'pb-opt-choice';
        if (ui.pmChoice !== null) cls += i === data.ok ? ' ok' : (i === ui.pmChoice ? ' bad' : '');
        return el('button', {
          type: 'button',
          className: cls,
          text: opt,
          onClick: () => { ui.pmChoice = i; renderPracticeModal(); }
        });
      })
    );

    if (ui.pmChoice !== null && data.why) {
      body.appendChild(el('div', {
        style: { padding: '11px 13px', borderRadius: '12px', background: 'var(--pb-trap-bg)', border: '1px solid var(--pb-trap-border)', fontSize: '12px', color: 'var(--pb-text-2)' },
        text: `⚡ ${data.why}`
      }));
    }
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

    const scores = [['روانی و انسجام', `${toFa(Math.min(98, sk.pct + 22))}٪`], ['دقت صرف و نحو', `${toFa(Math.min(96, sk.pct + 16))}٪`], ['پیشرفت مهارت', `${toFa(sk.pct)}٪`]];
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
    ctx.fillText('تاییدیه انجام تمرین در مسیر روزانه:', w - 68, 338);

    ctx.fillStyle = '#F3F1EA';
    ctx.font = '18px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText(`✓ گام «${String(title).slice(0, 42)}» با موفقیت ثبت شد`, w - 68, 374);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '14px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText(`کد پیگیری نشست: ${code}  ·  استودیو داهپت (Studio Dahept)`, w - 48, 456);

    $('pbReportModal').classList.add('open');
  }

  function renderAll() {
    renderSlotEverywhere();
    renderMainQueue();
  }

  /* 9. GLOBAL HOOKS INTO SIRAJ-AI SHELL */
  function installHooks() {
    cleanupLegacyDemoSeed();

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
      if (s) s.textContent = 'هدایت‌گر سراج · اتاق مطالعه';
      if (pc) window.__mountPlannerRightPanel(pc);
    };

    window.renderPlanner = function () {
      renderMainQueue();
    };
    window.renderPlannerPane = function () {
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

    // Scoped keyboard shortcuts for Planner
    document.addEventListener('keydown', (e) => {
      const onPlanner = isPlannerActive();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && onPlanner) {
        e.preventDefault();
        setSlotState(ui.slotState === 'C' ? 'A' : 'C', true);
      } else if (e.key === 'Escape') {
        closeMobileSheet();
        const pm = $('pbPracticeModal'); if (pm) pm.classList.remove('open');
        const rep = $('pbReportModal'); if (rep) rep.classList.remove('open');
      }
    });

    if (isPlannerActive()) {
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
