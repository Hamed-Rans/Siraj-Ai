/* ═══════════════════════════════════════════════════════════════
   SIRAJ TAVAN (توان) — MOBILE PANEL LOGIC
   • Mobile hub: 5 ordered skill cards + real progress stats
   • Smooth enter/exit layers: هم‌سخن (live voice), واکاو (reading), scaffolds
   • واکاو: interactive Arabic passages, X-Ray layers, word sheet, quiz
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const toFa = (v) => String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const loadStore = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (_) { return fb; } };
  const saveStore = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

  const RAGEH_KEY = 'siraj_tavan_rageh_v1';
  const SCIENCE_KEY = 'siraj_tavan_sciences_v1';

  /* ── Curated Arabic passages for واکاو ── */
  const PASSAGES = [
    {
      id: 'p1',
      title: 'نورِ دانش و اراده (ادبی)',
      words: [
        { full: 'العِلْمُ', end: 'العلمُ', plain: 'العلم', syn: 'subj', mean: 'دانش و آگاهی', root: 'ع · ل · م', wazn: 'فِعْل', role: 'مبتدا (مرفوع به ضمه)' },
        { full: 'نُورٌ', end: 'نورٌ', plain: 'نور', syn: 'obj', rhet: 'تشبیه بلیغ: دانش بی‌واسطه به نور تشبیه شده است.', mean: 'روشنایی', root: 'ن · و · ر', wazn: 'فُعْل', role: 'خبرِ مبتدا (مرفوع)' },
        { full: 'يُبَدِّدُ', end: 'يبددُ', plain: 'يبدد', syn: 'verb', mean: 'پراکنده می‌کند، می‌زداید', root: 'ب · د · د', wazn: 'يُفَعِّلُ (تفعیل)', role: 'فعل مضارع (مرفوع)' },
        { full: 'ظَلَامَ', end: 'ظلامَ', plain: 'ظلام', syn: 'obj', rhet: 'طباق (تضاد) با واژه‌ی «نور» برای برجسته‌سازی معنا.', mean: 'تاریکی', root: 'ظ · ل · م', wazn: 'فَعال', role: 'مفعول‌به (منصوب)' },
        { full: 'الجَهْلِ،', end: 'الجهلِ،', plain: 'الجهل،', syn: 'obj', mean: 'نادانی', root: 'ج · ه · ل', wazn: 'فَعْل', role: 'مضاف‌الیه (مجرور)' },
        { full: 'وَيَصْنَعُ', end: 'ويصنعُ', plain: 'ويصنع', syn: 'verb', mean: 'و می‌سازد', root: 'ص · ن · ع', wazn: 'يَفعَلُ', role: 'فعل مضارع معطوف' },
        { full: 'الطَّالِبُ', end: 'الطالبُ', plain: 'الطالب', syn: 'subj', mean: 'دانشجو، جوینده', root: 'ط · ل · ب', wazn: 'فاعِل', role: 'فاعل (مرفوع)' },
        { full: 'بِإِرَادَةٍ', end: 'بإرادةٍ', plain: 'بإرادة', syn: 'obj', mean: 'با عزم و اراده', root: 'ر · و · د', wazn: 'إِفعال', role: 'جار و مجرور' },
        { full: 'صَادِقَةٍ', end: 'صادقةٍ', plain: 'صادقة', syn: 'obj', mean: 'راستین، استوار', root: 'ص · د · ق', wazn: 'فاعِلة', role: 'صفتِ مجرور' },
        { full: 'فَجْراً', end: 'فجراً', plain: 'فجرا', syn: 'obj', rhet: 'استعاره: آینده‌ی روشن به سپیده‌دم تشبیه شده است.', mean: 'سپیده‌دم، آغاز روشن', root: 'ف · ج · ر', wazn: 'فَعْل', role: 'مفعول‌به (منصوب)' },
        { full: 'جَدِيداً.', end: 'جديداً.', plain: 'جديدا.', syn: 'obj', mean: 'تازه و نو', root: 'ج · د · د', wazn: 'فَعيل', role: 'صفتِ منصوب' }
      ],
      quiz: {
        q: 'در این بند، کدام دو واژه آرایه‌ی «طباق» (تضاد) ساخته‌اند؟',
        opts: ['نورٌ و ظلامَ', 'الطالبُ و إرادةٍ', 'يبددُ و يصنعُ'],
        ans: 0
      }
    },
    {
      id: 'p2',
      title: 'سفر و پنجره‌ی زبان (معاصر)',
      words: [
        { full: 'يَفْتَحُ', end: 'يفتحُ', plain: 'يفتح', syn: 'verb', mean: 'می‌گشاید، باز می‌کند', root: 'ف · ت · ح', wazn: 'يَفعَلُ', role: 'فعل مضارع (مرفوع)' },
        { full: 'المُسَافِرُ', end: 'المسافرُ', plain: 'المسافر', syn: 'subj', mean: 'مسافر، رهگذر', root: 'س · ف · ر', wazn: 'مُفاعِل', role: 'فاعل (مرفوع)' },
        { full: 'نَافِذَةً', end: 'نافذةً', plain: 'نافذة', syn: 'obj', rhet: 'استعاره: زبان تازه به پنجره‌ای به جهان نو تشبیه شده است.', mean: 'پنجره، دریچه', root: 'ن · ف · ذ', wazn: 'فاعِلة', role: 'مفعول‌به (منصوب)' },
        { full: 'عَلَى', end: 'على', plain: 'على', syn: 'obj', mean: 'به سوی، بر', root: 'حرف جر', wazn: '—', role: 'حرف جر' },
        { full: 'ثَقَافَةٍ', end: 'ثقافةٍ', plain: 'ثقافة', syn: 'obj', mean: 'فرهنگ و ادب', root: 'ث · ق · ف', wazn: 'فَعالة', role: 'مجرور به حرف جر' },
        { full: 'أَصِيلَةٍ،', end: 'أصيلةٍ،', plain: 'أصيلة،', syn: 'obj', mean: 'اصیل و ریشه‌دار', root: 'أ · ص · ل', wazn: 'فَعيلة', role: 'صفتِ مجرور' },
        { full: 'وَيَتَبَادَلُ', end: 'ويتبادلُ', plain: 'ويتبادل', syn: 'verb', mean: 'و ردوبدل می‌کند', root: 'ب · د · ل', wazn: 'يَتَفاعَلُ', role: 'فعل مضارع' },
        { full: 'الحَدِيثَ', end: 'الحديثَ', plain: 'الحديث', syn: 'obj', rhet: 'تعبیر فصیح: «تبادل الحدیث» بسیار بلیغ‌تر از «تکلّم مع» است.', mean: 'سخن و گفتگو', root: 'ح · د · ث', wazn: 'فَعيل', role: 'مفعول‌به (منصوب)' },
        { full: 'بِثِقَةٍ.', end: 'بثقةٍ.', plain: 'بثقة.', syn: 'obj', mean: 'با اعتمادبه‌نفس', root: 'و · ث · ق', wazn: 'عِلة', role: 'جار و مجرور' }
      ],
      quiz: {
        q: 'عبارت «يَتَبَادَلُ الحَدِيثَ» در این متن چه مفهومی دارد؟',
        opts: ['کتاب می‌خرد', 'گفتگو و هم‌صحبتی می‌کند', 'بلیت سفر می‌گیرد'],
        ans: 1
      }
    }
  ];

  const ICONS = {
    listening: '<svg viewBox="0 0 24 24"><path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 0 0 4 0"/></svg>',
    reading: '<svg viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/><path d="M6 8h2M16 8h2"/></svg>',
    vocabulary: '<svg viewBox="0 0 24 24"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 12.5-9.17 4.16a2 2 0 0 1-1.66 0L2 12.5"/><path d="m22 17.5-9.17 4.16a2 2 0 0 1-1.66 0L2 17.5"/></svg>',
    writing: '<svg viewBox="0 0 24 24"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8 2 22"/><path d="M17.5 15H9"/></svg>',
    speaking: '<svg viewBox="0 0 24 24"><path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/></svg>'
  };

  const PLAY_ICON = '<svg viewBox="0 0 24 24"><path d="M8 5.14v14l11-7-11-7z"/></svg>';

  /* Pedagogically ordered 5 skills: input ← output */
  const SKILL_CARDS = [
    { id: 'listening', name: 'شنیدار (پژواک)', sub: 'درک صوتی، باز کردن گوش و املای آوایی', tone: 'sky', rec: true },
    { id: 'reading', name: 'خوانش (واکاو)', sub: 'کالبدشکافی متن، اعراب هوشمند و بلاغت', vakav: true, tone: 'emerald' },
    { id: 'vocabulary', name: 'واژگان (رَگه)', sub: 'شبکه‌ی ریشه‌های سه‌حرفی و مرور لایتنر', isRageh: true, tone: 'amber' },
    { id: 'writing', name: 'نگارش (نِگاشت)', sub: 'کارگاه ویرایش زنده و رفع فارسی‌زدگی', tone: 'violet' },
    { id: 'speaking', name: 'مکالمه (هم‌سخن)', sub: 'قله‌ی میدان عمل · گفتگوی صوتی زنده با سراج', interactive: true, tone: 'blue' }
  ];

  const ui = {
    statsTab: 'skills',
    savedWords: [],
    pIdx: 0,
    acrabMode: 'full',
    synOn: false,
    rhetOn: false,
    selWordIdx: 0
  };
  let lastStatsSig = '';

  function getSavedWords() {
    const arr = loadStore(RAGEH_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }
  ui.savedWords = getSavedWords();

  function isMobileTavan() {
    return window.matchMedia ? window.matchMedia('(max-width: 900px)').matches : window.innerWidth <= 900;
  }

  function toastMsg(msg, type) {
    try { if (typeof window.toast === 'function') { window.toast(msg, type || 'success'); return; } } catch (_) {}
  }

  function bumpSkill(key, amt) {
    try {
      const A = window.__SirajAdaptive;
      if (A && typeof A.bumpSkillProgress === 'function') A.bumpSkillProgress(key, amt || 4);
    } catch (_) {}
  }

  function bumpScience(key, amt) {
    const b = loadStore(SCIENCE_KEY, { sarf: 0, nahw: 0, balaghah: 0 }) || {};
    b[key] = (b[key] || 0) + (amt || 2);
    saveStore(SCIENCE_KEY, b);
  }

  function getScores() {
    const s = { speaking: 0, listening: 0, reading: 0, writing: 0, vocabulary: 0 };
    try {
      const A = window.__SirajAdaptive;
      if (A && typeof A.getSkillProgress === 'function') {
        const r = A.getSkillProgress();
        if (r) Object.keys(s).forEach((k) => { if (typeof r[k] === 'number') s[k] = Math.max(0, Math.min(100, Math.round(r[k]))); });
      }
    } catch (_) {}
    return s;
  }

  function getSciences(s) {
    const bonus = loadStore(SCIENCE_KEY, { sarf: 0, nahw: 0, balaghah: 0 }) || {};
    const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
    return {
      sarf: clamp((s.vocabulary + s.reading) / 2 + (bonus.sarf || 0)),
      nahw: clamp((s.reading + s.writing) / 2 + (bonus.nahw || 0)),
      balaghah: clamp(s.reading + (bonus.balaghah || 0))
    };
  }

  function getStatsMeta() {
    let streak = 0;
    try {
      const A = window.__SirajAdaptive;
      if (A && typeof A.getStreakDaysSafe === 'function') streak = Number(A.getStreakDaysSafe()) || 0;
    } catch (_) {}
    let mastered = 0;
    try {
      const v = loadStore('siraj-vocab-state', {});
      if (v && typeof v.masteredCount === 'number') mastered = v.masteredCount;
      if (!mastered && v && Array.isArray(v.masteredList)) mastered = v.masteredList.length;
    } catch (_) {}
    return { streak, mastered };
  }

  /* ── Hub stats ── */
  function getStatsModel() {
    const scores = getScores();
    const sci = getSciences(scores);
    const skills = [
      ['listening', 'شنیدار (پژواک)', scores.listening, 'var(--tm-sky)'],
      ['reading', 'خوانش (واکاو)', scores.reading, 'var(--tm-emerald-hi)'],
      ['vocabulary', 'واژگان (رَگه)', scores.vocabulary, 'var(--tm-amber-hi)'],
      ['writing', 'نگارش (نِگاشت)', scores.writing, 'var(--tm-violet)'],
      ['speaking', 'مکالمه (هم‌سخن)', scores.speaking, 'var(--tm-sky)']
    ];
    const sciences = [
      ['sarf', 'صَرف (ریشه و وزن)', sci.sarf, 'var(--tm-emerald-hi)'],
      ['nahw', 'نَحو (ساختار جمله)', sci.nahw, 'var(--tm-sky)'],
      ['balaghah', 'بلاغت (آرایه و فصاحت)', sci.balaghah, 'var(--tm-amber-hi)']
    ];
    return { skills: skills, sciences: sciences, meta: getStatsMeta() };
  }

  function rowsToHtml(rows) {
    return rows.map((r, i) =>
      '<div class="tm-stat-row" data-tm-row="' + r[0] + '" style="--tm-row-i:' + i + ';">' +
        '<div class="tm-stat-row-top"><span>' + r[1] + '</span><strong style="color:var(--tm-text1,#F8FAFC);">' + toFa(r[2]) + '٪</strong></div>' +
        '<div class="tm-bar-bg"><div class="tm-bar-fill" style="width:' + r[2] + '%;background:' + r[3] + ';"></div></div>' +
      '</div>'
    ).join('');
  }

  function footToHtml(meta) {
    return (
      '<span class="tm-foot-chip">' + toFa(meta.streak) + ' روز پیوسته</span>' +
      '<span class="tm-foot-chip">' + toFa(meta.mastered) + ' واژه تثبیت‌شده</span>'
    );
  }

  function buildStatsInner() {
    const m = getStatsModel();
    return (
      '<div class="tm-card-head"><strong><i class="tm-live-dot"></i>آمار پیشرفت تَوان</strong><span class="tm-live-lbl">زنده</span></div>' +
      '<div class="tm-seg2' + (ui.statsTab === 'sciences' ? ' sciences' : '') + '">' +
        '<span class="tm-seg2-slider" aria-hidden="true"></span>' +
        '<button type="button" class="tm-seg2-btn' + (ui.statsTab === 'skills' ? ' active' : '') + '" data-tm-stab="skills">مهارت‌ها</button>' +
        '<button type="button" class="tm-seg2-btn' + (ui.statsTab === 'sciences' ? ' active' : '') + '" data-tm-stab="sciences">علوم ادبی</button>' +
      '</div>' +
      '<div class="tm-stats-viewport' + (ui.statsTab === 'sciences' ? ' sciences' : '') + '">' +
        '<div class="tm-stats-track">' +
          '<div class="tm-stats-rows" data-tm-panel="sciences">' + rowsToHtml(m.sciences) + '</div>' +
          '<div class="tm-stats-rows" data-tm-panel="skills">' + rowsToHtml(m.skills) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="tm-stats-foot">' + footToHtml(m.meta) + '</div>'
    );
  }

  function renderHub() {
    const hub = $('tmHub');
    if (!hub) return;
    ui.savedWords = getSavedWords();
    const cardsHtml = SKILL_CARDS.map((c, i) => {
      let badge = '';
      if (c.isRageh) badge = '<span class="tm-open-pill amber" data-tm-rageh-count>' + toFa(ui.savedWords.length) + ' واژه</span>';
      if (c.rec) badge = '<span class="tm-start-pill">' + PLAY_ICON + '<span>پیشنهاد شروع</span></span>';
      if (!badge) badge = '<span class="tm-card-chev" aria-hidden="true">‹</span>';
      const interactive = (c.vakav || c.interactive) ? ' tm-interactive' : '';
      const tone = c.tone ? ' tm-tone-' + c.tone : '';
      return (
        '<button type="button" class="tm-skill-card' + interactive + tone + '" data-tm-card="' + c.id + '" style="--tm-i:' + i + ';">' +
          '<span class="tm-skill-ic-box">' + ICONS[c.id] + '</span>' +
          '<div class="tm-skill-meta">' +
            '<div class="tm-skill-title-row">' +
              '<span class="tm-skill-name">' + c.name + '</span>' +
            '</div>' +
            '<span class="tm-skill-sub">' + c.sub + '</span>' +
          '</div>' +
          badge +
        '</button>'
      );
    }).join('');

    hub.innerHTML =
      '<div class="tm-flow-lbl"><span>✦</span><span>مسیر پیوسته‌ی تسلط (از دریافت تا مکالمه)</span></div>' +
      cardsHtml +
      '<div class="tm-card-l1" id="tmStatsCard">' + buildStatsInner() + '</div>';
    lastStatsSig = ui.statsTab + '|' + JSON.stringify(getStatsModel());
    syncStatsViewportHeight($('tmStatsCard'));
  }

  function syncHeaderSpace() {
    const vl = $('view-live');
    if (!vl) return;
    const h = document.querySelector('.siraj-global-header');
    let space = 68;
    if (h) {
      const r = h.getBoundingClientRect();
      if (r.height > 0) space = Math.max(64, Math.round(r.bottom + 17));
    }
    if (vl.__tmSpace === space) return;
    vl.__tmSpace = space;
    vl.style.setProperty('--tm-header-space', space + 'px');
  }

  function syncStatsViewportHeight(card) {
    const el = card || $('tmStatsCard');
    if (!el) return;
    const view = el.querySelector('.tm-stats-viewport');
    if (!view) return;
    const panel = view.querySelector('[data-tm-panel="' + ui.statsTab + '"]');
    if (!panel) return;
    const h = panel.offsetHeight;
    if (!h) return;
    view.style.height = h + 'px';
  }

  function refreshStats() {
    const el = $('tmStatsCard');
    if (!el) return;
    const m = getStatsModel();
    const sig = ui.statsTab + '|' + JSON.stringify(m);
    if (sig === lastStatsSig) return;
    lastStatsSig = sig;
    const seg = el.querySelector('.tm-seg2');
    const view = el.querySelector('.tm-stats-viewport');
    const footEl = el.querySelector('.tm-stats-foot');
    if (seg) {
      seg.classList.toggle('sciences', ui.statsTab === 'sciences');
      seg.querySelectorAll('.tm-seg2-btn').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-tm-stab') === ui.statsTab);
      });
    }
    if (footEl) footEl.innerHTML = footToHtml(m.meta);
    if (!view) { el.innerHTML = buildStatsInner(); syncStatsViewportHeight(el); return; }
    // Both tab panels stay mounted; the track slides between them and the viewport height follows.
    view.classList.toggle('sciences', ui.statsTab === 'sciences');
    [['skills', m.skills], ['sciences', m.sciences]].forEach(function (pair) {
      const panel = view.querySelector('[data-tm-panel="' + pair[0] + '"]');
      if (!panel) return;
      pair[1].forEach(function (r) {
        const row = panel.querySelector('[data-tm-row="' + r[0] + '"]');
        if (!row) return;
        const strong = row.querySelector('strong');
        const fill = row.querySelector('.tm-bar-fill');
        const nextTxt = toFa(r[2]) + '٪';
        if (strong && strong.textContent !== nextTxt) {
          strong.textContent = nextTxt;
          row.classList.remove('tm-val-pulse');
          void row.offsetWidth;
          row.classList.add('tm-val-pulse');
        }
        if (fill) fill.style.width = r[2] + '%';
      });
    });
    syncStatsViewportHeight(el);
  }

  function refreshHubLive() {
    hookAdaptive();
    ui.savedWords = getSavedWords();
    const cnt = document.querySelector('#tmHub [data-tm-rageh-count]');
    if (cnt) cnt.textContent = toFa(ui.savedWords.length) + ' واژه';
    syncHeaderSpace();
    refreshStats();
    syncStatsViewportHeight();
  }

  function hookAdaptive() {
    const A = window.__SirajAdaptive;
    if (!A || A.__tmHooked) return;
    A.__tmHooked = true;
    if (typeof A.bumpSkillProgress === 'function') {
      const orig = A.bumpSkillProgress;
      A.bumpSkillProgress = function () {
        const r = orig.apply(this, arguments);
        try { window.dispatchEvent(new Event('siraj:progress')); } catch (_) {}
        return r;
      };
    }
  }

  /* ── Layer open/close (mobile push/pop with animation) ── */
  function getWrap() { return document.querySelector('#view-live .hs-hub-wrap'); }

  function closeAllLayers(wrap) {
    if (!wrap) return;
    wrap.querySelectorAll('.hs-skills-viewport.tm-open, .tm-vakav.tm-open').forEach((el) => el.classList.remove('tm-open'));
  }

  function ensureHsBodyChrome() {
    if (!$('tmHsBodyScrim')) {
      const scrim = document.createElement('div');
      scrim.className = 'tm-hs-body-scrim';
      scrim.id = 'tmHsBodyScrim';
      scrim.addEventListener('click', closeHsSheet);
      document.body.appendChild(scrim);
    }
    if (!$('tmHsBodyHeader')) {
      const hdr = document.createElement('div');
      hdr.className = 'tm-hs-body-header';
      hdr.id = 'tmHsBodyHeader';
      hdr.innerHTML =
        '<button type="button" class="tm-hs-body-back" onclick="window.__tmBackToHub && window.__tmBackToHub()" aria-label="بازگشت به مهارت‌ها" title="بازگشت به مهارت‌ها">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>' +
        '</button>' +
        '<span class="tm-hs-body-icon" aria-label="هم‌سخن" title="هم‌سخن">' + ICONS.speaking + '</span>';
      document.body.appendChild(hdr);
    }
  }

  let hsHistoryPushed = false;
  function pushSubpageHistory(id) {
    if (!isMobileTavan() || hsHistoryPushed) return;
    try {
      history.pushState({ tmSubpage: id || 'speaking' }, '');
      hsHistoryPushed = true;
    } catch (_) {}
  }

  function setSubpageChrome(active, cardId) {
    ensureHsBodyChrome();
    if (isMobileTavan() && active) {
      document.body.classList.add('tm-in-subpage');
      document.body.classList.toggle('tm-in-hamsokhan', cardId === 'speaking');
    } else {
      document.body.classList.remove('tm-in-subpage');
      document.body.classList.remove('tm-in-hamsokhan');
    }
  }

  function openCard(id) {
    const wrap = getWrap();
    if (!wrap) return;
    closeSheetUi();
    closeAllLayers(wrap);
    setSubpageChrome(true, id);
    pushSubpageHistory(id);
    if (id === 'reading') {
      renderVakav();
      const vk = $('tmVakav');
      if (vk) vk.classList.add('tm-open');
      wrap.classList.add('tm-layer-open');
      return;
    }
    if (typeof window.__switchLiveSkill === 'function') window.__switchLiveSkill(id);
    const vp = wrap.querySelector('.hs-skills-viewport');
    if (vp) vp.classList.add('tm-open');
    wrap.classList.add('tm-layer-open');
  }

  function closeLayer(fromPopstate) {
    const wrap = getWrap();
    if (!wrap) return;
    closeHsSheet();
    closeAllLayers(wrap);
    wrap.classList.remove('tm-layer-open');
    setSubpageChrome(false);
    closeSheetUi();
    if (fromPopstate) {
      hsHistoryPushed = false;
    } else if (hsHistoryPushed) {
      hsHistoryPushed = false;
      try { history.back(); } catch (_) {}
    }
    setTimeout(refreshHubLive, 320);
  }

  /* ── هم‌سخن mobile bottom sheets (chat & settings) ── */
  const hsSheetPortals = new Map();
  function portalToBody(el) {
    if (!el || hsSheetPortals.has(el)) return;
    const marker = document.createComment('tm-hs-portal');
    if (el.parentNode) el.parentNode.insertBefore(marker, el);
    hsSheetPortals.set(el, marker);
    document.body.appendChild(el);
  }
  function restoreFromBody(el) {
    if (!el || !hsSheetPortals.has(el)) return;
    const marker = hsSheetPortals.get(el);
    if (marker && marker.parentNode) {
      marker.parentNode.insertBefore(el, marker);
      marker.parentNode.removeChild(marker);
    }
    hsSheetPortals.delete(el);
  }

  function openHsSheet(kind) {
    if (!isMobileTavan()) return;
    ensureHsBodyChrome();
    closeHsSheet();
    const scrim = $('tmHsBodyScrim');
    const target = kind === 'settings' ? $('hsConfigPills') : $('hsSpeakingChat');
    if (!target) return;
    portalToBody(target);
    if (scrim) scrim.classList.add('open');
    requestAnimationFrame(() => {
      target.classList.add('tm-as-sheet');
    });
    if (kind === 'chat') {
      const box = $('hsTranscriptBox');
      if (box) setTimeout(() => { box.scrollTop = box.scrollHeight; }, 40);
    }
  }

  function closeHsSheet() {
    const scrim = $('tmHsBodyScrim');
    const chat = $('hsSpeakingChat');
    const cfg = $('hsConfigPills');
    if (scrim) scrim.classList.remove('open');
    if (chat) chat.classList.remove('tm-as-sheet');
    if (cfg) cfg.classList.remove('tm-as-sheet');
    if (window.__SirajTavan && typeof window.__SirajTavan.closeAllLiveDropdowns === 'function') {
      window.__SirajTavan.closeAllLiveDropdowns();
    }
    setTimeout(() => {
      if (chat && !chat.classList.contains('tm-as-sheet')) restoreFromBody(chat);
      if (cfg && !cfg.classList.contains('tm-as-sheet')) restoreFromBody(cfg);
    }, 300);
  }

  window.__tmOpenHsSheet = openHsSheet;
  window.__tmCloseHsSheet = closeHsSheet;

  /* ── Caption hide/show toggle ── */
  const CAPTION_HIDE_KEY = 'siraj_hs_caption_hidden_v1';
  function applyCaptionVisibility() {
    const wrap = $('tmHsCaptionWrap');
    if (!wrap) return;
    const hidden = localStorage.getItem(CAPTION_HIDE_KEY) === '1';
    wrap.classList.toggle('is-hidden', hidden);
  }
  window.__tmToggleHsCaption = function () {
    const hidden = localStorage.getItem(CAPTION_HIDE_KEY) === '1';
    try { localStorage.setItem(CAPTION_HIDE_KEY, hidden ? '0' : '1'); } catch (_) {}
    applyCaptionVisibility();
  };

  /* ── Talk mode switch inside Settings sheet ── */
  window.__tmSetTalkMode = function (mode) {
    if (mode !== 'tap' && mode !== 'hold') return;
    const T = window.__SirajTavan;
    if (!T || !T.state) return;
    if (T.state.talkMode === mode) return;
    if (typeof window.__toggleLiveTalkMode === 'function') {
      window.__toggleLiveTalkMode();
    } else {
      T.state.talkMode = mode;
      try { localStorage.setItem('siraj_live_talk_mode', mode); } catch (_) {}
      if (typeof T.updateControlsUI === 'function') T.updateControlsUI();
    }
    document.querySelectorAll('[data-tm-talkmode]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tm-talkmode') === mode);
    });
  };

  /* ── واکاو ── */
  function renderVakav() {
    const el = $('tmVakav');
    if (!el) return;
    const p = PASSAGES[ui.pIdx];
    const acrabLbl = ui.acrabMode === 'full' ? 'کامل' : (ui.acrabMode === 'end' ? 'پایانی' : 'بی‌اعراب');
    const wordsHtml = p.words.map((w, idx) => {
      const txt = ui.acrabMode === 'full' ? w.full : (ui.acrabMode === 'end' ? w.end : w.plain);
      const synCls = ui.synOn ? (' syn-' + w.syn) : '';
      const rhetCls = (ui.rhetOn && w.rhet) ? ' rhet-glow' : '';
      const selCls = ui.selWordIdx === idx ? ' selected' : '';
      return '<span class="tm-word' + synCls + rhetCls + selCls + '" data-tm-widx="' + idx + '">' + txt + '</span>';
    }).join(' ');

    el.innerHTML =
      '<div class="tm-subheader">' +
        '<button type="button" class="tm-btn-glass tm-back-icon" data-tm-back aria-label="بازگشت به مهارت‌ها" title="بازگشت به مهارت‌ها">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>' +
        '</button>' +
        '<strong class="tm-subheader-title">واکاو · تشریح متن</strong>' +
        '<button type="button" class="tm-btn-glass active num" data-tm-passage>متن ' + toFa(ui.pIdx + 1) + ' از ' + toFa(PASSAGES.length) + '</button>' +
      '</div>' +
      '<div class="tm-xray-bar">' +
        '<button type="button" class="tm-xray-chip on-sky" data-tm-acrab>اعراب: ' + acrabLbl + '</button>' +
        '<button type="button" class="tm-xray-chip' + (ui.synOn ? ' on-sky' : '') + '" data-tm-syn>لایه‌ی نحو</button>' +
        '<button type="button" class="tm-xray-chip' + (ui.rhetOn ? ' on-amber' : '') + '" data-tm-rhet>بلاغت ✨</button>' +
      '</div>' +
      (ui.synOn
        ? '<div class="tm-syntax-legend">' +
            '<span><strong style="color:var(--tm-sky);">—</strong> فعل</span>' +
            '<span><strong style="color:var(--tm-emerald-hi);">—</strong> فاعل / مبتدا</span>' +
            '<span><strong style="color:var(--tm-violet);">—</strong> مفعول / متمم</span>' +
          '</div>'
        : '') +
      '<div class="tm-reading-card">' +
        '<div class="tm-passage-title">' + p.title + '</div>' +
        '<div class="tm-ar-passage">' + wordsHtml + '</div>' +
        '<div class="tm-passage-hint">روی هر واژه ضربه بزن تا ریشه، وزن و نقش نحوی آن باز شود.</div>' +
      '</div>' +
      '<div class="tm-thumb-footer">' +
        '<div class="tm-two-col">' +
          '<button type="button" class="tm-btn-primary" data-tm-quiz>چالش درک مطلب (۱ سؤال)</button>' +
          '<button type="button" class="tm-btn-glass active" data-tm-to-speaking>تمرین در هم‌سخن ←</button>' +
        '</div>' +
      '</div>';
  }

  function speakAr(text) {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ar-SA';
        u.rate = 0.92;
        window.speechSynthesis.speak(u);
        toastMsg('در حال پخش تلفظ عربی 🔊', 'info');
        return;
      } catch (_) {}
    }
    toastMsg('تلفظ در این مرورگر پشتیبانی نمی‌شود', 'info');
  }

  /* ── Sheets (word inspector / quiz) ── */
  function ensureSheetEls() {
    if ($('tmSheet')) return;
    const scrim = document.createElement('div');
    scrim.className = 'tm-sheet-scrim';
    scrim.id = 'tmSheetScrim';
    const sheet = document.createElement('section');
    sheet.className = 'tm-sheet';
    sheet.id = 'tmSheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', 'جزئیات واژه');
    document.body.appendChild(scrim);
    document.body.appendChild(sheet);
  }

  function openSheetUi() {
    ensureSheetEls();
    $('tmSheetScrim').classList.add('open');
    $('tmSheet').classList.add('open');
  }

  function closeSheetUi() {
    const sc = $('tmSheetScrim');
    const sh = $('tmSheet');
    if (sc) sc.classList.remove('open');
    if (sh) sh.classList.remove('open');
  }

  function wordInspectorHtml(w, saved) {
    return (
      '<div class="tm-sheet-handle"></div>' +
      '<div class="tm-sheet-head">' +
        '<strong class="tm-sheet-word" dir="rtl">' + w.full + '</strong>' +
        '<button type="button" class="tm-btn-speak" data-tm-speak="' + escAttr(w.full) + '">🔊 تلفظ</button>' +
      '</div>' +
      '<div class="tm-insp-box">' +
        '<span class="tm-insp-label">معنی در این جمله</span>' +
        '<strong class="tm-insp-mean">' + w.mean + '</strong>' +
      '</div>' +
      '<div class="tm-insp-grid">' +
        '<div class="tm-insp-box"><span class="tm-insp-label">ریشه‌ی سه‌حرفی</span><strong class="tm-insp-root">' + w.root + '</strong></div>' +
        '<div class="tm-insp-box"><span class="tm-insp-label">وزنِ صَرفی</span><strong class="tm-insp-wazn">' + w.wazn + '</strong></div>' +
      '</div>' +
      '<div class="tm-insp-box tm-insp-role"><span class="tm-insp-label">نقش نَحوی</span><strong>' + w.role + '</strong></div>' +
      (w.rhet ? '<div class="tm-insp-rhet">✨ <strong>نکته‌ی بلاغی:</strong> ' + w.rhet + '</div>' : '') +
      '<div class="tm-sheet-actions">' +
        '<button type="button" class="' + (saved ? 'tm-btn-glass tm-sheet-saved' : 'tm-btn-primary') + '" data-tm-save="' + escAttr(w.full) + '">' +
          (saved ? '✓ در رَگه ذخیره شد' : '+ ذخیره در رَگه') +
        '</button>' +
        '<button type="button" class="tm-btn-glass active" data-tm-ask="' + escAttr(w.full) + '">پرسش از سراج ✦</button>' +
      '</div>'
    );
  }

  function openWordSheet(idx) {
    ui.selWordIdx = idx;
    renderVakav();
    const p = PASSAGES[ui.pIdx];
    const w = p.words[idx];
    if (!w) return;
    const saved = ui.savedWords.indexOf(w.full) !== -1;
    ensureSheetEls();
    $('tmSheet').innerHTML = wordInspectorHtml(w, saved);
    openSheetUi();
    bumpSkill('reading', 1);
    bumpScience(w.rhet ? 'balaghah' : 'sarf', 1);
  }

  function saveWord(word) {
    if (!word) return;
    if (ui.savedWords.indexOf(word) === -1) {
      ui.savedWords.push(word);
      saveStore(RAGEH_KEY, ui.savedWords);
      bumpSkill('vocabulary', 4);
      bumpScience('sarf', 2);
      toastMsg('«' + word + '» در رَگه ذخیره شد ✓', 'success');
    }
    const p = PASSAGES[ui.pIdx];
    const w = p.words[ui.selWordIdx];
    if (w && $('tmSheet')) $('tmSheet').innerHTML = wordInspectorHtml(w, true);
    refreshHubLive();
  }

  function openQuizSheet() {
    const q = PASSAGES[ui.pIdx].quiz;
    ensureSheetEls();
    $('tmSheet').innerHTML =
      '<div class="tm-sheet-handle"></div>' +
      '<strong style="font-size:14px;color:var(--tm-sky);">🎯 چالش درک مطلب</strong>' +
      '<p class="tm-quiz-q">' + q.q + '</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px;">' +
        q.opts.map((opt, idx) =>
          '<button type="button" class="tm-quiz-opt" data-tm-qopt="' + idx + '"><span class="num">' + toFa(idx + 1) + '.</span><span>' + opt + '</span></button>'
        ).join('') +
      '</div>' +
      '<button type="button" class="tm-btn-glass" data-tm-sheet-close style="height:38px;">بستن</button>';
    openSheetUi();
  }

  function answerQuiz(btn) {
    const q = PASSAGES[ui.pIdx].quiz;
    const idx = Number(btn.getAttribute('data-tm-qopt'));
    if (idx === q.ans) {
      btn.classList.add('right');
      bumpSkill('reading', 5);
      bumpScience('balaghah', 3);
      toastMsg('آفرین! پاسخ درست بود 🎉', 'success');
      setTimeout(closeSheetUi, 560);
    } else {
      btn.classList.add('wrong');
      toastMsg('دوباره دقت کن! به تضاد یا معنای جمله نگاه کن.', 'error');
      setTimeout(() => btn.classList.remove('wrong'), 420);
    }
  }

  function askSiraj(text) {
    closeSheetUi();
    try {
      if (typeof window.switchView === 'function') window.switchView('chat');
      const di = document.getElementById('aiDynamicIsland');
      if (di && !di.classList.contains('expanded') && typeof window.handleDynamicIslandClick === 'function') {
        window.handleDynamicIslandClick();
      }
      const inp = document.getElementById('aiIslandInput');
      if (inp) {
        inp.value = text;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        try { inp.focus(); } catch (_) {}
      }
    } catch (_) {}
  }

  /* ── Global hooks used by tavan-ui.js markup ── */
  window.__tmOnLiveRender = function () {
    ensureSheetEls();
    renderHub();
    applyCaptionVisibility();
    if ($('tmVakav') && $('tmVakav').classList.contains('tm-open')) renderVakav();
    resetToHub();
  };
  window.__tmBackToHub = function () { closeLayer(); };

  /* Always show the hub again when the user comes back to توان */
  function resetToHub() {
    const wrap = getWrap();
    if (!wrap) return;
    closeHsSheet();
    closeSheetUi();
    closeAllLayers(wrap);
    wrap.classList.remove('tm-layer-open');
    setSubpageChrome(false);
    refreshHubLive();
  }
  function hookSwitchView() {
    if (typeof window.switchView !== 'function' || window.switchView.__tmHooked) return;
    const prev = window.switchView;
    const wrapped = function (view) {
      if (view !== 'live') setSubpageChrome(false);
      const r = prev.apply(this, arguments);
      if (view === 'live') setTimeout(function () { syncHeaderSpace(); resetToHub(); refreshHubLive(); }, 0);
      return r;
    };
    wrapped.__tmHooked = true;
    window.switchView = wrapped;
  }
  hookSwitchView();
  hookAdaptive();
  window.addEventListener('DOMContentLoaded', hookSwitchView);
  window.addEventListener('load', hookSwitchView);
  setTimeout(hookSwitchView, 600);
  setTimeout(hookAdaptive, 300);
  setTimeout(refreshHubLive, 1200);
  syncHeaderSpace();
  window.addEventListener('load', syncHeaderSpace);
  window.addEventListener('resize', function () { syncHeaderSpace(); syncStatsViewportHeight(); });
  window.addEventListener('orientationchange', function () {
    setTimeout(syncHeaderSpace, 250);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncHeaderSpace);
  }

  /* Live sync with the rest of the app (planner, chat, live voice, vocab) */
  window.addEventListener('siraj:progress', refreshHubLive);
  window.addEventListener('storage', refreshHubLive);
  window.addEventListener('focus', refreshHubLive);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) refreshHubLive();
  });
  setInterval(function () {
    if (document.hidden || !isMobileTavan()) return;
    const v = $('view-live');
    if (!v || !v.classList.contains('active')) return;
    refreshHubLive();
  }, 2600);
  window.__tmScaffoldBack = function () {
    if (isMobileTavan()) closeLayer();
    else if (typeof window.__switchLiveSkill === 'function') window.__switchLiveSkill('speaking');
  };

  /* ── Delegated events ── */
  document.addEventListener('click', function (e) {
    const t = e.target;
    if (!t || !t.closest) return;

    const card = t.closest('[data-tm-card]');
    if (card) { openCard(card.getAttribute('data-tm-card')); return; }

    const stab = t.closest('[data-tm-stab]');
    if (stab) { ui.statsTab = stab.getAttribute('data-tm-stab') === 'sciences' ? 'sciences' : 'skills'; refreshStats(); return; }

    if (t.closest('[data-tm-back]')) { closeLayer(); return; }
    if (t.closest('[data-tm-passage]')) { ui.pIdx = (ui.pIdx + 1) % PASSAGES.length; ui.selWordIdx = 0; renderVakav(); return; }
    if (t.closest('[data-tm-acrab]')) {
      ui.acrabMode = ui.acrabMode === 'full' ? 'end' : (ui.acrabMode === 'end' ? 'plain' : 'full');
      renderVakav(); return;
    }
    if (t.closest('[data-tm-syn]')) { ui.synOn = !ui.synOn; renderVakav(); return; }
    if (t.closest('[data-tm-rhet]')) { ui.rhetOn = !ui.rhetOn; renderVakav(); return; }
    if (t.closest('[data-tm-quiz]')) { openQuizSheet(); return; }
    if (t.closest('[data-tm-to-speaking]')) { openCard('speaking'); return; }

    const widx = t.closest('[data-tm-widx]');
    if (widx) { openWordSheet(Number(widx.getAttribute('data-tm-widx'))); return; }

    const sp = t.closest('[data-tm-speak]');
    if (sp) { speakAr(sp.getAttribute('data-tm-speak')); return; }
    const sv = t.closest('[data-tm-save]');
    if (sv) { saveWord(sv.getAttribute('data-tm-save')); return; }
    const ak = t.closest('[data-tm-ask]');
    if (ak) { askSiraj('ریشه و کاربرد واژه‌ی «' + ak.getAttribute('data-tm-ask') + '» چیست؟'); return; }
    const qo = t.closest('[data-tm-qopt]');
    if (qo) { answerQuiz(qo); return; }

    if (t.closest('#tmSheetScrim') || t.closest('[data-tm-sheet-close]')) { closeSheetUi(); return; }

    const hsSheetBtn = t.closest('[data-tm-hs-sheet]');
    if (hsSheetBtn) { openHsSheet(hsSheetBtn.getAttribute('data-tm-hs-sheet')); return; }
  });

  window.addEventListener('popstate', function () {
    const hsScrim = $('tmHsBodyScrim');
    if (hsScrim && hsScrim.classList.contains('open')) {
      closeHsSheet();
      // Keep the subpage history guard intact when dismissing a sheet
      if (document.body.classList.contains('tm-in-subpage')) {
        try { history.pushState({ tmSubpage: 'speaking' }, ''); hsHistoryPushed = true; } catch (_) {}
      }
      return;
    }
    const wkSheet = $('tmSheet');
    if (wkSheet && wkSheet.classList.contains('open')) {
      closeSheetUi();
      if (document.body.classList.contains('tm-in-subpage')) {
        try { history.pushState({ tmSubpage: 'reading' }, ''); hsHistoryPushed = true; } catch (_) {}
      }
      return;
    }
    const wrap = getWrap();
    if (wrap && wrap.classList.contains('tm-layer-open')) {
      closeLayer(true);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeHsSheet();
      if ($('tmSheet') && $('tmSheet').classList.contains('open')) closeSheetUi();
    }
  });
})();
