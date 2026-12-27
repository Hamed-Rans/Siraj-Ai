/* ═══════════════════════════════════════════════════════════════
   NAMA (نما) BENTO HOME — 100% REAL CONNECTED & DYNAMIC ENGINE
   • Connected to: siraj-planner + Zharfa Study Room (__openStudy)
   • Connected to: siraj-history (chats) + siraj-daily-state (library)
   • Connected to: live-voice.js prefs (siraj_live_voice/model, dialect)
   • Real Telemetry: zero hardcoded fake skill scores; computed from
     completed tasks, studiedMinutes, live voice seconds, chat turns,
     and mastered flashcards.
   ═══════════════════════════════════════════════════════════════ */
(function initNamaDashboard() {
    'use strict';

    const ADAPTIVE_KEY = 'siraj-adaptive-today';
    const SKILLS_KEY = 'siraj-skill-progress';
    const META_KEY = 'siraj-nama-meta';
    const VOCAB_KEY = 'siraj-vocab-state';
    const DAILY_STATE_KEY = 'siraj-daily-state';
    const LIVE_HIST_KEY = 'siraj-live-history';
    const WORKER_ROOT = 'https://siraj-proxy.hamedansarifar.workers.dev';
    const LIVE_WS_URL = 'wss://siraj-proxy.hamedansarifar.workers.dev/live/ws';

    const SKILL_DEFS = [
        { id: 'speaking',   name: 'مکالمه', desc: 'گفتگوی زنده هم‌سخن و مکالمه‌ی روزمره' },
        { id: 'listening',  name: 'شنیدن',  desc: 'درک شنیداری و پخش صوت عربی' },
        { id: 'reading',    name: 'خواندن', desc: 'خوانش متون، ادبیات و آیتم‌های روزانه' },
        { id: 'writing',    name: 'نوشتن',  desc: 'تمرین‌های نحو، اعراب و جمله‌سازی' },
        { id: 'vocabulary', name: 'واژگان', desc: 'واژگان تثبیت‌شده و کتابخانه‌ی یادگیری' }
    ];

    const VOICE_NAMES_FA = {
        Aoede: 'مهتاب', Puck: 'سهراب', Kore: 'نگار', Orus: 'دارا',
        Fenrir: 'کیوان', Zephyr: 'نسیم', Charon: 'آرش', Leda: 'یاس'
    };

    const STARTER_TEMPLATES = [
        {
            id: 'light',
            label: 'سبک · ۱۰ دق',
            mins: 10,
            steps: [
                { title: 'مرور سریع واژه‌های کاربردی', skillId: 'vocabulary', mins: 4 },
                { title: 'مکالمه‌ی کوتاه روزمره', skillId: 'speaking', mins: 6 }
            ]
        },
        {
            id: 'balanced',
            label: 'متعادل · ۱۸ دق',
            mins: 18,
            steps: [
                { title: 'بازنویسی ۲ جمله‌ی کاری', skillId: 'writing', mins: 6 },
                { title: 'خوانش متن معاصر عربی', skillId: 'reading', mins: 6 },
                { title: 'گفتگوی کوتاه با هم‌سخن', skillId: 'speaking', mins: 6 }
            ]
        },
        {
            id: 'speaking',
            label: 'مکالمه‌محور · ۲۵ دق',
            mins: 25,
            steps: [
                { title: 'شنیدار گفتگوی زنده', skillId: 'listening', mins: 7 },
                { title: 'مکالمه‌ی تعاملی در هم‌سخن', skillId: 'speaking', mins: 10 },
                { title: 'تثبیت اصطلاحات پرکاربرد', skillId: 'vocabulary', mins: 8 }
            ]
        }
    ];

    const BASE_VOICE_TOPICS = [
        { title: 'سفارش در کافه‌ی بغداد', hint: 'شروع سفارش قهوه و احوالپرسی کوتاه' },
        { title: 'پیشنهاد همکاری کوتاه', hint: 'هماهنگی برای یک کار یا پروژه‌ی مشترک' },
        { title: 'گفت‌وگو درباره‌ی یک خبر فناوری', hint: 'بیان نظر کوتاه درباره یک ابزار جدید' },
        { title: 'پرسیدن مسیر در شهر', hint: 'آدرس‌پرسی محترمانه و طبیعی' }
    ];

    // Mirror planner-v2.js daily poems/words so Card 4 connects with Daily Library
    const PLANNER_DAILY_CARDS = [
        { plain: 'على قدر أهل العزم تأتي العزائم', diac: 'عَلَى قَدْرِ أَهْلِ الْعَزْمِ تَأْتِي الْعَزَائِمُ', tag: 'بیت روز · المتنبي', mean: 'به اندازه اراده‌ی انسان‌ها تصمیم‌های بزرگ پدید می‌آید.', root: 'ع · ز · م', exP: 'على قدر أهل العزم تأتي العزائم وتأتي على قدر الكرام المكارم.', exD: 'عَلَى قَدْرِ أَهْلِ الْعَزْمِ تَأْتِي الْعَزَائِمُ وَتَأْتِي عَلَى قَدْرِ الْكِرَامِ الْمَكَارِمُ.', exFa: 'به‌اندازه همت اهل عزم، کارهای بزرگ می‌آید.' },
        { plain: 'ما نيل المطالب بالتمني', diac: 'وَمَا نَيْلُ الْمَطَالِبِ بِالتَّمَنِّي', tag: 'بیت روز · أحمد شوقي', mean: 'خواسته‌ها صرفاً با آرزو کردن به دست نمی‌آیند.', root: 'ن · ي · ل / ط · ل · ب', exP: 'وما نيل المطالب بالتمني ولكن تؤخذ الدنيا غلابا.', exD: 'وَمَا نَيْلُ الْمَطَالِبِ بِالتَّمَنِّي وَلَكِنْ تُؤْخَذُ الدُّنْيَا غِلَابَا.', exFa: 'با آرزو به مقصد نمی‌رسی؛ دنیا با کوشش به دست می‌آید.' },
        { plain: 'تطبيق عملي', diac: 'تَطْبِيقٌ عَمَلِيٌّ', tag: 'فصیح · کاری', mean: 'کاربرد عملی / پیاده‌سازی واقعی', root: 'ط · ب · ق / ع · م · ل', exP: 'هذا المشروع تطبيق عملي ممتاز.', exD: 'هٰذَا المَشْرُوعُ تَطْبِيقٌ عَمَلِيٌّ مُمْتَازٌ.', exFa: 'این پروژه یک کاربرد عملی عالی است.' },
        { plain: 'بكل بساطة', diac: 'بِكُلِّ بَسَاطَةٍ', tag: 'روزمره · همه‌لهجه‌ها', mean: 'به‌سادگیِ تمام', root: 'ب · س · ط', exP: 'يمكنك تعديل الخطة بكل بساطة.', exD: 'يُمْكِنُكَ تَعْدِيلُ الخُطَّةِ بِكُلِّ بَسَاطَةٍ.', exFa: 'می‌توانی برنامه را به‌سادگی تغییر دهی.' }
    ];

    const PRACTICE_FALLBACK = {
        writing: {
            q: 'طبیعی‌ترین معادل کاری برای «می‌تونیم زمان جلسه رو دو روز عقب بندازیم؟» کدام است؟',
            arP: 'تأجيل موعد الاجتماع', arD: 'تَأْجِيلُ مَوْعِدِ الاجْتِمَاعِ',
            opts: ['هل يمكننا تأجيل موعد الاجتماع يومين؟', 'أنا أريد النوم بعد الاجتماع.'], ok: 0,
            why: '«هل يمكننا تأجيل...» مودبانه‌ترین و طبیعی‌ترین ساختار کاری است.'
        },
        speaking: {
            q: 'در گفتگوی روزمره، پاسخ طبیعی به «شلونك اليوم؟» کدام است؟',
            arP: 'شلونك اليوم؟', arD: 'شْلُونَك اليُوم؟',
            opts: ['الحمد لله زين، شكو ماكو؟', 'الكتاب على الطاولة.'], ok: 0,
            why: 'در لهجه‌ی عراقی «الحمد لله زين» یعنی خوبم و «شكو ماكو» یعنی چه خبر.'
        },
        reading: {
            q: 'معنای عبارت «تطبيق عملي» در متن زیر چیست؟',
            arP: 'هذا المشروع تطبيق عملي ممتاز.', arD: 'هٰذَا المَشْرُوعُ تَطْبِيقٌ عَمَلِيٌّ مُمْتَازٌ.',
            opts: ['کاربرد عملی و واقعی', 'تعطیلی پروژه'], ok: 0,
            why: '«تطبيق» از ریشه‌ی «طبق» در معنای مدرن یعنی اجرا و کاربرد عملی.'
        },
        listening: {
            q: 'با فرض شنیدن جمله‌ی زیر، زمان ارسال فایل چه موقع است؟',
            arP: 'سأرسل الملف قبل الساعة الخامسة.', arD: 'سَأُرْسِلُ المِلَفَّ قَبْلَ السَّاعَةِ الخَامِسَةِ.',
            opts: ['پیش از ساعت پنج', 'فردا شب'], ok: 0,
            why: '«قبل الساعة الخامسة» یعنی قبل از ساعت پنج.'
        },
        vocabulary: {
            q: 'واژه‌ی عربی «واجهة مستخدم» در فارسی چه معنایی دارد؟',
            arP: 'واجهة مستخدم', arD: 'وَاجِهَةُ مُسْتَخْدِمٍ',
            opts: ['رابط کاربری (UI)', 'پایگاه داده'], ok: 0,
            why: '«واجهة» به معنی نما/سطح روبرو و در فناوری به معنی رابط است.'
        }
    };

    const DIALECT_KEY_TO_FA = { fusha: 'فصیح', iraqi: 'عراقی', levantine: 'شامی' };
    const DIALECT_FA_TO_KEY = { 'فصیح': 'fusha', 'عراقی': 'iraqi', 'شامی': 'levantine' };
    const ICONS = {
        speaking: [['path', { d: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z' }], ['path', { d: 'M19 10v2a7 7 0 0 1-14 0v-2' }], ['line', { x1: 12, y1: 19, x2: 12, y2: 22 }]],
        listening: [['path', { d: 'M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3' }]],
        reading: [['path', { d: 'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20' }]],
        writing: [['path', { d: 'M12 20h9' }], ['path', { d: 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z' }]],
        vocabulary: [['polygon', { points: '12 2 2 7 12 12 22 7 12 2' }], ['polyline', { points: '2 17 12 22 22 17' }], ['polyline', { points: '2 12 12 17 22 12' }]],
        check: [['polyline', { points: '20 6 9 17 4 12' }]],
        volume: [['polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }], ['path', { d: 'M15.5 8.5a5 5 0 0 1 0 7' }]],
        chat: [['path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }]],
        stop: [['rect', { x: 6, y: 6, width: 12, height: 12, rx: 2 }]],
        arrowLeft: [['line', { x1: 19, y1: 12, x2: 5, y2: 12 }], ['polyline', { points: '11 6 5 12 11 18' }]],
        flame: [['path', { d: 'M12 2.5c.8 3.2-1.8 4.9-1.8 7.5 0 1.4 1 2.5 2.3 2.5 1.8 0 2.9-1.6 2.5-3.8 2.4 1.8 3.8 4.4 3.8 7.1A6.8 6.8 0 0 1 12 22.5a6.8 6.8 0 0 1-6.8-6.7c0-4.4 3.1-7.8 6.8-13.3Z' }]],
        refresh: [['path', { d: 'M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }], ['path', { d: 'M3 3v5h5' }], ['path', { d: 'M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16' }], ['path', { d: 'M16 16h5v5' }]],
        close: [['line', { x1: 18, y1: 6, x2: 6, y2: 18 }], ['line', { x1: 6, y1: 6, x2: 18, y2: 18 }]]
    };

    const SVG_NS = 'http://www.w3.org/2000/svg';
    function svgEl(tag, attrs = {}) {
        const n = document.createElementNS(SVG_NS, tag);
        for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
        return n;
    }
    function iconSvg(paths, cls = 'nama-ic nama-ic-sm') {
        const s = svgEl('svg', { class: cls, viewBox: '0 0 24 24', 'aria-hidden': 'true' });
        (paths || []).forEach(([t, a]) => s.appendChild(svgEl(t, a)));
        return s;
    }
    function clearEl(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }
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

    function stripTashkeel(s) {
        return String(s || '').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
    }
    function toFaNum(v) {
        return String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    }
    function toEnNum(s) {
        return String(s || '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
    }
    function dateKeyOffset(offset) {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() + (offset || 0));
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function getSafeSettings() {
        return (typeof settings !== 'undefined' && settings) ? settings : {};
    }
    function getLevelLabelSafe() {
        const lvl = typeof getUserLevel === 'function' ? getUserLevel() : 'beginner';
        const map = typeof LEVEL_LABELS !== 'undefined' ? LEVEL_LABELS : { beginner: 'مبتدی', intermediate: 'متوسط', advanced: 'پیشرفته' };
        return { lvl, label: map[lvl] || 'مبتدی' };
    }

    /* ── Persistent Real Storage Helpers ── */
    function getAdaptiveState() {
        const today = dateKeyOffset(0);
        let st = { date: today, capacity: 'balanced', focus: 'auto', tashkeel: false, learnedMap: {} };
        try {
            const raw = JSON.parse(localStorage.getItem(ADAPTIVE_KEY) || 'null');
            if (raw && typeof raw === 'object') {
                st = Object.assign(st, raw);
                if (st.date !== today) st.date = today;
            }
        } catch (_) {}
        return st;
    }
    function saveAdaptiveState(st) {
        try { localStorage.setItem(ADAPTIVE_KEY, JSON.stringify(st)); } catch (_) {}
    }

    function loadNamaMeta() {
        let m = { shield: true, selectedStarterId: 'balanced', activityDates: {}, voiceSecondsByDay: {}, ttsPlays: 0, skillXp: {} };
        try {
            const raw = JSON.parse(localStorage.getItem(META_KEY) || 'null');
            if (raw && typeof raw === 'object') m = Object.assign(m, raw);
        } catch (_) {}
        if (!m.activityDates || typeof m.activityDates !== 'object') m.activityDates = {};
        if (!m.voiceSecondsByDay || typeof m.voiceSecondsByDay !== 'object') m.voiceSecondsByDay = {};
        if (!m.skillXp || typeof m.skillXp !== 'object') m.skillXp = {};
        return m;
    }
    function saveNamaMeta(m) {
        try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (_) {}
    }
    function logActivityToday() {
        const m = loadNamaMeta();
        const k = dateKeyOffset(0);
        m.activityDates[k] = (m.activityDates[k] || 0) + 1;
        saveNamaMeta(m);
    }

    function loadLiveHistory() {
        try {
            const arr = JSON.parse(localStorage.getItem(LIVE_HIST_KEY) || '[]');
            return Array.isArray(arr) ? arr : [];
        } catch (_) { return []; }
    }
    function appendLiveHistory(role, text, dialectFa) {
        const clean = String(text || '').trim();
        if (!clean) return;
        const arr = loadLiveHistory();
        arr.push({ role, text: clean, dialect: dialectFa || 'فصیح', ts: Date.now() });
        try { localStorage.setItem(LIVE_HIST_KEY, JSON.stringify(arr.slice(-30))); } catch (_) {}
    }

    function loadDailyLibraryState() {
        try { return JSON.parse(localStorage.getItem(DAILY_STATE_KEY) || '{}') || {}; } catch (_) { return {}; }
    }
    function saveDailyLibraryState(obj) {
        try { localStorage.setItem(DAILY_STATE_KEY, JSON.stringify(obj)); } catch (_) {}
    }

    function loadVocabState() {
        let v = { deck: null, masteredCount: 0, masteredList: [], lastSeedDate: '' };
        try {
            const raw = JSON.parse(localStorage.getItem(VOCAB_KEY) || 'null');
            if (raw && typeof raw === 'object') v = Object.assign(v, raw);
        } catch (_) {}
        if (!Array.isArray(v.deck)) {
            v.deck = PLANNER_DAILY_CARDS.map((x) => ({ ...x }));
            v.lastSeedDate = dateKeyOffset(0);
            saveVocabState(v);
        }
        if (!Array.isArray(v.masteredList)) v.masteredList = [];
        return v;
    }
    function saveVocabState(v) {
        try { localStorage.setItem(VOCAB_KEY, JSON.stringify(v)); } catch (_) {}
    }

    function inferSkillFromTitle(title) {
        const t = String(title || '');
        if (/مکالمه|گفتگو|گفت‌وگو|صحبت|هم‌سخن|لهجه/.test(t)) return 'speaking';
        if (/شنید|صوت|گوش/.test(t)) return 'listening';
        if (/خوانش|خواندن|متن|بیت|خبر|مقاله|شعر/.test(t)) return 'reading';
        if (/نوشت|نگارش|جمله|بازنویسی|اعراب|انشا|نحو|صرف/.test(t)) return 'writing';
        if (/واژه|لغت|اصطلاح|ریشه|کلمه/.test(t)) return 'vocabulary';
        return 'reading';
    }

    /* ── REAL Telemetry Engine (Zero Fake Starting Numbers) ── */
    function computeRealTelemetry() {
        const meta = loadNamaMeta();
        const vocab = loadVocabState();
        const dailyLib = loadDailyLibraryState();
        let pl = { days: {} };
        try { if (typeof loadPlannerNew === 'function') pl = loadPlannerNew(); } catch (_) {}
        let hist = {};
        try { if (typeof loadHistory === 'function') hist = loadHistory(); } catch (_) {}

        const xp = { speaking: 0, listening: 0, reading: 0, writing: 0, vocabulary: 0 };

        // 0. Baseline radar from first-time onboarding (siraj_user_profile_v3)
        try {
            const obRaw = JSON.parse(localStorage.getItem('siraj_user_profile_v3') || 'null');
            if (obRaw && obRaw.completed && obRaw.radar && typeof obRaw.radar === 'object') {
                const r = obRaw.radar;
                if (typeof r.listen === 'number') xp.listening += Math.max(0, Math.min(100, r.listen));
                if (typeof r.read === 'number') xp.reading += Math.max(0, Math.min(100, r.read));
                if (typeof r.grammar === 'number') xp.writing += Math.max(0, Math.min(100, r.grammar));
                if (typeof r.vocab === 'number') xp.vocabulary += Math.max(0, Math.min(100, r.vocab));
                if (typeof r.write === 'number') xp.speaking += Math.max(0, Math.min(100, r.write));
            }
        } catch (_) {}

        // 1. Real XP from explicit skill events (e.g. live-voice turns / completed modal exercises)
        Object.keys(xp).forEach((k) => {
            if (typeof meta.skillXp[k] === 'number' && meta.skillXp[k] > 0) {
                xp[k] += meta.skillXp[k];
            }
        });

        // Also include real deltas from siraj-skill-progress ONLY if not the untouched legacy fake defaults
        try {
            const oldRaw = JSON.parse(localStorage.getItem(SKILLS_KEY) || 'null');
            if (oldRaw && typeof oldRaw === 'object') {
                const isUntouchedLegacy = oldRaw.speaking === 28 && oldRaw.listening === 22 && oldRaw.reading === 36 && oldRaw.writing === 18 && oldRaw.vocabulary === 42;
                if (!isUntouchedLegacy) {
                    // Add only real earned gains above 0 if meta.skillXp hasn't captured them
                    Object.keys(xp).forEach((k) => {
                        if (typeof oldRaw[k] === 'number' && !meta.skillXp[k]) {
                            xp[k] += Math.max(0, Math.min(100, oldRaw[k]));
                        }
                    });
                }
            }
        } catch (_) {}

        // 2. Real Planner & Zharfa Study Minutes (last 30 days)
        let studyMins7d = 0;
        let doneTasks7d = 0;
        for (let i = 0; i < 30; i++) {
            const k = dateKeyOffset(-i);
            const dd = (pl.days && pl.days[k]) || {};
            const tasks = Array.isArray(dd.tasks) ? dd.tasks : [];
            tasks.forEach((tk) => {
                if (!tk.done && !tk.studiedMinutes) return;
                const sk = tk.skillId && xp[tk.skillId] !== undefined ? tk.skillId : inferSkillFromTitle(tk.title);
                const mins = Number(tk.studiedMinutes) || 0;
                if (i < 7) {
                    if (tk.done) doneTasks7d += 1;
                    studyMins7d += mins;
                }
                if (tk.done) xp[sk] += 6 + Math.min(12, Math.round(mins * 0.4));
                else if (mins > 0) xp[sk] += Math.min(8, Math.round(mins * 0.3));
            });
            const voiceSec = Number(meta.voiceSecondsByDay[k]) || 0;
            if (voiceSec > 0) {
                const vMins = voiceSec / 60;
                if (i < 7) studyMins7d += Math.round(vMins);
                xp.speaking += Math.round(vMins * 2.5);
                xp.listening += Math.round(vMins * 1.5);
            }
        }

        // 3. Real Chat History (siraj-history)
        let totalUserMsgs = 0;
        Object.values(hist || {}).forEach((chat) => {
            if (!chat || !Array.isArray(chat.messages)) return;
            chat.messages.forEach((m) => {
                if (m && m.role === 'user') {
                    totalUserMsgs += 1;
                    const txt = String(m.content || '');
                    if (/اعراب|نحو|صرف|جمله|بنویس|ترجمه/.test(txt)) xp.writing += 2;
                    else if (/شعر|بیت|متن|بلاغ|تحلیل/.test(txt)) xp.reading += 2;
                    else if (/واژه|معنی|ریشه|کلمه/.test(txt)) xp.vocabulary += 2;
                    else if (/مکالمه|لهجه|عراقی|شامی/.test(txt)) xp.speaking += 2;
                    else xp.reading += 1.5;
                }
            });
        });

        // 4. Real Daily Library & Mastered Vocab & TTS
        const libLearned = Object.values(dailyLib || {}).filter((v) => v === 'learned' || v === 'learned-review').length;
        xp.vocabulary += (vocab.masteredCount || 0) * 6 + libLearned * 4;
        xp.reading += libLearned * 3;
        xp.listening += (meta.ttsPlays || 0) * 2;

        const scores = {};
        Object.keys(xp).forEach((k) => {
            scores[k] = Math.max(0, Math.min(100, Math.round(xp[k])));
        });

        return {
            scores,
            studyMins7d,
            doneTasks7d,
            totalUserMsgs,
            masteredCount: vocab.masteredCount || 0,
            voiceTurnsCount: loadLiveHistory().filter((x) => x.role === 'user' || x.role === 'bot').length
        };
    }

    function getSkillProgress() {
        return computeRealTelemetry().scores;
    }

    function bumpSkillProgress(skillKey, delta) {
        const key = skillKey === 'vocab' ? 'vocabulary' : skillKey;
        const meta = loadNamaMeta();
        meta.skillXp[key] = Math.max(0, (meta.skillXp[key] || 0) + (delta || 4));
        saveNamaMeta(meta);
        logActivityToday();
        // Keep legacy key synced cleanly for any readers
        try { localStorage.setItem(SKILLS_KEY, JSON.stringify(getSkillProgress())); } catch (_) {}
        scheduleNamaRefresh();
    }

    function getDayTasksMapped(offset) {
        const key = dateKeyOffset(offset);
        let pl = { days: {} };
        try { if (typeof loadPlannerNew === 'function') pl = loadPlannerNew(); } catch (_) {}
        const dd = (pl && pl.days && pl.days[key]) ? pl.days[key] : { tasks: [], hours: {} };
        const raw = Array.isArray(dd.tasks) ? dd.tasks : [];
        const hours = dd.hours && typeof dd.hours === 'object' ? dd.hours : {};
        return {
            key,
            hours,
            tasks: raw.map((t, idx) => ({
                id: t.id || `${key}_${idx}`,
                idx,
                dayKey: key,
                title: String(t.title || 'گام یادگیری'),
                skillId: t.skillId && SKILL_DEFS.some((s) => s.id === t.skillId) ? t.skillId : inferSkillFromTitle(t.title),
                mins: Number(t.mins || t.duration || t.estimatedMinutes || t.studiedMinutes) || 6,
                studiedMinutes: Number(t.studiedMinutes) || 0,
                done: !!t.done
            }))
        };
    }

    function getNextHourlyHint(hoursObj) {
        const nowH = new Date().getHours();
        const entries = Object.entries(hoursObj || {})
            .filter(([h, val]) => val && String(val).trim() && parseInt(h, 10) >= nowH)
            .sort((a, b) => parseInt(a[0], 10) - parseInt(b[0], 10));
        if (!entries.length) return '';
        return `ساعت ${toFaNum(entries[0][0])}:۰۰ — ${String(entries[0][1]).trim().slice(0, 32)}`;
    }

    function getYesterdayPerformance() {
        const y = getDayTasksMapped(-1);
        const done = y.tasks.filter((t) => t.done).length;
        const total = y.tasks.length;
        const ratio = total > 0 ? (done / total) : null;
        let summary = 'شروع تازه امروز بدون فشار اضافه';
        if (ratio !== null && ratio >= 0.75) summary = 'دیروز عالی پیش رفتی (' + toFaNum(done) + ' از ' + toFaNum(total) + ' گام کامل)';
        else if (ratio !== null && ratio > 0) summary = 'دیروز ' + toFaNum(done) + ' از ' + toFaNum(total) + ' گام را پیش بردی';
        else if (total > 0) summary = 'دیروز فرصت نشد — می‌توانی از ایستگاه‌های دیروز ادامه بدهی';
        return { total, done, ratio, summary };
    }

    function getStreakDaysSafe() {
        let pl = { days: {} };
        try { if (typeof loadPlannerNew === 'function') pl = loadPlannerNew(); } catch (_) {}
        const meta = loadNamaMeta();
        let streak = 0;
        let shieldUsed = false;
        for (let i = 0; i < 90; i++) {
            const key = dateKeyOffset(-i);
            const dd = (pl.days && pl.days[key]) || {};
            const hasDone = (dd.tasks || []).some((t) => t.done) || (meta.activityDates[key] > 0) || ((meta.voiceSecondsByDay[key] || 0) > 15);
            if (hasDone) {
                streak++;
            } else if (i === 0) {
                continue;
            } else if (meta.shield && !shieldUsed) {
                shieldUsed = true;
                continue;
            } else {
                break;
            }
        }
        return streak;
    }

    function getWeakestSkill() {
        const prog = getSkillProgress();
        let low = SKILL_DEFS[0];
        SKILL_DEFS.forEach((s) => {
            if ((prog[s.id] || 0) < (prog[low.id] || 0)) low = s;
        });
        return { ...low, pct: Math.round(prog[low.id] || 0) };
    }

    function computeDailyRecommendation() {
        const st = getAdaptiveState();
        const yest = getYesterdayPerformance();
        const { lvl, label } = getLevelLabelSafe();
        const weak = getWeakestSkill();
        let effCap = st.capacity || 'balanced';
        if (effCap === 'balanced' && yest.ratio !== null && yest.ratio === 0) effCap = 'light';

        let rec = {
            badge: 'پیشنهاد امروز · ' + label,
            title: 'تقویت «' + weak.name + '» در یک گام کوتاه',
            duration: effCap === 'light' ? '۵ دقیقه' : (effCap === 'intense' ? '۲۰ دقیقه' : '۱۰ دقیقه'),
            desc: 'هماهنگ با سطح شما و مدار مهارت‌ها (' + weak.name + ': ' + toFaNum(weak.pct) + '٪).',
            ctaLabel: 'شروع تمرین',
            actionType: weak.id === 'speaking' ? 'live' : 'chat',
            skillKey: weak.id,
            prompt: 'یک تمرین کوتاه و کاربردی برای تقویت مهارت «' + weak.name + '» در سطح ' + label + ' طراحی کن و قدم‌به‌گام با هم جلو برویم.'
        };
        if (st.focus === 'tavan') {
            rec = {
                badge: 'تمرکز انتخابی · توان',
                title: 'گفتگوی زنده با هم‌سخن',
                duration: effCap === 'light' ? '۵ دقیقه' : '۱۰ دقیقه',
                desc: 'تمرین مستقیم مکالمه با بازخورد فوری.',
                ctaLabel: 'ورود به توان',
                actionType: 'live',
                skillKey: 'speaking',
                prompt: ''
            };
        } else if (st.focus === 'vocab') {
            rec = {
                badge: 'تمرکز انتخابی · واژگان',
                title: 'مرور واژه‌های ریشه‌دار و کاربردی',
                duration: '۶ دقیقه',
                desc: 'تثبیت واژه‌ها همراه با ریشه و مثال روزمره.',
                ctaLabel: 'شروع تمرین واژگان',
                actionType: 'chat',
                skillKey: 'vocabulary',
                prompt: '۵ واژه پرکاربرد عربی متناسب با سطح ' + label + ' همراه با ریشه و مثال کوتاه بیاور.'
            };
        }
        return { rec, st, yest, lvl };
    }

    function buildDailyAdaptiveTasks() {
        const st = getAdaptiveState();
        const weak = getWeakestSkill();
        const s = getSafeSettings();
        const dFa = DIALECT_KEY_TO_FA[s.dialect] || 'عراقی';
        if (st.capacity === 'light') {
            return [
                { id: 'adp_' + Date.now() + '_1', title: 'مرور سریع واژه‌های کاربردی', skillId: 'vocabulary', mins: 4, priority: 'med', done: false, autoAdaptive: true },
                { id: 'adp_' + Date.now() + '_2', title: 'تمرین کوتاه ' + weak.name, skillId: weak.id, mins: 6, priority: 'high', done: false, autoAdaptive: true }
            ];
        }
        if (st.capacity === 'intense') {
            return [
                { id: 'adp_' + Date.now() + '_1', title: 'تمرین متمرکز ' + weak.name, skillId: weak.id, mins: 10, priority: 'high', done: false, autoAdaptive: true },
                { id: 'adp_' + Date.now() + '_2', title: 'خوانش و تحلیل متن معاصر', skillId: 'reading', mins: 10, priority: 'med', done: false, autoAdaptive: true },
                { id: 'adp_' + Date.now() + '_3', title: 'گفتگوی زنده (' + dFa + ')', skillId: 'speaking', mins: 10, priority: 'med', done: false, autoAdaptive: true }
            ];
        }
        return [
            { id: 'adp_' + Date.now() + '_1', title: 'تقویت ' + weak.name + ' با تمرین کوتاه', skillId: weak.id, mins: 6, priority: 'high', done: false, autoAdaptive: true },
            { id: 'adp_' + Date.now() + '_2', title: 'خوانش تیتر خبر روز', skillId: 'reading', mins: 6, priority: 'med', done: false, autoAdaptive: true },
            { id: 'adp_' + Date.now() + '_3', title: 'مکالمه‌ی کوتاه (' + dFa + ')', skillId: 'speaking', mins: 6, priority: 'med', done: false, autoAdaptive: true }
        ];
    }

    window.__SirajAdaptive = {
        getAdaptiveState,
        saveAdaptiveState,
        getSkillProgress,
        bumpSkillProgress,
        getYesterdayPerformance,
        getStreakDaysSafe,
        computeDailyRecommendation,
        buildDailyAdaptiveTasks,
        setTodayOptions: function (capacity, focus) {
            const st = getAdaptiveState();
            if (capacity) st.capacity = capacity;
            if (focus) st.focus = focus;
            saveAdaptiveState(st);
            scheduleNamaRefresh();
            if (typeof window.__refreshPlannerAdaptive === 'function') window.__refreshPlannerAdaptive();
        }
    };

    /* ── Real Gemini JSON Helper ── */
    async function callNamaAI(promptText) {
        const modelCfg = typeof getCurrentModelConfig === 'function' ? getCurrentModelConfig() : null;
        const url = (modelCfg && modelCfg.baseURL && modelCfg.baseURL.trim())
            ? modelCfg.baseURL.trim()
            : ((typeof APP_CONFIG !== 'undefined' && APP_CONFIG && APP_CONFIG.baseURL) || (WORKER_ROOT + '/openai/chat/completions'));
        const apiModel = (modelCfg && modelCfg.apiModel) ? modelCfg.apiModel : 'gemini-4-hydrogen';
        const messages = [
            { role: 'system', content: 'شما هسته‌ی آموزشی «هوشواره سراج» هستید. فقط خروجی JSON معتبر بدون هیچ متن یا مارک‌داون اضافی برگردانید.' },
            { role: 'user', content: promptText }
        ];
        const payload = typeof buildChatPayload === 'function'
            ? buildChatPayload(apiModel, messages, { stream: false, temperature: 0.55, reasoningEffort: 'low' })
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
        const cleaned = String(rawText).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
        const match = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
        return JSON.parse(match ? match[0] : cleaned);
    }

    /* ── Local UI Runtime State ── */
    const namaUi = {
        heroMode: null,
        hoveredSkillId: null,
        voiceTopicIdx: 0,
        customVoiceTopics: [],
        voiceTopicLoading: false,
        voiceLive: false,
        voiceConnecting: false,
        voiceAcrab: false,
        voiceSec: 0,
        voiceTimer: null,
        voiceReplyP: '',
        voiceReplyD: '',
        voiceUserText: '',
        vocabFlipped: false,
        vocabAcrab: false,
        vocabGenerating: false,
        plannerDraft: null,
        plannerAnalyzing: false,
        pSkillId: null,
        pDayKey: null,
        pTaskIdx: null,
        pTaskId: null,
        pTitle: '',
        pMins: 6,
        pAcrab: false,
        pChoice: null,
        pData: null,
        pLoading: false
    };

    // Hydrate last real live-voice turn so Card 3 remembers real conversation across reloads
    (function hydrateLastVoiceTurn() {
        const hist = loadLiveHistory();
        const lastBot = [...hist].reverse().find((x) => x.role === 'bot');
        const lastUser = [...hist].reverse().find((x) => x.role === 'user');
        if (lastBot) {
            namaUi.voiceReplyD = lastBot.text;
            namaUi.voiceReplyP = stripTashkeel(lastBot.text);
        }
        if (lastUser) {
            namaUi.voiceUserText = lastUser.text;
        }
    })();

    /* ── Real Audio & Live WebSocket Engine for Card 3 («هم‌سخن زنده») ── */
    const live = {
        ws: null,
        micStream: null,
        micCtx: null,
        micProc: null,
        micSource: null,
        micSilent: null,
        playCtx: null,
        gainNode: null,
        analyser: null,
        freqData: null,
        activeSources: new Set(),
        nextPlayTime: 0,
        setupComplete: false,
        userStopped: false,
        micRms: 0,
        outTextBuf: '',
        inTextBuf: ''
    };

    function pcm16B64ToBytes(b64) {
        const bin = atob(b64);
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        return arr;
    }
    function downsampleFloatToInt16(buf, inRate, outRate) {
        if (inRate === outRate) {
            const out = new Int16Array(buf.length);
            for (let i = 0; i < buf.length; i++) {
                const s = Math.max(-1, Math.min(1, buf[i]));
                out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
            }
            return out;
        }
        const ratio = inRate / outRate;
        const newLen = Math.round(buf.length / ratio);
        const out = new Int16Array(newLen);
        let offRes = 0, offBuf = 0;
        while (offRes < newLen) {
            const nextOff = Math.round((offRes + 1) * ratio);
            let accum = 0, count = 0;
            for (let i = offBuf; i < nextOff && i < buf.length; i++) { accum += buf[i]; count++; }
            const s = Math.max(-1, Math.min(1, count ? accum / count : 0));
            out[offRes++] = s < 0 ? s * 0x8000 : s * 0x7fff;
            offBuf = nextOff;
        }
        return out;
    }
    function int16ToB64(int16) {
        const bytes = new Uint8Array(int16.buffer);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
    }

    function ensureNamaPlayCtx() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!live.playCtx) {
            live.playCtx = new AC({ sampleRate: 24000 });
            live.gainNode = live.playCtx.createGain();
            live.gainNode.gain.value = 1.0;
            live.analyser = live.playCtx.createAnalyser();
            live.analyser.fftSize = 64;
            live.freqData = new Uint8Array(live.analyser.frequencyBinCount);
            live.gainNode.connect(live.analyser);
            live.analyser.connect(live.playCtx.destination);
            live.nextPlayTime = live.playCtx.currentTime;
        }
        if (live.playCtx.state === 'suspended') live.playCtx.resume().catch(() => {});
        return live.playCtx;
    }

    function playNamaPcmChunk(b64, mimeType) {
        const ctx = ensureNamaPlayCtx();
        if (!ctx || !b64) return;
        const rateM = String(mimeType || '').match(/rate=(\d+)/i);
        const rate = rateM ? parseInt(rateM[1], 10) : 24000;
        const bytes = pcm16B64ToBytes(b64);
        const samples = Math.floor(bytes.length / 2);
        if (!samples) return;
        const dv = new DataView(bytes.buffer);
        const buf = ctx.createBuffer(1, samples, rate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < samples; i++) ch[i] = dv.getInt16(i * 2, true) / 32768.0;
        const now = ctx.currentTime;
        if (!Number.isFinite(live.nextPlayTime) || live.nextPlayTime < now + 0.01) live.nextPlayTime = now + 0.03;
        const startAt = live.nextPlayTime;
        live.nextPlayTime = startAt + buf.duration;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(live.gainNode);
        live.activeSources.add(src);
        src.onended = () => { live.activeSources.delete(src); };
        try { src.start(startAt); } catch (_) { live.activeSources.delete(src); }
    }

    function getActiveVoiceTopics() {
        const tTasks = getDayTasksMapped(0).tasks.filter((t) => !t.done);
        const dynamicList = [];
        if (tTasks.length) {
            dynamicList.push({
                title: `تمرین گام امروز: ${tTasks[0].title}`,
                hint: 'مکالمه‌ی کوتاه هم‌راستا با برنامه‌ی امروزت'
            });
        }
        namaUi.customVoiceTopics.forEach((ct) => dynamicList.push(ct));
        BASE_VOICE_TOPICS.forEach((bt) => dynamicList.push(bt));
        return dynamicList;
    }

    function stopNamaVoice(silent) {
        live.userStopped = true;
        clearInterval(namaUi.voiceTimer);
        namaUi.voiceTimer = null;
        if (namaUi.voiceSec >= 3) {
            const meta = loadNamaMeta();
            const tk = dateKeyOffset(0);
            meta.voiceSecondsByDay[tk] = (meta.voiceSecondsByDay[tk] || 0) + namaUi.voiceSec;
            saveNamaMeta(meta);
            logActivityToday();
        }
        namaUi.voiceLive = false;
        namaUi.voiceConnecting = false;
        live.setupComplete = false;
        live.micRms = 0;
        live.activeSources.forEach((s) => { try { s.stop(); } catch (_) {} });
        live.activeSources.clear();
        if (live.micProc) { try { live.micProc.disconnect(); } catch (_) {} live.micProc.onaudioprocess = null; live.micProc = null; }
        if (live.micSilent) { try { live.micSilent.disconnect(); } catch (_) {} live.micSilent = null; }
        if (live.micSource) { try { live.micSource.disconnect(); } catch (_) {} live.micSource = null; }
        if (live.micCtx) { try { live.micCtx.close(); } catch (_) {} live.micCtx = null; }
        if (live.micStream) { try { live.micStream.getTracks().forEach((t) => t.stop()); } catch (_) {} live.micStream = null; }
        if (live.ws) {
            try { live.ws.onclose = null; live.ws.onerror = null; live.ws.onmessage = null; live.ws.close(1000, 'user_stop'); } catch (_) {}
            live.ws = null;
        }
        if (!silent) {
            renderVoiceCardOnly();
            renderOrbitCardOnly();
        }
    }

    async function startNamaVoice() {
        if (namaUi.voiceLive || namaUi.voiceConnecting) { stopNamaVoice(false); return; }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            if (typeof toast === 'function') toast('میکروفون در این مرورگر در دسترس نیست', 'error');
            return;
        }
        if (document.querySelector('.bottom-nav-btn[data-view="live"].live-running') && typeof window.toggleLiveConnection === 'function') {
            try { window.toggleLiveConnection(); } catch (_) {}
        }

        ensureNamaPlayCtx();
        live.userStopped = false;
        live.setupComplete = false;
        live.outTextBuf = '';
        live.inTextBuf = '';
        namaUi.voiceConnecting = true;
        namaUi.voiceSec = 0;
        renderVoiceCardOnly();

        const s = getSafeSettings();
        const dialectKey = s.dialect || 'iraqi';
        const dialectFa = DIALECT_KEY_TO_FA[dialectKey] || 'عراقی';
        const topics = getActiveVoiceTopics();
        const topic = topics[namaUi.voiceTopicIdx % topics.length];
        const { label: lvlFa } = getLevelLabelSafe();
        const voiceName = localStorage.getItem('siraj_live_voice') || s.liveVoice || 'Aoede';
        const liveModel = localStorage.getItem('siraj_live_model') || s.liveModel || 'gemini-3.8-live';

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
            });
            if (live.userStopped) { stream.getTracks().forEach((t) => t.stop()); return; }
            live.micStream = stream;

            const AC = window.AudioContext || window.webkitAudioContext;
            live.micCtx = new AC();
            if (live.micCtx.state === 'suspended') await live.micCtx.resume();
            live.micSource = live.micCtx.createMediaStreamSource(stream);
            const proc = live.micCtx.createScriptProcessor(2048, 1, 1);
            live.micProc = proc;
            const silentGain = live.micCtx.createGain();
            silentGain.gain.value = 0;
            live.micSilent = silentGain;
            live.micSource.connect(proc);
            proc.connect(silentGain);
            silentGain.connect(live.micCtx.destination);

            proc.onaudioprocess = (ev) => {
                const input = ev.inputBuffer.getChannelData(0);
                let sum = 0;
                for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
                const rms = Math.sqrt(sum / input.length);
                live.micRms = rms;
                if (!live.setupComplete || !live.ws || live.ws.readyState !== 1) return;
                if (live.activeSources.size > 0 && rms < 0.04) return;
                const pcm16 = downsampleFloatToInt16(input, live.micCtx.sampleRate, 16000);
                try {
                    live.ws.send(JSON.stringify({
                        realtimeInput: { audio: { mimeType: 'audio/pcm;rate=16000', data: int16ToB64(pcm16) } }
                    }));
                } catch (_) {}
            };

            const ws = new WebSocket(LIVE_WS_URL + '?model=' + encodeURIComponent(liveModel));
            live.ws = ws;

            ws.onopen = () => {
                const sys = 'تو هم‌سخن عربی «سراج» هستی. مکالمه‌ی کوتاه و صمیمی با کاربر (سطح: ' + lvlFa + ') به لهجه‌ی «' + dialectFa + '» درباره موضوع «' + topic.title + '». جملاتت کوتاه، واضح و طبیعی باشند و در صورت نیاز اصلاح ملایم بده.';
                ws.send(JSON.stringify({
                    setup: {
                        model: 'models/' + liveModel,
                        generationConfig: {
                            responseModalities: ['AUDIO'],
                            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } }
                        },
                        realtimeInputConfig: { automaticActivityDetection: { disabled: false, prefixPaddingMs: 100, silenceDurationMs: 700 } },
                        systemInstruction: { parts: [{ text: sys }] },
                        inputAudioTranscription: {},
                        outputAudioTranscription: {}
                    }
                }));
            };

            ws.onmessage = async (ev) => {
                let raw = '';
                if (typeof ev.data === 'string') raw = ev.data;
                else if (ev.data instanceof Blob) raw = await ev.data.text();
                let msg;
                try { msg = JSON.parse(raw); } catch (_) { return; }

                if (msg.setupComplete !== undefined) {
                    live.setupComplete = true;
                    namaUi.voiceConnecting = false;
                    namaUi.voiceLive = true;
                    namaUi.voiceSec = 0;
                    namaUi.voiceReplyD = '';
                    namaUi.voiceReplyP = '';
                    namaUi.voiceUserText = '';
                    clearInterval(namaUi.voiceTimer);
                    namaUi.voiceTimer = setInterval(() => {
                        namaUi.voiceSec += 1;
                        const tm = document.getElementById('namaVoiceTimer');
                        if (tm) {
                            const mm = String(Math.floor(namaUi.voiceSec / 60)).padStart(2, '0');
                            const ss = String(namaUi.voiceSec % 60).padStart(2, '0');
                            tm.textContent = mm + ':' + ss;
                        }
                    }, 1000);
                    renderVoiceCardOnly();
                    try {
                        ws.send(JSON.stringify({
                            realtimeInput: {
                                text: 'مکالمه درباره «' + topic.title + '» را با یک جمله‌ی کوتاه و گرم به عربی (' + dialectFa + ') شروع کن.'
                            }
                        }));
                    } catch (_) {}
                    return;
                }

                if (msg.error) {
                    if (typeof toast === 'function') toast(msg.error.message || 'خطا در هم‌سخن زنده', 'error');
                    stopNamaVoice(false);
                    return;
                }

                const sc = msg.serverContent;
                if (!sc) return;
                if (sc.interrupted) {
                    live.activeSources.forEach((src) => { try { src.stop(); } catch (_) {} });
                    live.activeSources.clear();
                    live.outTextBuf = '';
                }
                if (sc.inputTranscription && sc.inputTranscription.text) {
                    live.inTextBuf += sc.inputTranscription.text;
                    namaUi.voiceUserText = live.inTextBuf.trim().slice(-140);
                    const faEl = document.getElementById('namaVoiceUserEcho');
                    if (faEl) faEl.textContent = 'تو: ' + namaUi.voiceUserText;
                }
                if (sc.outputTranscription && sc.outputTranscription.text) {
                    live.outTextBuf += sc.outputTranscription.text;
                    namaUi.voiceReplyD = live.outTextBuf.trim();
                    namaUi.voiceReplyP = stripTashkeel(namaUi.voiceReplyD);
                    const arEl = document.getElementById('namaVoiceReplyAr');
                    const boxEl = document.getElementById('namaVoiceReplyBox');
                    if (boxEl) boxEl.style.display = 'flex';
                    if (arEl) arEl.textContent = namaUi.voiceAcrab ? namaUi.voiceReplyD : namaUi.voiceReplyP;
                }
                if (sc.modelTurn && Array.isArray(sc.modelTurn.parts)) {
                    for (const p of sc.modelTurn.parts) {
                        if (p.inlineData && p.inlineData.data) {
                            playNamaPcmChunk(p.inlineData.data, p.inlineData.mimeType || 'audio/pcm;rate=24000');
                        }
                    }
                }
                if (sc.turnComplete) {
                    if (live.inTextBuf.trim()) appendLiveHistory('user', live.inTextBuf.trim(), dialectFa);
                    if (live.outTextBuf.trim()) appendLiveHistory('bot', live.outTextBuf.trim(), dialectFa);
                    live.inTextBuf = '';
                    live.outTextBuf = '';
                    bumpSkillProgress('speaking', 4);
                }
            };

            ws.onerror = () => {
                if (!live.userStopped) {
                    if (typeof toast === 'function') toast('اتصال هم‌سخن برقرار نشد', 'error');
                    stopNamaVoice(false);
                }
            };
            ws.onclose = () => {
                if (!live.userStopped) stopNamaVoice(false);
            };
        } catch (err) {
            stopNamaVoice(false);
            if (typeof toast === 'function') toast('دسترسی میکروفون یا اتصال ممکن نشد', 'error');
        }
    }

    function sendNamaVoiceHint(text) {
        const clean = String(text || '').trim();
        if (!clean || !live.ws || live.ws.readyState !== 1 || !live.setupComplete) return;
        const s = getSafeSettings();
        const dialectFa = DIALECT_KEY_TO_FA[s.dialect] || 'عراقی';
        live.ws.send(JSON.stringify({
            clientContent: { turns: [{ role: 'user', parts: [{ text: clean }] }], turnComplete: true }
        }));
        namaUi.voiceUserText = clean;
        appendLiveHistory('user', clean, dialectFa);
        const faEl = document.getElementById('namaVoiceUserEcho');
        if (faEl) faEl.textContent = 'تو: ' + clean;
    }

    async function generateCustomVoiceTopic() {
        if (namaUi.voiceTopicLoading) return;
        namaUi.voiceTopicLoading = true;
        renderVoiceCardOnly();
        const { label: lvlFa } = getLevelLabelSafe();
        const s = getSafeSettings();
        const dialectFa = DIALECT_KEY_TO_FA[s.dialect] || 'عراقی';
        const weak = getWeakestSkill();
        try {
            const res = await callNamaAI(
                `یک سناریوی کوتاه و جذاب مکالمه‌ی روزمره‌ی عربی برای سطح «${lvlFa}» و لهجه‌ی «${dialectFa}» (با در نظر گرفتن مهارت ${weak.name}) پیشنهاد بده.\n` +
                `فقط JSON بده: {"title":"عنوان کوتاه فارسی","hint":"راهنمای ۱ خطی شروع"}`
            );
            if (res && res.title) {
                namaUi.customVoiceTopics.unshift({ title: String(res.title), hint: String(res.hint || 'گفتگوی آزاد کوتاه') });
                namaUi.voiceTopicIdx = getDayTasksMapped(0).tasks.some((t) => !t.done) ? 1 : 0;
            }
        } catch (_) {
            namaUi.voiceTopicIdx = (namaUi.voiceTopicIdx + 1) % getActiveVoiceTopics().length;
        } finally {
            namaUi.voiceTopicLoading = false;
            renderVoiceCardOnly();
        }
    }

    /* ── Canvas Waveform Loop ── */
    let waveRaf = null;
    function ensureWaveLoop() {
        if (waveRaf) return;
        const tick = (t) => {
            waveRaf = requestAnimationFrame(tick);
            const canvas = document.getElementById('namaVoiceCanvas');
            const wrap = document.getElementById('namaVoiceCanvasWrap');
            if (!canvas || !wrap) return;
            const r = wrap.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const targetW = Math.round(r.width * dpr);
            const targetH = Math.round(r.height * dpr);
            if (canvas.width !== targetW || canvas.height !== targetH) {
                canvas.width = targetW;
                canvas.height = targetH;
            }
            const ctx = canvas.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const vw = r.width, vh = r.height, mid = vh / 2;
            ctx.clearRect(0, 0, vw, vh);

            let liveAmp = 0;
            if (namaUi.voiceLive) {
                if (live.analyser && live.freqData && live.activeSources.size > 0) {
                    live.analyser.getByteFrequencyData(live.freqData);
                    let sum = 0;
                    for (let i = 0; i < live.freqData.length; i++) sum += live.freqData[i] / 255;
                    liveAmp = Math.min(1, (sum / live.freqData.length) * 2.4);
                } else {
                    liveAmp = Math.min(1, live.micRms * 10);
                }
            }

            const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#38BDF8';
            const cyan = '#22D3EE';
            const ampBoost = namaUi.voiceLive ? (9 + liveAmp * 16) : 5.5;
            const waves = namaUi.voiceLive
                ? [
                    { amp: ampBoost, f: 0.026, s: 0.006, a: 0.92, w: 2.2, c: accent, p: 0 },
                    { amp: ampBoost * 0.68, f: 0.02, s: -0.0045, a: 0.55, w: 1.6, c: cyan, p: 1.5 },
                    { amp: ampBoost * 0.42, f: 0.034, s: 0.0035, a: 0.32, w: 1.2, c: accent, p: 2.9 }
                ]
                : [
                    { amp: 5.5, f: 0.019, s: 0.0018, a: 0.52, w: 1.6, c: accent, p: 0 },
                    { amp: 3.2, f: 0.014, s: -0.0012, a: 0.26, w: 1.1, c: cyan, p: 1.7 }
                ];

            waves.forEach((wv) => {
                ctx.beginPath();
                for (let x = 0; x <= vw; x += 3) {
                    const env = Math.sin((x / vw) * Math.PI);
                    const y = mid + Math.sin(x * wv.f + t * wv.s + wv.p) * Math.cos(x * 0.008 - t * wv.s * 0.5) * wv.amp * env;
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.strokeStyle = wv.c;
                ctx.globalAlpha = wv.a;
                ctx.lineWidth = wv.w;
                ctx.stroke();
            });
            ctx.globalAlpha = 1;
        };
        waveRaf = requestAnimationFrame(tick);
    }

    /* ── Real TTS Pronunciation (tracks real listening stat) ── */
    async function speakArabicText(text, btnEl) {
        const clean = String(text || '').trim();
        if (!clean) return;
        if (btnEl) btnEl.classList.add('playing');
        const doneAnim = () => { if (btnEl) btnEl.classList.remove('playing'); };
        const meta = loadNamaMeta();
        meta.ttsPlays = (meta.ttsPlays || 0) + 1;
        saveNamaMeta(meta);
        logActivityToday();
        const s = getSafeSettings();
        const voiceName = localStorage.getItem('siraj_live_voice') || s.liveVoice || 'Aoede';
        try {
            const res = await fetch(WORKER_ROOT + '/tools/tts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: clean, voiceName })
            });
            const d = await res.json();
            if (res.ok && d && d.audioBase64) {
                let url = '';
                if (typeof window._pcm16ToWavBlobUrl === 'function') {
                    url = window._pcm16ToWavBlobUrl(d.audioBase64, 24000);
                } else {
                    const bytes = pcm16B64ToBytes(d.audioBase64);
                    const hdr = new ArrayBuffer(44);
                    const dv = new DataView(hdr);
                    const ws = (o, str) => { for (let i = 0; i < str.length; i++) dv.setUint8(o + i, str.charCodeAt(i)); };
                    ws(0, 'RIFF'); dv.setUint32(4, 36 + bytes.length, true); ws(8, 'WAVE'); ws(12, 'fmt ');
                    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
                    dv.setUint32(24, 24000, true); dv.setUint32(28, 48000, true); dv.setUint16(32, 2, true);
                    dv.setUint16(34, 16, true); ws(36, 'data'); dv.setUint32(40, bytes.length, true);
                    url = URL.createObjectURL(new Blob([hdr, bytes], { type: 'audio/wav' }));
                }
                const audio = new Audio(url);
                audio.onended = () => { doneAnim(); try { URL.revokeObjectURL(url); } catch (_) {} scheduleNamaRefresh(); };
                audio.onerror = doneAnim;
                await audio.play();
                return;
            }
        } catch (_) {}
        try {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const ut = new SpeechSynthesisUtterance(clean);
                ut.lang = 'ar-SA';
                ut.rate = 0.9;
                ut.onend = () => { doneAnim(); scheduleNamaRefresh(); };
                ut.onerror = doneAnim;
                window.speechSynthesis.speak(ut);
                return;
            }
        } catch (_) {}
        doneAnim();
        if (typeof toast === 'function') toast('پخش صوت در دسترس نیست', 'info');
    }

    /* ── Modals Builder ── */
    function ensureModals() {
        if (document.getElementById('namaPlannerModal')) return;

        const makeModal = (id, maxWidth) => {
            const bd = el('div', { id, className: 'nama-modal-backdrop', role: 'dialog', 'aria-modal': 'true' });
            const card = el('div', { className: 'nama-modal-card', style: maxWidth ? { width: `min(${maxWidth}, 100%)` } : {} });
            bd.appendChild(card);
            bd.addEventListener('click', (e) => { if (e.target === bd) closeNamaModal(id); });
            document.body.appendChild(bd);
            return card;
        };

        const pCard = makeModal('namaPlannerModal', '540px');
        pCard.innerHTML =
            '<div class="nama-modal-head">' +
                '<div><h3 style="margin:0;font-size:15.5px;font-weight:700;">✦ برنامه‌ریزی با سراج · هدایت‌گر</h3>' +
                '<p style="margin:2px 0 0;font-size:11.5px;color:var(--nama-text-3);">زمان یا خواسته‌ات را بنویس تا مسیر امروزت روی «برنامه» چیده شود</p></div>' +
                '<button class="nama-icon-btn" data-nama-close="namaPlannerModal" type="button" aria-label="بستن"></button>' +
            '</div>' +
            '<div class="nama-modal-body">' +
                '<form id="namaPlannerForm" style="display:flex;gap:7px;">' +
                    '<input class="nama-input-field" id="namaPlannerInput" type="text" autocomplete="off" placeholder="مثلاً: ۱۵ دقیقه وقت دارم، بیشتر نوشتن و مکالمه عراقی..." />' +
                    '<button class="nama-pill active" id="namaPlannerAnalyzeBtn" type="submit" style="height:38px;padding:0 13px;">تحلیل با سراج</button>' +
                '</form>' +
                '<div style="display:flex;flex-direction:column;gap:7px;">' +
                    '<div style="display:flex;justify-content:space-between;font-size:12.5px;">' +
                        '<span style="color:var(--nama-text-3);">بودجه‌ی زمانی امروز</span>' +
                        '<strong class="nama-num" id="namaPlannerRangeVal" style="color:var(--nama-accent);">۲۰ دقیقه</strong>' +
                    '</div>' +
                    '<input class="nama-range-slider" id="namaPlannerRange" type="range" min="10" max="45" step="5" value="20" />' +
                '</div>' +
                '<div class="nama-chip-wrap" id="namaPlannerPresets">' +
                    '<button class="nama-pill nama-num" data-preset="light" type="button">سبک · ۱۰ دق</button>' +
                    '<button class="nama-pill nama-num" data-preset="weak" type="button">تقویت نقطه‌ضعف · ۱۵ دق</button>' +
                    '<button class="nama-pill nama-num" data-preset="speak" type="button">مکالمه‌محور · ۲۰ دق</button>' +
                    '<button class="nama-pill nama-num" data-preset="deep" type="button">عمیق · ۳۰ دق</button>' +
                '</div>' +
                '<div id="namaPlannerPreview" style="padding:14px;border-radius:16px;background:var(--nama-glass-inset);border:1px solid var(--border);display:flex;flex-direction:column;gap:8px;"></div>' +
            '</div>' +
            '<div class="nama-modal-foot">' +
                '<button class="nama-btn-glass sm" data-nama-close="namaPlannerModal" type="button">انصراف</button>' +
                '<button class="nama-btn-primary sm" id="namaApplyPlanBtn" type="button">اعمال روی مسیر امروز</button>' +
            '</div>';

        const prCard = makeModal('namaPracticeModal', '560px');
        prCard.innerHTML =
            '<div class="nama-modal-head">' +
                '<div><h3 id="namaPracticeTitle" style="margin:0;font-size:15.5px;font-weight:700;"></h3>' +
                '<p class="nama-num" id="namaPracticeSub" style="margin:2px 0 0;font-size:11.5px;color:var(--nama-text-3);"></p></div>' +
                '<div style="display:inline-flex;align-items:center;gap:6px;">' +
                    '<button class="nama-pill" id="namaPracticeAcrabBtn" type="button" aria-pressed="false">اعراب</button>' +
                    '<button class="nama-icon-btn" data-nama-close="namaPracticeModal" type="button" aria-label="بستن"></button>' +
                '</div>' +
            '</div>' +
            '<div class="nama-modal-body" id="namaPracticeBody"></div>' +
            '<div class="nama-modal-foot" style="justify-content:space-between;flex-wrap:wrap;">' +
                '<div style="display:inline-flex;gap:6px;flex-wrap:wrap;">' +
                    '<button class="nama-btn-glass sm" id="namaPracticeZharfaBtn" type="button">اتاق مطالعه ژرفا</button>' +
                    '<button class="nama-btn-glass sm" id="namaPracticeChatBtn" type="button">ادامه در گفتگو</button>' +
                '</div>' +
                '<button class="nama-btn-primary sm" id="namaCompleteStepBtn" type="button">ثبت تکمیل گام ✓</button>' +
            '</div>';

        const stCard = makeModal('namaStatsModal', '560px');
        stCard.innerHTML =
            '<div class="nama-modal-head">' +
                '<h3 style="margin:0;font-size:15.5px;font-weight:700;">جزئیات مدار آمار و پیوستگی</h3>' +
                '<button class="nama-icon-btn" data-nama-close="namaStatsModal" type="button" aria-label="بستن"></button>' +
            '</div>' +
            '<div class="nama-modal-body" id="namaStatsBody"></div>' +
            '<div class="nama-modal-foot">' +
                '<button class="nama-btn-glass sm" id="namaStatsGoPlannerBtn" type="button">مشاهده کارنامه در برنامه ←</button>' +
            '</div>';

        document.querySelectorAll('[data-nama-close]').forEach((btn) => {
            btn.appendChild(iconSvg(ICONS.close, 'nama-ic nama-ic-sm'));
            btn.addEventListener('click', () => closeNamaModal(btn.getAttribute('data-nama-close')));
        });

        const pRange = document.getElementById('namaPlannerRange');
        const pInput = document.getElementById('namaPlannerInput');
        pRange.addEventListener('input', (e) => {
            namaUi.plannerDraft = buildLocalPlan(Number(e.target.value), pInput.value);
            renderPlannerPreview();
        });
        pInput.addEventListener('input', (e) => {
            namaUi.plannerDraft = buildLocalPlan(Number(pRange.value), e.target.value);
            renderPlannerPreview();
        });
        document.getElementById('namaPlannerPresets').addEventListener('click', (e) => {
            const b = e.target.closest('[data-preset]');
            if (!b) return;
            document.querySelectorAll('#namaPlannerPresets .nama-pill').forEach((p) => p.classList.toggle('active', p === b));
            pInput.value = '';
            namaUi.plannerDraft = buildLocalPlan(Number(pRange.value), '', b.dataset.preset);
            renderPlannerPreview();
        });
        document.getElementById('namaPlannerForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const txt = pInput.value.trim();
            const budget = Number(pRange.value) || 20;
            if (!txt) {
                namaUi.plannerDraft = buildLocalPlan(budget, '');
                renderPlannerPreview();
                return;
            }
            await analyzePlanWithAI(budget, txt);
        });
        document.getElementById('namaApplyPlanBtn').addEventListener('click', applyPlannerDraft);

        document.getElementById('namaPracticeAcrabBtn').addEventListener('click', () => {
            namaUi.pAcrab = !namaUi.pAcrab;
            renderPracticeModalBody();
        });
        document.getElementById('namaPracticeZharfaBtn').addEventListener('click', () => {
            closeNamaModal('namaPracticeModal');
            if (typeof window.__openStudy === 'function') {
                window.__studyTask = namaUi.pTitle || 'مطالعه متمرکز';
                window.__studyTaskSourceId = namaUi.pTaskId || null;
                window.__studyTaskSourceDay = namaUi.pDayKey || null;
                window.__openStudy(window.__studyTask);
            } else if (typeof switchView === 'function') {
                switchView('planner');
            }
        });
        document.getElementById('namaPracticeChatBtn').addEventListener('click', () => {
            closeNamaModal('namaPracticeModal');
            const sk = SKILL_DEFS.find((s) => s.id === namaUi.pSkillId) || SKILL_DEFS[0];
            askSirajInWorkspace(`می‌خوام روی «${namaUi.pTitle || sk.name}» (${sk.name}) تمرین بیشتری بکنم؛ با من گام‌به‌گام کار کن.`);
        });
        document.getElementById('namaCompleteStepBtn').addEventListener('click', completePracticeStep);

        document.getElementById('namaStatsGoPlannerBtn').addEventListener('click', () => {
            closeNamaModal('namaStatsModal');
            if (typeof switchView === 'function') switchView('planner');
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                ['namaPlannerModal', 'namaPracticeModal', 'namaStatsModal'].forEach(closeNamaModal);
            }
        });
    }

    function openNamaModal(id) {
        ensureModals();
        const elM = document.getElementById(id);
        if (elM) elM.classList.add('open');
    }
    function closeNamaModal(id) {
        const elM = document.getElementById(id);
        if (elM) elM.classList.remove('open');
    }

    /* ── Planner Logic (Real `siraj-planner` + Real Gemini Analysis) ── */
    function buildLocalPlan(budget, rawText = '', preset = null) {
        const clean = toEnNum(rawText).trim();
        let total = budget;
        const m = clean.match(/\b(10|15|20|25|30|35|40|45)\b/);
        if (m) total = Number(m[1]);

        const s = getSafeSettings();
        let dialectKey = s.dialect || 'iraqi';
        if (/عراقی/.test(clean)) dialectKey = 'iraqi';
        else if (/شامی/.test(clean)) dialectKey = 'levantine';
        else if (/فصیح/.test(clean)) dialectKey = 'fusha';
        const dialectFa = DIALECT_KEY_TO_FA[dialectKey] || 'عراقی';
        const weak = getWeakestSkill();

        let steps = [];
        if (preset === 'light') {
            total = 10;
            steps = [
                { title: 'مرور واژگان کاربردی', skillId: 'vocabulary', mins: 4 },
                { title: `مکالمه‌ی کوتاه (${dialectFa})`, skillId: 'speaking', mins: 6 }
            ];
        } else if (preset === 'weak') {
            total = 15;
            steps = [
                { title: `تمرین هدفمند ${weak.name}`, skillId: weak.id, mins: 10 },
                { title: 'مرور سریع نکات کلیدی', skillId: 'vocabulary', mins: 5 }
            ];
        } else if (preset === 'speak') {
            total = 20;
            steps = [
                { title: `مکالمه‌ی زنده (${dialectFa})`, skillId: 'speaking', mins: 12 },
                { title: 'شنیدار گفتگوی روزمره', skillId: 'listening', mins: 8 }
            ];
        } else if (preset === 'deep') {
            total = 30;
            steps = [
                { title: 'خوانش تحلیلی متن عربی', skillId: 'reading', mins: 10 },
                { title: 'بازنویسی پیام‌های کاری', skillId: 'writing', mins: 10 },
                { title: `گفتگوی آزاد (${dialectFa})`, skillId: 'speaking', mins: 10 }
            ];
        } else {
            const picked = [];
            if (/نوشتن|نگارش|جمله|اعراب|نحو/.test(clean)) picked.push({ skillId: 'writing', title: 'ساخت و بازنویسی جمله' });
            if (/مکالمه|گفتار|صحبت|حرف/.test(clean)) picked.push({ skillId: 'speaking', title: `مکالمه‌ی کوتاه (${dialectFa})` });
            if (/خواندن|خبر|متن|شعر/.test(clean)) picked.push({ skillId: 'reading', title: 'خوانش متن معاصر عربی' });
            if (/شنیدن|صوت|گوش/.test(clean)) picked.push({ skillId: 'listening', title: 'شنیدار گفتگوی روزمره' });
            if (/واژه|واژگان|لغت/.test(clean)) picked.push({ skillId: 'vocabulary', title: 'مرور سریع واژگان' });

            if (picked.length > 0) {
                const share = Math.max(4, Math.floor(total / picked.length));
                steps = picked.map((p, i) => ({
                    title: p.title,
                    skillId: p.skillId,
                    mins: i === picked.length - 1 ? Math.max(4, total - share * (picked.length - 1)) : share
                }));
            } else {
                const w = Math.round(total * 0.4);
                const r = Math.round(total * 0.3);
                steps = [
                    { title: `تقویت ${weak.name}`, skillId: weak.id, mins: w },
                    { title: 'خوانش متن معاصر عربی', skillId: 'reading', mins: r },
                    { title: `مکالمه‌ی کوتاه (${dialectFa})`, skillId: 'speaking', mins: Math.max(4, total - w - r) }
                ];
            }
        }
        return { total, dialectKey, dialectFa, steps };
    }

    async function analyzePlanWithAI(budget, userReq) {
        const btn = document.getElementById('namaPlannerAnalyzeBtn');
        namaUi.plannerAnalyzing = true;
        if (btn) { btn.disabled = true; btn.textContent = 'در حال تحلیل...'; }
        const weak = getWeakestSkill();
        const { label: lvl } = getLevelLabelSafe();
        const s = getSafeSettings();
        const dFa = DIALECT_KEY_TO_FA[s.dialect] || 'عراقی';
        try {
            const res = await callNamaAI(
                `درخواست کاربر برای برنامه‌ریزی یادگیری عربی امروز: "${userReq}".\n` +
                `سطح: ${lvl} | ضعیف‌ترین مهارت فعلی: ${weak.name} (${weak.pct}٪) | بودجه زمانی پیشنهادی: ${budget} دقیقه | لهجه: ${dFa}.\n` +
                `یک JSON با ساختار زیر برگردان (۲ تا ۳ گام واقعی و کوتاه فارسی با skillId از بین speaking, listening, reading, writing, vocabulary):\n` +
                `{"dialect":"fusha|iraqi|levantine","steps":[{"title":"...","skillId":"...","mins":6}]}`
            );
            if (res && Array.isArray(res.steps) && res.steps.length) {
                const validSteps = res.steps.slice(0, 4).map((st) => ({
                    title: String(st.title || 'تمرین عربی').slice(0, 60),
                    skillId: SKILL_DEFS.some((d) => d.id === st.skillId) ? st.skillId : inferSkillFromTitle(st.title),
                    mins: Math.max(3, Math.min(30, Number(st.mins) || 6))
                }));
                const dKey = ['fusha', 'iraqi', 'levantine'].includes(res.dialect) ? res.dialect : (namaUi.plannerDraft ? namaUi.plannerDraft.dialectKey : 'iraqi');
                const sum = validSteps.reduce((a, b) => a + b.mins, 0);
                namaUi.plannerDraft = {
                    total: sum,
                    dialectKey: dKey,
                    dialectFa: DIALECT_KEY_TO_FA[dKey] || 'عراقی',
                    steps: validSteps
                };
                renderPlannerPreview();
                if (typeof toast === 'function') toast('مسیر توسط سراج چیده شد ✓', 'success');
            }
        } catch (_) {
            namaUi.plannerDraft = buildLocalPlan(budget, userReq);
            renderPlannerPreview();
            if (typeof toast === 'function') toast('چیدمان هوشمند بر اساس اولویت‌ها آماده شد', 'info');
        } finally {
            namaUi.plannerAnalyzing = false;
            if (btn) { btn.disabled = false; btn.textContent = 'تحلیل با سراج'; }
        }
    }

    function renderPlannerPreview() {
        const d = namaUi.plannerDraft;
        if (!d) return;
        const rEl = document.getElementById('namaPlannerRange');
        const rvEl = document.getElementById('namaPlannerRangeVal');
        const box = document.getElementById('namaPlannerPreview');
        if (rEl) rEl.value = String(Math.min(45, Math.max(10, d.total)));
        if (rvEl) rvEl.textContent = `${toFaNum(d.total)} دقیقه`;
        if (!box) return;
        clearEl(box);
        box.appendChild(el('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: 'var(--nama-text-3)' } }, [
            el('span', { text: 'پیش‌نمایش ایستگاه‌های جدید' }),
            el('span', { className: 'nama-pill', style: { height: '22px', fontSize: '10px' }, text: `لهجه: ${d.dialectFa}` })
        ]));
        d.steps.forEach((s) => {
            box.appendChild(el('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', paddingTop: '6px', borderTop: '1px solid var(--border)' } }, [
                el('span', { style: { fontWeight: '600' }, text: s.title }),
                el('span', { className: 'nama-num', style: { color: 'var(--nama-accent)', fontWeight: '700' }, text: `${toFaNum(s.mins)} دقیقه` })
            ]));
        });
    }

    function openPlannerModal() {
        openNamaModal('namaPlannerModal');
        namaUi.plannerDraft = buildLocalPlan(20, '');
        const inp = document.getElementById('namaPlannerInput');
        if (inp) inp.value = '';
        document.querySelectorAll('#namaPlannerPresets .nama-pill').forEach((p) => p.classList.remove('active'));
        renderPlannerPreview();
    }

    function applyPlannerDraft() {
        if (!namaUi.plannerDraft || typeof loadPlannerNew !== 'function' || typeof savePlanner !== 'function') return;
        const pl = loadPlannerNew();
        const tk = dateKeyOffset(0);
        const dd = getDayData(pl, tk);
        const manual = (dd.tasks || []).filter((x) => !x.autoAdaptive || x.done);
        const nowId = Date.now();
        const newTasks = namaUi.plannerDraft.steps.map((s, i) => ({
            id: `nama_${nowId}_${i}`,
            title: s.title,
            skillId: s.skillId,
            mins: s.mins,
            time: '',
            priority: i === 0 ? 'high' : 'med',
            done: false,
            autoAdaptive: true
        }));
        dd.tasks = newTasks.concat(manual);
        savePlanner(pl);

        const s = getSafeSettings();
        if (s && namaUi.plannerDraft.dialectKey) {
            s.dialect = namaUi.plannerDraft.dialectKey;
            if (typeof saveSettings === 'function') saveSettings();
            if (typeof applySettingsToUI === 'function') applySettingsToUI();
        }
        namaUi.heroMode = 'today';
        closeNamaModal('namaPlannerModal');
        window.renderNegahBento(true);
        if (typeof window.__refreshPlannerAdaptive === 'function') window.__refreshPlannerAdaptive();
        if (typeof renderPlanner === 'function') try { renderPlanner(); } catch (_) {}
        if (typeof toast === 'function') toast('برنامه‌ی جدید روی «برنامه» امروز ثبت شد ✓', 'success');
    }

    /* ── Practice Modal (Real AI Exercise + Zharfa Launch + Planner Completion) ── */
    async function openPractice(skillId, dayKey, taskIdx, title, mins, taskId) {
        openNamaModal('namaPracticeModal');
        namaUi.pSkillId = SKILL_DEFS.some((s) => s.id === skillId) ? skillId : 'writing';
        namaUi.pDayKey = dayKey || null;
        namaUi.pTaskIdx = typeof taskIdx === 'number' ? taskIdx : null;
        namaUi.pTaskId = taskId || null;
        namaUi.pTitle = title || 'تمرین سریع';
        namaUi.pMins = mins || 6;
        namaUi.pAcrab = !!(getAdaptiveState().tashkeel);
        namaUi.pChoice = null;
        namaUi.pLoading = true;
        namaUi.pData = PRACTICE_FALLBACK[namaUi.pSkillId] || PRACTICE_FALLBACK.writing;

        const sk = SKILL_DEFS.find((s) => s.id === namaUi.pSkillId) || SKILL_DEFS[0];
        document.getElementById('namaPracticeTitle').textContent = namaUi.pTitle;
        document.getElementById('namaPracticeSub').textContent = `${sk.name} · ${toFaNum(namaUi.pMins)} دقیقه`;
        renderPracticeModalBody();

        const { label: lvl } = getLevelLabelSafe();
        const s = getSafeSettings();
        const dFa = DIALECT_KEY_TO_FA[s.dialect] || 'فصیح';
        try {
            const res = await callNamaAI(
                `یک تمرین کوتاه ۲ گزینه‌ای برای یادگیری عربی بساز.\n` +
                `مهارت: ${sk.name} | عنوان گام: "${namaUi.pTitle}" | سطح: ${lvl} | لهجه: ${dFa}.\n` +
                `فقط JSON با این کلیدها بده:\n` +
                `{"q":"پرسش فارسی کوتاه","arP":"عبارت یا جمله‌ی عربی بدون اعراب","arD":"همان عبارت با اعراب کامل","opts":["گزینه ۱","گزینه ۲"],"ok":0,"why":"توضیح ۱ جمله‌ای فارسی"}`
            );
            if (res && res.q && res.arP && Array.isArray(res.opts) && res.opts.length >= 2) {
                namaUi.pData = {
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
            namaUi.pLoading = false;
            renderPracticeModalBody();
        }
    }

    function renderPracticeModalBody() {
        const body = document.getElementById('namaPracticeBody');
        if (!body) return;
        const acrabBtn = document.getElementById('namaPracticeAcrabBtn');
        if (acrabBtn) {
            acrabBtn.classList.toggle('active', namaUi.pAcrab);
            acrabBtn.setAttribute('aria-pressed', String(namaUi.pAcrab));
        }
        clearEl(body);
        if (namaUi.pLoading) {
            body.appendChild(el('div', { style: { padding: '26px 12px', textAlign: 'center', color: 'var(--nama-text-3)', fontSize: '12.5px' }, text: 'سراج در حال ساخت تمرین واقعی متناسب با سطح توست...' }));
            return;
        }
        const data = namaUi.pData || PRACTICE_FALLBACK.writing;
        const arText = namaUi.pAcrab ? data.arD : data.arP;

        body.append(
            el('p', { style: { margin: 0, fontSize: '13px', color: 'var(--nama-text-2)', lineHeight: '1.75' }, text: data.q }),
            el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '14px 16px', borderRadius: '14px', background: 'var(--nama-glass-inset)', border: '1px solid var(--border)' } }, [
                el('div', { className: 'nama-ar', lang: 'ar', dir: 'rtl', style: { flex: '1', fontSize: '18.5px', fontWeight: '600', textAlign: 'center' }, text: arText }),
                el('button', {
                    type: 'button', className: 'nama-icon-btn nama-sound-wave-btn', 'aria-label': 'شنیدن تلفظ',
                    style: { border: '1px solid var(--border)', background: 'var(--nama-glass-subtle)' },
                    onClick: (e) => speakArabicText(data.arD || data.arP, e.currentTarget)
                }, iconSvg(ICONS.volume, 'nama-ic nama-ic-xs'))
            ]),
            ...data.opts.map((opt, i) => {
                let cls = 'nama-opt-choice';
                if (namaUi.pChoice !== null) cls += i === data.ok ? ' ok' : (i === namaUi.pChoice ? ' bad' : '');
                return el('button', {
                    type: 'button', className: cls, text: opt,
                    onClick: () => { namaUi.pChoice = i; renderPracticeModalBody(); }
                });
            })
        );
        if (namaUi.pChoice !== null && data.why) {
            body.appendChild(el('div', {
                style: { fontSize: '12px', color: 'var(--nama-text-2)', padding: '10px 12px', borderRadius: '12px', background: 'var(--nama-glass-subtle)', border: '1px solid var(--border)' },
                text: data.why
            }));
        }
    }

    function completePracticeStep() {
        if (namaUi.pDayKey && namaUi.pTaskIdx !== null && typeof loadPlannerNew === 'function' && typeof savePlanner === 'function') {
            const pl = loadPlannerNew();
            const dd = getDayData(pl, namaUi.pDayKey);
            if (dd && dd.tasks && dd.tasks[namaUi.pTaskIdx]) {
                dd.tasks[namaUi.pTaskIdx].done = true;
                dd.tasks[namaUi.pTaskIdx].studiedMinutes = (dd.tasks[namaUi.pTaskIdx].studiedMinutes || 0) + (namaUi.pMins || 6);
                savePlanner(pl);
            }
        }
        const sk = SKILL_DEFS.find((s) => s.id === namaUi.pSkillId) || SKILL_DEFS[0];
        namaUi.hoveredSkillId = sk.id;
        closeNamaModal('namaPracticeModal');
        bumpSkillProgress(sk.id, 6);
        if (typeof window.__refreshPlannerAdaptive === 'function') window.__refreshPlannerAdaptive();
        if (typeof toast === 'function') toast(`گام تکمیل شد · ${sk.name} ارتقا یافت ✓`, 'success');
    }

    /* ── Stats Modal (100% Real Telemetry + Real 7-Day Study Minutes) ── */
    function renderStatsModal() {
        const body = document.getElementById('namaStatsBody');
        if (!body) return;
        clearEl(body);
        const tel = computeRealTelemetry();
        const meta = loadNamaMeta();
        let pl = { days: {} };
        try { if (typeof loadPlannerNew === 'function') pl = loadPlannerNew(); } catch (_) {}

        const kpiGrid = el('div', { className: 'nama-kpi-grid' }, [
            el('div', { className: 'nama-kpi-box' }, [
                el('span', { className: 'nama-kpi-val nama-num', text: `${toFaNum(tel.studyMins7d)} دقیقه` }),
                el('span', { className: 'nama-kpi-lbl', text: 'مطالعه و هم‌سخن (۷ روز اخیر)' })
            ]),
            el('div', { className: 'nama-kpi-box' }, [
                el('span', { className: 'nama-kpi-val nama-num', text: `${toFaNum(tel.doneTasks7d)} گام` }),
                el('span', { className: 'nama-kpi-lbl', text: 'کارهای انجام‌شده‌ی هفته' })
            ]),
            el('div', { className: 'nama-kpi-box' }, [
                el('span', { className: 'nama-kpi-val nama-num', text: `${toFaNum(tel.totalUserMsgs)} پرسش` }),
                el('span', { className: 'nama-kpi-lbl', text: 'پیام‌های واقعی با سراج' })
            ]),
            el('div', { className: 'nama-kpi-box' }, [
                el('span', { className: 'nama-kpi-val nama-num', text: `${toFaNum(tel.masteredCount)} واژه` }),
                el('span', { className: 'nama-kpi-lbl', text: 'واژگان تثبیت‌شده' })
            ])
        ]);

        const list = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
        SKILL_DEFS.forEach((sk) => {
            const pct = Math.round(tel.scores[sk.id] || 0);
            list.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12.5px' } }, [
                el('span', { style: { width: '54px', fontWeight: '600' }, text: sk.name }),
                el('div', { className: 'nama-linear-track', style: { flex: '1', height: '6px' } }, el('div', { className: 'nama-linear-fill', style: { width: `${pct}%` } })),
                el('strong', { className: 'nama-num', style: { width: '36px', textAlign: 'left', color: 'var(--nama-accent)' }, text: `${toFaNum(pct)}٪` })
            ]));
        });

        const dayShorts = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
        const last7 = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            d.setDate(d.getDate() - i);
            const k = dateKeyOffset(-i);
            const dd = (pl.days && pl.days[k]) || {};
            const tasks = Array.isArray(dd.tasks) ? dd.tasks : [];
            const done = tasks.filter((t) => t.done).length;
            const dayMins = tasks.reduce((a, t) => a + (t.studiedMinutes || 0), 0) + Math.round((meta.voiceSecondsByDay[k] || 0) / 60);
            const act = meta.activityDates[k] || 0;
            let pct = 6;
            if (dayMins > 0) pct = Math.max(22, Math.min(100, dayMins * 3));
            else if (tasks.length > 0 && done > 0) pct = Math.max(20, Math.round((done / tasks.length) * 100));
            else if (act > 0) pct = Math.min(80, 20 + act * 15);
            last7.push({ lbl: dayShorts[(d.getDay() + 1) % 7], pct, isToday: i === 0, mins: dayMins });
        }

        const cadence = el('div', { className: 'nama-cadence-grid' }, last7.map((d) =>
            el('div', { title: d.mins ? `${toFaNum(d.mins)} دقیقه` : 'بدون زمان ثبت‌شده' }, [
                el('div', { className: 'nama-cadence-bar-wrap' }, el('div', { className: `nama-cadence-bar${d.isToday ? ' today' : ''}`, style: { height: `${d.pct}%` } })),
                el('span', { style: { fontSize: '10.5px', color: d.isToday ? 'var(--nama-text-1)' : 'var(--nama-text-3)', fontWeight: d.isToday ? '700' : '500' }, text: d.lbl })
            ])
        ));

        body.append(
            kpiGrid,
            list,
            el('div', { style: { fontSize: '12px', fontWeight: '700', color: 'var(--nama-text-3)' }, text: 'فعالیت واقعی ۷ روز اخیر' }),
            cadence,
            el('div', { className: 'nama-switch-row', style: { padding: '12px 14px', borderRadius: '14px', background: 'var(--nama-glass-inset)', border: '1px solid var(--border)' } }, [
                el('div', {}, [
                    el('div', { style: { fontWeight: '700', fontSize: '13px', color: 'var(--nama-text-1)' }, text: 'سپر استراحت' }),
                    el('div', { style: { fontSize: '11.5px', color: 'var(--nama-text-3)' }, text: 'در روزهای شلوغ یک روز وقفه را بدون شکستن پیوستگی پوشش می‌دهد.' })
                ]),
                el('button', {
                    type: 'button',
                    className: `nama-switch${meta.shield ? ' on' : ''}`,
                    role: 'switch',
                    'aria-checked': String(!!meta.shield),
                    onClick: () => {
                        const m = loadNamaMeta();
                        m.shield = !m.shield;
                        saveNamaMeta(m);
                        renderStatsModal();
                        scheduleNamaRefresh();
                    }
                })
            ])
        );
    }

    /* ── Ask Siraj Helper ── */
    function askSirajInWorkspace(promptText) {
        window.__negahManualChatLock = true;
        if (typeof setAiStage === 'function') setAiStage(getAiStage() === 'fullscreen' ? 'fullscreen' : 'docked');
        const qEl = document.getElementById('q');
        if (qEl && promptText) {
            qEl.value = promptText;
            if (typeof handleInput === 'function') handleInput();
            if (typeof send === 'function') send({ text: promptText });
        }
    }

    /* ── Generate Fresh Vocab Deck via Gemini (Uses Real Chat History Context!) ── */
    async function generateVocabWithAI() {
        if (namaUi.vocabGenerating) return;
        namaUi.vocabGenerating = true;
        renderVocabCardOnly();
        const { label: lvl } = getLevelLabelSafe();
        const s = getSafeSettings();
        const dFa = DIALECT_KEY_TO_FA[s.dialect] || 'فصیح';

        // Pull real recent chat snippets to personalize flashcards!
        let chatCtx = '';
        try {
            const hist = typeof loadHistory === 'function' ? loadHistory() : {};
            const chats = Object.values(hist).filter((c) => c.messages && c.messages.length > 0).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
            if (chats.length) {
                const sample = chats[0].messages.slice(-4).map((m) => String(m.content || '').slice(0, 120)).join(' | ');
                chatCtx = `\nموضوع آخرین گفتگوی واقعی کاربر با سراج: "${sample}" (در صورت مرتبط بودن از واژه‌های همان گفتگو الهام بگیر).`;
            }
        } catch (_) {}

        try {
            const arr = await callNamaAI(
                `۴ واژه یا اصطلاح کوتاه، مدرن و بسیار کاربردی عربی متناسب با سطح «${lvl}» و لهجه «${dFa}» تولید کن.${chatCtx}\n` +
                `فقط یک آرایه JSON با ساختار دقیق زیر برگردان:\n` +
                `[{"plain":"بدون اعراب","diac":"با اعراب","tag":"موضوع · لهجه","mean":"معنای فارسی","root":"ر · ی · ش · ه","exP":"مثال کوتاه بدون اعراب","exD":"مثال کوتاه با اعراب","exFa":"ترجمه فارسی مثال"}]`
            );
            if (Array.isArray(arr) && arr.length > 0) {
                const v = loadVocabState();
                v.deck = arr.slice(0, 6).map((x) => ({
                    plain: String(x.plain || '').trim(),
                    diac: String(x.diac || x.plain || '').trim(),
                    tag: String(x.tag || dFa).trim(),
                    mean: String(x.mean || '').trim(),
                    root: String(x.root || '—').trim(),
                    exP: String(x.exP || '').trim(),
                    exD: String(x.exD || x.exP || '').trim(),
                    exFa: String(x.exFa || '').trim()
                })).filter((x) => x.plain && x.mean);
                if (v.deck.length > 0) {
                    saveVocabState(v);
                    namaUi.vocabFlipped = false;
                    if (typeof toast === 'function') toast('۴ واژه‌ی تازه با سراج آماده شد ✓', 'success');
                }
            }
        } catch (_) {
            if (typeof toast === 'function') toast('تولید آنلاین واژه ناموفق بود؛ از دور مرور استفاده کن', 'info');
        } finally {
            namaUi.vocabGenerating = false;
            renderVocabCardOnly();
        }
    }

    /* ── Render Individual Cards & Full Bento Grid ── */
    function resolveHeroMode() {
        if (namaUi.heroMode) return namaUi.heroMode;
        const y = getDayTasksMapped(-1);
        const t = getDayTasksMapped(0);
        if (y.tasks.some((s) => !s.done)) namaUi.heroMode = 'unfinished';
        else if (t.tasks.length > 0) namaUi.heroMode = 'today';
        else namaUi.heroMode = 'fresh';
        return namaUi.heroMode;
    }

    function calcPlanMetrics(steps) {
        const total = steps.length;
        const done = steps.filter((s) => s.done).length;
        const totalMins = steps.reduce((a, b) => a + (b.mins || 6), 0);
        const remMins = steps.reduce((a, b) => a + (b.done ? 0 : (b.mins || 6)), 0);
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;
        const next = steps.find((s) => !s.done) || null;
        return { total, done, totalMins, remMins, pct, next };
    }

    function toggleTaskDoneDirect(dayKey, idx) {
        if (typeof loadPlannerNew !== 'function' || typeof savePlanner !== 'function') return;
        const pl = loadPlannerNew();
        const dd = getDayData(pl, dayKey);
        if (!dd || !dd.tasks || !dd.tasks[idx]) return;
        const tk = dd.tasks[idx];
        tk.done = !tk.done;
        if (tk.done && !tk.studiedMinutes) tk.studiedMinutes = tk.mins || 6;
        if (!tk.done) delete tk.studiedMinutes;
        savePlanner(pl);
        if (tk.done) {
            const sk = tk.skillId || inferSkillFromTitle(tk.title);
            bumpSkillProgress(sk, 5);
        } else {
            scheduleNamaRefresh();
        }
        if (typeof window.__refreshPlannerAdaptive === 'function') window.__refreshPlannerAdaptive();
    }

    function renderHeroCard(card, swapAnim) {
        const mode = resolveHeroMode();
        const meta = loadNamaMeta();
        const yData = getDayTasksMapped(-1);
        const tData = getDayTasksMapped(0);
        const starterTpl = STARTER_TEMPLATES.find((x) => x.id === meta.selectedStarterId) || STARTER_TEMPLATES[1];
        const steps = mode === 'unfinished'
            ? yData.tasks
            : (mode === 'today' ? tData.tasks : starterTpl.steps.map((s, i) => ({ ...s, id: `fr_${i}`, done: false })));
        const m = calcPlanMetrics(steps);
        const weak = getWeakestSkill();
        const nextHour = getNextHourlyHint(tData.hours);

        card.className = `nama-card nama-hero-card nama-span-8${mode === 'unfinished' && m.total > 0 && m.pct < 100 ? ' mode-unfinished' : ''}`;
        clearEl(card);
        card.appendChild(el('div', { className: 'nama-hero-dots', 'aria-hidden': 'true' }));

        const badge = el('span', { className: 'nama-status-badge' });
        const dot = el('span', { className: 'nama-pulse-dot' });
        const bTxt = el('span');
        badge.append(dot, bTxt);

        const seg = el('div', { className: 'nama-segmented', role: 'tablist', 'aria-label': 'حالت مسیر' }, [
            ['unfinished', 'ناتمام'],
            ['today', 'امروز'],
            ['fresh', 'تازه']
        ].map(([k, lbl]) => el('button', {
            type: 'button',
            className: `nama-seg-btn${mode === k ? ' active' : ''}`,
            role: 'tab',
            'aria-selected': String(mode === k),
            text: lbl,
            onClick: () => {
                if (namaUi.heroMode === k) return;
                namaUi.heroMode = k;
                renderHeroCard(card, true);
                renderOrbitCardOnly();
            }
        })));

        const headRow = el('div', { className: 'nama-card-header' }, [badge, seg]);
        const hTitle = el('h2', { className: 'nama-hero-title' });
        const hSub = el('p', { className: 'nama-hero-sub nama-num' });
        const starterGrid = el('div', { className: 'nama-starter-grid', style: { display: 'none' } });
        const quickAddForm = el('form', {
            style: { display: 'none', gap: '6px', marginTop: '10px' },
            onSubmit: (e) => {
                e.preventDefault();
                const inp = quickAddForm.querySelector('input');
                const val = inp ? inp.value.trim() : '';
                if (!val || typeof loadPlannerNew !== 'function' || typeof savePlanner !== 'function') return;
                const pl = loadPlannerNew();
                const dd = getDayData(pl, dateKeyOffset(0));
                dd.tasks.unshift({
                    id: 'qa_' + Date.now(),
                    title: val,
                    skillId: inferSkillFromTitle(val),
                    mins: 10,
                    time: '',
                    priority: 'high',
                    done: false
                });
                savePlanner(pl);
                inp.value = '';
                namaUi.heroMode = 'today';
                scheduleNamaRefresh();
                if (typeof toast === 'function') toast('به برنامه‌ی امروز اضافه شد ✓', 'success');
            }
        }, [
            el('input', { type: 'text', className: 'nama-input-field', placeholder: 'یا سریع یک گام دلخواه برای امروز بنویس...', style: { height: '36px' } }),
            el('button', { type: 'submit', className: 'nama-pill active', text: 'افزودن', style: { height: '36px', padding: '0 12px' } })
        ]);

        const primaryBtn = el('button', { type: 'button', className: 'nama-btn-primary' });
        const plannerBtn = el('button', {
            type: 'button', className: 'nama-btn-glass',
            onClick: openPlannerModal
        }, [
            el('span', { style: { color: 'var(--nama-accent)' }, 'aria-hidden': 'true', text: '✦' }),
            el('span', { text: 'برنامه‌ریزی با سراج' })
        ]);

        let tpFillCls = 'nama-linear-fill';
        let tpFillW = `${m.pct}%`;
        let tpPctTxt = `${toFaNum(m.pct)}٪`;
        let tpRemTxt = m.remMins > 0 ? `${toFaNum(m.remMins)} دقیقه باقی‌مانده` : 'تکمیل شد';

        if (mode === 'unfinished') {
            if (m.total === 0) {
                badge.className = 'nama-status-badge';
                dot.className = 'nama-pulse-dot';
                bTxt.textContent = 'دیروز بدون برنامه';
                hTitle.textContent = 'دیروز ایستگاهی ثبت نشده بود';
                hSub.textContent = nextHour ? `برنامه ساعتی امروز: ${nextHour}` : 'می‌تونی همین الان مسیر امروزت رو از روی الگوها یا با کمک سراج بچینی.';
                primaryBtn.textContent = 'رفتن به مسیر امروز ←';
                primaryBtn.onclick = () => { namaUi.heroMode = tData.tasks.length ? 'today' : 'fresh'; renderHeroCard(card, true); };
                tpPctTxt = '۰٪';
                tpRemTxt = 'برنامه‌ای ثبت نشده';
                tpFillW = '0%';
            } else if (m.next) {
                badge.className = 'nama-status-badge gold';
                dot.className = 'nama-pulse-dot gold';
                bTxt.textContent = 'ناتمام از دیروز';
                const remCount = m.total - m.done;
                hTitle.textContent = remCount === 1 ? 'فقط یک ایستگاه از دیروز مونده' : `${toFaNum(remCount)} ایستگاه از دیروز مونده`;
                hSub.textContent = `${toFaNum(m.done)} از ${toFaNum(m.total)} گام دیروز رو رد کردی؛ «${m.next.title}» فقط ${toFaNum(m.next.mins)} دقیقه زمان می‌بره.`;
                primaryBtn.textContent = 'ادامه از همین‌جا ←';
                primaryBtn.onclick = () => openPractice(m.next.skillId, m.next.dayKey, m.next.idx, m.next.title, m.next.mins, m.next.id);
                tpFillCls = 'nama-linear-fill gold';
            } else {
                badge.className = 'nama-status-badge emerald';
                dot.className = 'nama-pulse-dot emerald';
                bTxt.textContent = 'مسیر دیروز کامل شد';
                hTitle.textContent = 'دیروز با موفقیت بسته شد';
                hSub.textContent = 'همه‌ی گام‌های دیروز تکمیل شدند؛ حالا می‌تونی با خیال راحت بری سراغ برنامه‌ی امروز.';
                primaryBtn.textContent = 'رفتن به مسیر امروز ←';
                primaryBtn.onclick = () => { namaUi.heroMode = tData.tasks.length ? 'today' : 'fresh'; renderHeroCard(card, true); };
                tpFillCls = 'nama-linear-fill emerald';
            }
        } else if (mode === 'today') {
            if (m.total === 0) {
                badge.className = 'nama-status-badge';
                dot.className = 'nama-pulse-dot';
                bTxt.textContent = 'امروز خالیه';
                hTitle.textContent = 'امروز هنوز مسیری نچیدی';
                hSub.textContent = nextHour
                    ? `برنامه ساعتی امروز: ${nextHour} · ضعیف‌ترین مهارت: ${weak.name} (${toFaNum(weak.pct)}٪).`
                    : `تمرکز پیشنهادی هماهنگ با مدار آمار: ${weak.name} (${toFaNum(weak.pct)}٪).`;
                primaryBtn.textContent = 'انتخاب از الگوهای آماده ←';
                primaryBtn.onclick = () => { namaUi.heroMode = 'fresh'; renderHeroCard(card, true); };
                tpPctTxt = '۰٪';
                tpRemTxt = 'بدون گام فعال';
                tpFillW = '0%';
            } else if (m.next) {
                badge.className = 'nama-status-badge';
                dot.className = 'nama-pulse-dot';
                bTxt.textContent = 'برنامه‌ی امروز';
                hTitle.textContent = `نقشه‌ی ${toFaNum(m.totalMins)} دقیقه‌ای امروز آماده‌ست`;
                hSub.textContent = `${toFaNum(m.total - m.done)} گام باقی‌مانده · ${nextHour ? nextHour : `پیشنهاد مدار: ${weak.name} (${toFaNum(weak.pct)}٪)`}.`;
                primaryBtn.textContent = 'شروع گام بعدی ←';
                primaryBtn.onclick = () => openPractice(m.next.skillId, m.next.dayKey, m.next.idx, m.next.title, m.next.mins, m.next.id);
            } else {
                badge.className = 'nama-status-badge emerald';
                dot.className = 'nama-pulse-dot emerald';
                bTxt.textContent = 'برنامه‌ی امروز کامل شد';
                hTitle.textContent = 'تمام گام‌های امروز ثبت شدند';
                hSub.textContent = `${toFaNum(m.totalMins)} دقیقه تمرین ثبت شد؛ می‌تونی در توان مرور آزاد انجام بدی.`;
                primaryBtn.textContent = 'مرور آزاد در توان ✓';
                primaryBtn.onclick = () => { if (typeof switchView === 'function') switchView('live'); };
                tpFillCls = 'nama-linear-fill emerald';
            }
        } else {
            badge.className = 'nama-status-badge';
            dot.className = 'nama-pulse-dot';
            bTxt.textContent = 'شروع تازه';
            hTitle.textContent = 'مسیر یادگیریت رو در ۱۰ ثانیه بچین';
            hSub.textContent = 'الگوی آماده رو انتخاب کن یا یک گام بنویس تا مستقیم روی «برنامه» امروز ثبت بشه.';
            starterGrid.style.display = 'grid';
            quickAddForm.style.display = 'flex';
            STARTER_TEMPLATES.forEach((tpl) => {
                const parts = tpl.label.split(' · ');
                starterGrid.appendChild(el('button', {
                    type: 'button',
                    className: `nama-starter-chip${tpl.id === starterTpl.id ? ' active' : ''}`,
                    onClick: () => {
                        const nm = loadNamaMeta();
                        nm.selectedStarterId = tpl.id;
                        saveNamaMeta(nm);
                        renderHeroCard(card, true);
                    }
                }, [
                    el('span', { style: { fontSize: '12px', fontWeight: '700', color: 'var(--nama-text-1)' }, text: parts[0] }),
                    el('span', { className: 'nama-num', style: { fontSize: '10.5px', color: 'var(--nama-accent)' }, text: parts[1] })
                ]));
            });
            primaryBtn.textContent = 'فعال‌سازی این مسیر ←';
            primaryBtn.onclick = () => {
                if (typeof loadPlannerNew !== 'function' || typeof savePlanner !== 'function') return;
                const pl = loadPlannerNew();
                const tk = dateKeyOffset(0);
                const dd = getDayData(pl, tk);
                const manual = (dd.tasks || []).filter((x) => !x.autoAdaptive || x.done);
                const nowId = Date.now();
                const gen = starterTpl.steps.map((s, i) => ({
                    id: `tpl_${nowId}_${i}`,
                    title: s.title,
                    skillId: s.skillId,
                    mins: s.mins,
                    time: '',
                    priority: i === 0 ? 'high' : 'med',
                    done: false,
                    autoAdaptive: true
                }));
                dd.tasks = gen.concat(manual);
                savePlanner(pl);
                namaUi.heroMode = 'today';
                scheduleNamaRefresh();
                if (typeof window.__refreshPlannerAdaptive === 'function') window.__refreshPlannerAdaptive();
                if (typeof toast === 'function') toast(`مسیر «${starterTpl.label}» روی «برنامه» امروز فعال شد ✓`, 'success');
            };
            tpPctTxt = `${toFaNum(m.totalMins)} دق`;
            tpRemTxt = `پیش‌نمایش · ${toFaNum(m.total)} ایستگاه`;
            tpFillW = '28%';
        }

        const rightZone = el('div', { className: 'nama-hero-right' }, [
            headRow,
            el('div', {}, [hTitle, hSub, starterGrid, quickAddForm]),
            el('div', { className: 'nama-hero-actions' }, [primaryBtn, plannerBtn])
        ]);

        const tlList = el('div', { className: 'nama-v-timeline' });
        if (steps.length === 0) {
            tlList.appendChild(el('div', { className: 'nama-tl-empty', text: mode === 'unfinished' ? 'ایستگاه ناتمامی از دیروز وجود ندارد.' : 'برای امروز گامی ثبت نشده؛ از الگوها یا دکمه‌ی برنامه‌ریزی استفاده کن.' }));
        } else {
            steps.slice(0, 4).forEach((step) => {
                const sk = SKILL_DEFS.find((s) => s.id === step.skillId) || SKILL_DEFS[0];
                const isCur = mode !== 'fresh' && m.next && m.next.id === step.id;
                const cls = `nama-tl-item${step.done ? ' done' : ''}${isCur ? ' current' : ''}${isCur && mode === 'unfinished' ? ' gold-mode' : ''}`;
                const nodeChild = step.done
                    ? iconSvg(ICONS.check, 'nama-ic nama-ic-xs')
                    : (isCur ? el('span', { className: `nama-pulse-dot${mode === 'unfinished' ? ' gold' : ''}`, style: { width: '6px', height: '6px' } }) : null);

                const nodeBtn = el('button', {
                    type: 'button',
                    className: 'nama-tl-node-btn',
                    title: mode === 'fresh' ? '' : (step.done ? 'بازگرداندن به ناتمام' : 'تکمیل سریع گام'),
                    onClick: (e) => {
                        e.stopPropagation();
                        if (mode === 'fresh') return;
                        toggleTaskDoneDirect(step.dayKey, step.idx);
                    }
                }, nodeChild);

                const row = el('div', {
                    role: 'button',
                    tabindex: '0',
                    className: cls,
                    onClick: () => {
                        if (mode === 'fresh') return;
                        openPractice(step.skillId, step.dayKey, step.idx, step.title, step.mins, step.id);
                    },
                    onKeydown: (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            if (mode !== 'fresh') openPractice(step.skillId, step.dayKey, step.idx, step.title, step.mins, step.id);
                        }
                    }
                }, [
                    nodeBtn,
                    iconSvg(ICONS[sk.id] || ICONS.reading, 'nama-ic nama-ic-xs'),
                    el('span', { className: 'nama-tl-text' }, [
                        el('div', { className: 'nama-tl-title', text: step.title }),
                        el('div', { className: 'nama-tl-meta', text: step.studiedMinutes ? `${sk.name} · ${toFaNum(step.studiedMinutes)} دق مطالعه` : sk.name })
                    ]),
                    el('span', { className: 'nama-tl-min nama-num', text: `${toFaNum(step.mins)} دق` })
                ]);
                tlList.appendChild(row);
            });
        }

        const tlPanel = el('div', { className: `nama-timeline-panel${swapAnim ? ' swapping' : ''}` }, [
            el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
                el('div', { className: 'nama-tp-head' }, [
                    el('span', { className: 'nama-tp-pct nama-num', text: tpPctTxt }),
                    el('span', { className: 'nama-tp-rem nama-num', text: tpRemTxt })
                ]),
                el('div', { className: 'nama-linear-track' }, el('div', { className: tpFillCls, style: { width: tpFillW } }))
            ]),
            tlList
        ]);

        if (swapAnim) setTimeout(() => tlPanel.classList.remove('swapping'), 120);

        const heroGrid = el('div', { className: 'nama-hero-grid' }, [rightZone, tlPanel]);
        card.appendChild(heroGrid);

        if (!card.dataset.spotBound) {
            card.dataset.spotBound = '1';
            card.addEventListener('pointermove', (e) => {
                const r = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - r.left}px`);
                card.style.setProperty('--my', `${e.clientY - r.top}px`);
            }, { passive: true });
        }
    }

    function renderOrbitCard(card) {
        card.className = 'nama-card nama-span-4';
        clearEl(card);
        const streak = getStreakDaysSafe();
        const skills = getSkillProgress();
        const weak = getWeakestSkill();
        if (!namaUi.hoveredSkillId) namaUi.hoveredSkillId = weak.id;

        const header = el('div', { className: 'nama-card-header' }, [
            el('h2', { className: 'nama-card-title', text: 'مدارِ آمار' }),
            el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, [
                el('span', { className: 'nama-streak-badge nama-num' }, [
                    iconSvg(ICONS.flame, 'nama-ic nama-ic-xs'),
                    el('span', { text: `${toFaNum(streak)} روز` })
                ]),
                el('button', {
                    type: 'button', className: 'nama-btn-ghost', text: 'جزئیات',
                    onClick: () => { openNamaModal('namaStatsModal'); renderStatsModal(); }
                })
            ])
        ]);

        const svg = svgEl('svg', { class: 'nama-orbit-svg', viewBox: '0 0 340 320', role: 'img', 'aria-label': 'نمودار رادار پنج مهارت' });
        const cx = 170, cy = 160, outerR = 96, innerR = 48, labelR = 128;

        svg.appendChild(svgEl('circle', { cx, cy, r: outerR, fill: 'none', stroke: 'var(--border)', 'stroke-width': '1', 'stroke-dasharray': '3 5' }));
        svg.appendChild(svgEl('circle', { cx, cy, r: (outerR + innerR) / 2, fill: 'none', stroke: 'var(--border)', 'stroke-width': '0.85', opacity: '0.55' }));

        for (let deg = 0; deg < 360; deg += 15) {
            const rad = (deg * Math.PI) / 180;
            const maj = deg % 45 === 0;
            svg.appendChild(svgEl('line', {
                x1: (cx + (outerR + 4) * Math.cos(rad)).toFixed(1),
                y1: (cy + (outerR + 4) * Math.sin(rad)).toFixed(1),
                x2: (cx + (outerR + (maj ? 10 : 7)) * Math.cos(rad)).toFixed(1),
                y2: (cy + (outerR + (maj ? 10 : 7)) * Math.sin(rad)).toFixed(1),
                stroke: 'var(--border-strong)', 'stroke-width': maj ? '1.2' : '0.8', opacity: maj ? '0.6' : '0.3'
            }));
        }

        const pts = [];
        const nodes = [];
        SKILL_DEFS.forEach((sk, i) => {
            const pct = Math.round(skills[sk.id] || 0);
            const rad = (-90 + i * 72) * (Math.PI / 180);
            const cos = Math.cos(rad), sin = Math.sin(rad);
            const rr = innerR + (pct / 100) * (outerR - innerR);
            const rx = cx + rr * cos, ry = cy + rr * sin;
            const ox = cx + outerR * cos, oy = cy + outerR * sin;
            const lx = cx + labelR * cos, ly = cy + labelR * sin + (sin > 0.5 ? 6 : (sin < -0.5 ? -4 : 0));
            pts.push(`${rx.toFixed(1)},${ry.toFixed(1)}`);
            nodes.push({ sk, pct, rx, ry, lx, ly, isLow: sk.id === weak.id });
            svg.appendChild(svgEl('line', {
                x1: cx, y1: cy, x2: ox.toFixed(1), y2: oy.toFixed(1),
                stroke: sk.id === namaUi.hoveredSkillId ? 'var(--nama-accent)' : 'var(--border)',
                'stroke-width': sk.id === namaUi.hoveredSkillId ? '1.3' : '0.85',
                opacity: sk.id === namaUi.hoveredSkillId ? '0.8' : '0.5'
            }));
        });

        svg.appendChild(svgEl('polygon', { class: 'nama-radar-shape', points: pts.join(' ') }));

        const readout = el('div', { className: 'nama-orbit-readout nama-num' });
        const curDef = SKILL_DEFS.find((s) => s.id === namaUi.hoveredSkillId) || weak;
        readout.textContent = `${curDef.name} · ${toFaNum(Math.round(skills[curDef.id] || 0))}٪ — کلیک برای تمرین`;

        nodes.forEach(({ sk, pct, rx, ry, lx, ly, isLow }) => {
            const g = svgEl('g', {
                class: `nama-svg-node-group${sk.id === namaUi.hoveredSkillId ? ' active' : ''}`,
                tabindex: '0', role: 'button', 'aria-label': `${sk.name} ${toFaNum(pct)} درصد`
            });
            if (isLow) g.appendChild(svgEl('circle', { cx: rx.toFixed(1), cy: ry.toFixed(1), r: '10', fill: 'var(--nama-gold)', opacity: '0.28' }));
            g.appendChild(svgEl('circle', {
                class: 'nama-svg-node-dot',
                cx: rx.toFixed(1), cy: ry.toFixed(1),
                r: sk.id === namaUi.hoveredSkillId ? '6.2' : '4.6',
                fill: isLow ? 'var(--nama-gold)' : 'var(--nama-accent)',
                stroke: 'var(--primary)', 'stroke-width': '2'
            }));
            const nameTxt = svgEl('text', { x: lx.toFixed(1), y: (ly - 4).toFixed(1), 'text-anchor': 'middle', class: 'nama-svg-node-label' });
            nameTxt.textContent = sk.name;
            const pctTxt = svgEl('text', { x: lx.toFixed(1), y: (ly + 11).toFixed(1), 'text-anchor': 'middle', class: 'nama-svg-node-pct' });
            pctTxt.textContent = `${toFaNum(pct)}٪`;
            g.append(nameTxt, pctTxt);

            const focusSkill = () => {
                namaUi.hoveredSkillId = sk.id;
                readout.textContent = `${sk.name} · ${toFaNum(pct)}٪ — کلیک برای تمرین`;
            };
            g.addEventListener('mouseenter', focusSkill);
            g.addEventListener('focus', focusSkill);
            g.addEventListener('click', () => openPractice(sk.id, null, null, `تمرین سریع ${sk.name}`, 6));
            g.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPractice(sk.id, null, null, `تمرین سریع ${sk.name}`, 6); }
            });
            svg.appendChild(g);
        });

        const activeMode = resolveHeroMode();
        const planTasks = activeMode === 'unfinished' ? getDayTasksMapped(-1).tasks : getDayTasksMapped(0).tasks;
        const m = calcPlanMetrics(planTasks);
        const circ = 2 * Math.PI * 41;
        const ringSvg = svgEl('svg', { class: 'nama-core-ring', viewBox: '0 0 90 90', 'aria-hidden': 'true' });
        ringSvg.appendChild(svgEl('circle', { cx: 45, cy: 45, r: 41, fill: 'none', stroke: 'var(--border)', 'stroke-width': '3' }));
        const ringStroke = m.total > 0 && m.pct === 100
            ? 'var(--nama-emerald)'
            : (activeMode === 'unfinished' && m.total > 0 ? 'var(--nama-gold)' : 'var(--nama-accent)');
        ringSvg.appendChild(svgEl('circle', {
            class: 'nama-core-ring-fill', cx: 45, cy: 45, r: 41, fill: 'none',
            stroke: ringStroke, 'stroke-width': '3.5', 'stroke-linecap': 'round',
            'stroke-dasharray': circ.toFixed(1),
            'stroke-dashoffset': (circ * (1 - (m.total > 0 ? m.pct : 0) / 100)).toFixed(1)
        }));

        const coreSubText = m.total > 0
            ? (m.pct === 100 ? 'کامل ✓' : `${toFaNum(m.remMins)} دق`)
            : 'چیدمان';
        const coreBtn = el('button', {
            type: 'button', className: 'nama-orbit-core-btn',
            'aria-label': 'باز کردن هدایت‌گر و برنامه‌ریزی با سراج',
            onClick: openPlannerModal
        }, [
            ringSvg,
            el('span', { style: { fontSize: '12px', fontWeight: '800', color: 'var(--nama-text-1)', lineHeight: '1.15' }, text: 'هدایت‌گر' }),
            el('span', { className: 'nama-num', style: { fontSize: '10.5px', fontWeight: '600', color: ringStroke, lineHeight: '1.1' }, text: coreSubText })
        ]);

        const orbitWrap = el('div', { className: 'nama-orbit-wrap' }, [svg, coreBtn]);
        card.append(header, orbitWrap, readout);
    }

    function renderOrbitCardOnly() {
        const card = document.getElementById('namaOrbitCard');
        if (card) renderOrbitCard(card);
    }

    function renderVoiceCard(card) {
        card.className = 'nama-card nama-span-5';
        clearEl(card);
        const s = getSafeSettings();
        const dialectKey = s.dialect || 'iraqi';
        const activeDialect = DIALECT_KEY_TO_FA[dialectKey] || 'عراقی';
        const voiceId = localStorage.getItem('siraj_live_voice') || s.liveVoice || 'Aoede';
        const voiceFa = VOICE_NAMES_FA[voiceId] || 'مهتاب';
        const topics = getActiveVoiceTopics();
        const topic = topics[namaUi.voiceTopicIdx % topics.length];

        const statusTxt = namaUi.voiceConnecting ? 'در حال اتصال...' : (namaUi.voiceLive ? 'در حال گفتگو' : `صدای ${voiceFa}`);
        const dotCls = namaUi.voiceLive ? 'nama-pulse-dot' : (namaUi.voiceConnecting ? 'nama-pulse-dot gold' : 'nama-pulse-dot emerald');

        const header = el('div', { className: 'nama-card-header' }, [
            el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px' } }, [
                el('h2', { className: 'nama-card-title', text: 'هم‌سخنِ زنده' }),
                el('span', { className: 'nama-pill', style: { height: '23px', fontSize: '10.5px' } }, [
                    el('span', { className: dotCls, style: { width: '6px', height: '6px' } }),
                    el('span', { text: statusTxt })
                ])
            ]),
            el('div', { className: 'nama-segmented', role: 'tablist', 'aria-label': 'انتخاب لهجه' },
                ['فصیح', 'عراقی', 'شامی'].map((dFa) => el('button', {
                    type: 'button',
                    className: `nama-seg-btn${activeDialect === dFa ? ' active' : ''}`,
                    text: dFa,
                    onClick: () => {
                        const dk = DIALECT_FA_TO_KEY[dFa] || 'fusha';
                        if (typeof settings !== 'undefined' && settings) {
                            settings.dialect = dk;
                            if (typeof saveSettings === 'function') saveSettings();
                            if (typeof applySettingsToUI === 'function') applySettingsToUI();
                        }
                        if (namaUi.voiceLive) {
                            stopNamaVoice(true);
                            startNamaVoice();
                        } else {
                            renderVoiceCardOnly();
                        }
                    }
                }))
            )
        ]);

        const canvasWrap = el('div', { className: 'nama-voice-canvas-wrap', id: 'namaVoiceCanvasWrap' },
            el('canvas', { id: 'namaVoiceCanvas' })
        );

        const topicBar = el('div', { className: 'nama-topic-bar' }, [
            el('span', { style: { color: 'var(--nama-text-2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, [
                el('span', { style: { color: 'var(--nama-text-3)' }, text: 'موضوع: ' }),
                el('strong', { text: topic.title })
            ]),
            el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: '0' } }, [
                el('button', {
                    type: 'button', className: 'nama-btn-ghost', title: 'پیشنهاد موضوع هوشمند با سراج', style: { padding: '3px 7px', fontSize: '11px', color: 'var(--nama-accent)' },
                    text: namaUi.voiceTopicLoading ? '...' : '✦ تازه',
                    onClick: generateCustomVoiceTopic
                }),
                el('button', {
                    type: 'button', className: 'nama-btn-ghost', title: 'موضوع بعدی', style: { padding: '3px 7px', fontSize: '11px' },
                    onClick: () => {
                        namaUi.voiceTopicIdx = (namaUi.voiceTopicIdx + 1) % topics.length;
                        renderVoiceCardOnly();
                    }
                }, [iconSvg(ICONS.refresh, 'nama-ic nama-ic-xs'), el('span', { text: 'بعدی' })])
            ])
        ]);

        const showReply = namaUi.voiceLive || !!namaUi.voiceReplyD;
        const replyBox = el('div', {
            className: 'nama-voice-reply-box', id: 'namaVoiceReplyBox',
            style: { display: showReply ? 'flex' : 'none' }
        }, [
            el('div', { style: { minWidth: '0', flex: '1' } }, [
                el('div', {
                    className: 'nama-ar', id: 'namaVoiceReplyAr', lang: 'ar', dir: 'rtl',
                    style: { fontSize: '14.5px', fontWeight: '500', lineHeight: '1.75' },
                    text: namaUi.voiceReplyD
                        ? (namaUi.voiceAcrab ? namaUi.voiceReplyD : namaUi.voiceReplyP)
                        : 'گوش می‌دهم — به عربی یا فارسی صحبت کن...'
                }),
                el('div', {
                    id: 'namaVoiceUserEcho',
                    style: { fontSize: '11px', color: 'var(--nama-text-3)', marginTop: '2px' },
                    text: namaUi.voiceUserText ? ('تو: ' + namaUi.voiceUserText) : topic.hint
                })
            ]),
            el('button', {
                type: 'button', className: `nama-pill${namaUi.voiceAcrab ? ' active' : ''}`,
                'aria-pressed': String(namaUi.voiceAcrab),
                style: { height: '24px', fontSize: '10.5px', padding: '0 8px' },
                text: 'اعراب',
                onClick: () => { namaUi.voiceAcrab = !namaUi.voiceAcrab; renderVoiceCardOnly(); }
            })
        ]);

        const nudgeForm = namaUi.voiceLive ? el('form', {
            className: 'nama-voice-nudge-form',
            onSubmit: (e) => {
                e.preventDefault();
                const inp = nudgeForm.querySelector('input');
                if (inp && inp.value.trim()) {
                    sendNamaVoiceHint(inp.value);
                    inp.value = '';
                }
            }
        }, [
            el('input', { type: 'text', className: 'nama-input-field', placeholder: 'یا متن کوتاه به مکالمه بفرست...' }),
            el('button', { type: 'submit', className: 'nama-pill active', text: 'ارسال', style: { height: '34px', padding: '0 11px' } })
        ]) : null;

        const mm = String(Math.floor(namaUi.voiceSec / 60)).padStart(2, '0');
        const ss = String(namaUi.voiceSec % 60).padStart(2, '0');
        const btnToggle = el('button', {
            type: 'button',
            className: `nama-btn-voice-toggle${namaUi.voiceLive || namaUi.voiceConnecting ? ' live' : ''}`,
            onClick: startNamaVoice
        }, [
            iconSvg(namaUi.voiceLive || namaUi.voiceConnecting ? ICONS.stop : ICONS.speaking, 'nama-ic nama-ic-sm'),
            el('span', { text: namaUi.voiceConnecting ? 'لغو اتصال' : (namaUi.voiceLive ? 'پایان گفتگو' : 'شروع مکالمه‌ی کوتاه') })
        ]);

        const footerRow = el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' } }, [
            btnToggle,
            el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px' } }, [
                el('span', {
                    className: 'nama-num', id: 'namaVoiceTimer', dir: 'ltr',
                    style: { fontSize: '12px', color: 'var(--nama-text-3)', display: namaUi.voiceLive ? 'inline' : 'none' },
                    text: `${mm}:${ss}`
                }),
                el('button', {
                    type: 'button', className: 'nama-btn-ghost', style: { fontSize: '11px' },
                    text: 'استودیو توان ←',
                    onClick: () => { if (namaUi.voiceLive) stopNamaVoice(true); if (typeof switchView === 'function') switchView('live'); }
                })
            ])
        ]);

        const midKids = [canvasWrap, topicBar, replyBox];
        if (nudgeForm) midKids.push(nudgeForm);
        card.append(header, el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, midKids), footerRow);
        ensureWaveLoop();
    }

    function renderVoiceCardOnly() {
        const card = document.getElementById('namaVoiceCard');
        if (card) renderVoiceCard(card);
    }

    function renderVocabCard(card) {
        card.className = 'nama-card nama-span-7';
        clearEl(card);
        const vState = loadVocabState();
        const count = vState.deck.length;

        const header = el('div', { className: 'nama-card-header' }, [
            el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px' } }, [
                el('h2', { className: 'nama-card-title', text: 'مرورِ فوری' }),
                el('span', { className: 'nama-pill nama-num', style: { height: '23px', fontSize: '10.5px' }, text: count > 0 ? `${toFaNum(count)} واژه آماده` : 'همه تثبیت شدند' })
            ]),
            el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, [
                el('button', {
                    type: 'button', className: 'nama-pill', disabled: namaUi.vocabGenerating ? 'true' : null,
                    title: 'تولید واژه‌های جدید از گفتگوها و سطح تو',
                    text: namaUi.vocabGenerating ? 'در حال ساخت...' : '✦ واژه‌های تازه',
                    onClick: generateVocabWithAI
                }),
                count > 0 ? el('button', {
                    type: 'button', className: `nama-pill${namaUi.vocabAcrab ? ' active' : ''}`,
                    'aria-pressed': String(namaUi.vocabAcrab), text: 'اعراب',
                    onClick: () => { namaUi.vocabAcrab = !namaUi.vocabAcrab; renderVocabCardOnly(); }
                }) : null
            ])
        ]);

        const body = el('div', { style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px', flex: '1' } });

        if (count === 0) {
            let lastChat = null;
            let lastPreview = 'شروع گفتگوی تازه با سراج';
            try {
                const hist = typeof loadHistory === 'function' ? loadHistory() : {};
                const chats = Object.values(hist).filter((c) => c.messages && c.messages.length > 0).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
                if (chats.length) {
                    lastChat = chats[0];
                    const lm = lastChat.messages[lastChat.messages.length - 1];
                    lastPreview = `آخرین گفت‌وگو · ${lastChat.title || String(lm.content || '').slice(0, 36)}`;
                }
            } catch (_) {}

            const tTasks = getDayTasksMapped(0).tasks;
            const nextTask = tTasks.find((t) => !t.done);

            body.append(
                el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
                    el('button', {
                        type: 'button', className: 'nama-recent-row',
                        onClick: () => {
                            if (lastChat && typeof loadChat === 'function') loadChat(lastChat.id);
                            else if (typeof setAiStage === 'function') setAiStage('docked');
                        }
                    }, [
                        el('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '9px', minWidth: '0' } }, [
                            iconSvg(ICONS.chat, 'nama-ic nama-ic-sm'),
                            el('span', { style: { fontSize: '12.5px', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }, text: lastPreview })
                        ]),
                        iconSvg(ICONS.arrowLeft, 'nama-ic nama-ic-xs')
                    ]),
                    el('button', {
                        type: 'button', className: 'nama-recent-row',
                        onClick: () => {
                            if (nextTask && typeof window.__openStudy === 'function') {
                                window.__studyTask = nextTask.title;
                                window.__studyTaskSourceId = nextTask.id;
                                window.__studyTaskSourceDay = nextTask.dayKey;
                                window.__openStudy(nextTask.title);
                            } else if (typeof switchView === 'function') {
                                switchView('planner');
                            }
                        }
                    }, [
                        el('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '9px', minWidth: '0' } }, [
                            iconSvg(ICONS.reading, 'nama-ic nama-ic-sm'),
                            el('span', {
                                style: { fontSize: '12.5px', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
                                text: nextTask ? `مطالعه در ژرفا · ${nextTask.title}` : `آمار واژگان · ${toFaNum(vState.masteredCount || 0)} واژه تثبیت‌شده تا امروز`
                            })
                        ]),
                        iconSvg(ICONS.arrowLeft, 'nama-ic nama-ic-xs')
                    ])
                ]),
                el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
                    el('button', {
                        type: 'button', className: 'nama-btn-glass sm',
                        text: namaUi.vocabGenerating ? 'در حال ساخت...' : '✦ تولید ۴ واژه از گفتگوهای من',
                        onClick: generateVocabWithAI
                    }),
                    el('button', {
                        type: 'button', className: 'nama-btn-ghost accent', text: 'مرور دوباره واژه‌های پایه',
                        onClick: () => {
                            const nv = loadVocabState();
                            nv.deck = PLANNER_DAILY_CARDS.map((x) => ({ ...x }));
                            saveVocabState(nv);
                            namaUi.vocabFlipped = false;
                            renderVocabCardOnly();
                        }
                    })
                ])
            );
            card.append(header, body);
            return;
        }

        const item = vState.deck[0];
        const flip = () => {
            const fc = document.getElementById('namaRtlFlashcard');
            if (!fc) return;
            fc.classList.add('switching');
            setTimeout(() => { namaUi.vocabFlipped = !namaUi.vocabFlipped; renderVocabCardOnly(); }, 135);
        };

        const flash = el('div', {
            className: 'nama-flashcard', id: 'namaRtlFlashcard', role: 'button', tabindex: '0',
            'aria-label': 'برگرداندن کارتک واژه',
            onClick: (e) => { if (!e.target.closest('button')) flip(); },
            onKeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }
        });

        if (!namaUi.vocabFlipped) {
            flash.append(
                el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } }, [
                    el('span', { className: 'nama-pill', text: item.tag, style: { height: '22px', fontSize: '10px' } }),
                    el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, [
                        el('button', {
                            type: 'button', className: 'nama-icon-btn nama-sound-wave-btn', 'aria-label': 'شنیدن تلفظ',
                            style: { width: '29px', height: '29px', border: '1px solid var(--border)', background: 'var(--nama-glass-subtle)' },
                            onClick: (e) => speakArabicText(item.diac || item.plain, e.currentTarget)
                        }, iconSvg(ICONS.volume, 'nama-ic nama-ic-xs')),
                        el('button', {
                            type: 'button', className: 'nama-pill', text: 'بپرس از سراج', style: { height: '26px', fontSize: '10.5px' },
                            onClick: () => askSirajInWorkspace(`در مورد عبارت عربی «${item.plain}» معنی دقیق، ریشه و دو مثال روزمره‌ی دیگر بگو.`)
                        })
                    ])
                ]),
                el('div', { className: 'nama-ar', lang: 'ar', dir: 'rtl', style: { fontSize: '24px', fontWeight: '700', lineHeight: '1.35', marginTop: '4px' }, text: namaUi.vocabAcrab ? item.diac : item.plain }),
                el('span', { style: { fontSize: '11.5px', color: 'var(--nama-text-3)' }, text: 'برای دیدن معنی و مثال روی کارت کلیک کن' })
            );
        } else {
            flash.append(
                el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } }, [
                    el('span', { style: { fontSize: '16.5px', fontWeight: '700', color: 'var(--nama-accent)' }, text: item.mean }),
                    el('span', { className: 'nama-pill', text: item.root, style: { height: '22px', fontSize: '10px' } })
                ]),
                el('div', { className: 'nama-ar', lang: 'ar', dir: 'rtl', style: { fontSize: '15px', color: 'var(--nama-text-1)', lineHeight: '1.75', marginTop: '2px' }, text: namaUi.vocabAcrab ? item.exD : item.exP }),
                el('div', { style: { fontSize: '11.5px', color: 'var(--nama-text-3)' }, text: item.exFa })
            );
        }

        const actions = el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' } }, [
            el('button', {
                type: 'button', className: 'nama-btn-glass sm', text: 'بعداً بپرس',
                onClick: () => {
                    const nv = loadVocabState();
                    if (nv.deck.length > 1) nv.deck.push(nv.deck.shift());
                    saveVocabState(nv);
                    namaUi.vocabFlipped = false;
                    renderVocabCardOnly();
                }
            }),
            el('button', {
                type: 'button', className: 'nama-btn-glass sm',
                style: { borderColor: 'var(--nama-emerald-border)', background: 'var(--nama-emerald-soft)', color: 'var(--nama-emerald-ink)', fontWeight: '600' },
                text: 'تثبیت شد ✓',
                onClick: () => {
                    const nv = loadVocabState();
                    const doneItem = nv.deck.shift();
                    nv.masteredCount = (nv.masteredCount || 0) + 1;
                    if (doneItem && !nv.masteredList.includes(doneItem.plain)) nv.masteredList.push(doneItem.plain);
                    saveVocabState(nv);
                    // Sync with planner-v2 daily library state
                    const dl = loadDailyLibraryState();
                    const tk = dateKeyOffset(0);
                    if (!dl[tk]) { dl[tk] = 'learned-review'; saveDailyLibraryState(dl); }
                    namaUi.vocabFlipped = false;
                    bumpSkillProgress('vocabulary', 5);
                    if (doneItem && typeof toast === 'function') toast(`«${doneItem.plain}» تثبیت شد ✓`, 'success');
                }
            })
        ]);

        body.append(flash, actions);
        card.append(header, body);
    }

    function renderVocabCardOnly() {
        const card = document.getElementById('namaVocabCard');
        if (card) renderVocabCard(card);
    }

    let _refreshTimer = null;
    let _isRendering = false;
    function scheduleNamaRefresh() {
        if (_isRendering) return;
        clearTimeout(_refreshTimer);
        _refreshTimer = setTimeout(() => {
            if (typeof window.renderNegahBento === 'function') window.renderNegahBento(false);
        }, 40);
    }

    window.renderNegahBento = function renderNegahBento(animHero) {
        if (_isRendering) return;
        const grid = document.getElementById('negahBentoGrid');
        if (!grid) return;
        _isRendering = true;
        try {
            grid.className = 'negah-bento-grid nama-bento-grid';
            let c1 = document.getElementById('namaHeroCard');
            let c2 = document.getElementById('namaOrbitCard');
            let c3 = document.getElementById('namaVoiceCard');
            let c4 = document.getElementById('namaVocabCard');

            if (!c1 || !c2 || !c3 || !c4 || c1.parentNode !== grid) {
                clearEl(grid);
                c1 = el('article', { id: 'namaHeroCard', 'aria-label': 'مسیر الان تو' });
                c2 = el('article', { id: 'namaOrbitCard', 'aria-label': 'مدار آمار' });
                c3 = el('article', { id: 'namaVoiceCard', 'aria-label': 'هم‌سخن زنده' });
                c4 = el('article', { id: 'namaVocabCard', 'aria-label': 'مرور فوری واژگان' });
                grid.append(c1, c2, c3, c4);
            }

            renderHeroCard(c1, !!animHero);
            renderOrbitCard(c2);
            renderVoiceCard(c3);
            renderVocabCard(c4);
        } finally {
            _isRendering = false;
        }
    };

    /* ── Live Cross-App Hooks (Planner, Zharfa Study Room, Chat History, Settings) ── */
    function installCrossAppHooks() {
        if (typeof window.switchView === 'function' && !window.switchView.__namaHooked) {
            const origSwitch = window.switchView;
            window.switchView = function (view) {
                if (view !== 'chat' && (namaUi.voiceLive || namaUi.voiceConnecting)) stopNamaVoice(true);
                const r = origSwitch.apply(this, arguments);
                if (view === 'chat') scheduleNamaRefresh();
                return r;
            };
            window.switchView.__namaHooked = true;
        }

        ['savePlanner', 'saveHistory', 'saveSettings', 'applySettingsToUI'].forEach((fnName) => {
            if (typeof window[fnName] === 'function' && !window[fnName].__namaHooked) {
                const orig = window[fnName];
                window[fnName] = function () {
                    const r = orig.apply(this, arguments);
                    scheduleNamaRefresh();
                    return r;
                };
                window[fnName].__namaHooked = true;
            }
        });
    }

    window.addEventListener('storage', scheduleNamaRefresh);
    window.addEventListener('siraj:onboarding-updated', scheduleNamaRefresh);

    function bootNama() {
        installCrossAppHooks();
        setTimeout(function () {
            installCrossAppHooks();
            const cv = typeof currentView !== 'undefined' ? currentView : 'chat';
            if (document.body) document.body.classList.toggle('negah-view-active', cv === 'chat');
            if (typeof window.renderNegahBento === 'function') window.renderNegahBento(false);
            if (typeof setAiStage === 'function') setAiStage('island');
        }, 80);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootNama);
    } else {
        bootNama();
    }
})();
