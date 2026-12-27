/* Siraj v2.5 — script.js (Complete with all patches) */

/* ═══════════════════════════════════════════════════════════════
   APP CONFIG
   ═══════════════════════════════════════════════════════════════ */
const APP_CONFIG = {
    baseURL: "https://siraj-proxy.hamedansarifar.workers.dev/openai/chat/completions",
    devNotifUrl: "",
    promptsUrl: "https://raw.githubusercontent.com/Hamed-Rans/Siraj-Ai/refs/heads/main/prompts.json",
    adminPasswordHash: "224b3c37d7adf65d23e5c6c6137573e394d038e8edc70c92f52a71200ff47d24",
    models: [
        {
            id: 'hakim',
            name: 'حکیم',
            emoji: '🧠',
            desc: 'استاد نحو، صرف و اعراب',
            color: '#8b5cf6',
            baseURL: 'https://siraj-proxy.hamedansarifar.workers.dev/openai/chat/completions/hakim',
            apiModel: 'gemini-4-hydrogen',
            systemExtra: ''
        },
        {
            id: 'adib',
            name: 'ادیب',
            emoji: '✍️',
            desc: 'هنرمند ادبیات و ترجمه',
            color: '#F59E0B',
            baseURL: 'https://siraj-proxy.hamedansarifar.workers.dev/openai/chat/completions/adib',
            apiModel: 'gemini-4-hydrogen',
            systemExtra: ''
        },
        {
            id: 'siraj-yar',
            name: 'سراج‌یار',
            emoji: '🎯',
            desc: 'همراه و مشاور تو',
            color: '#10B981',
            baseURL: 'https://siraj-proxy.hamedansarifar.workers.dev/openai/chat/completions/siraj-yar',
            apiModel: 'gemini-4-hydrogen',
            systemExtra: ''
        }
    ],
    patternPresets: [
        { c1: '#2AA5B8', c2: '#F5A623', n: 'کلاسیک' },
        { c1: '#D4AF37', c2: '#B8860B', n: 'زرین' },
        { c1: '#EF4444', c2: '#F59E0B', n: 'آتشین' },
        { c1: '#8b5cf6', c2: '#ec4899', n: 'جادویی' },
        { c1: '#10B981', c2: '#06B6D4', n: 'طبیعی' },
        { c1: '#6366F1', c2: '#3B82F6', n: 'نیلی' },
        { c1: '#F472B6', c2: '#FBBF24', n: 'پاستل' },
        { c1: '#F8FAFC', c2: '#CBD5E1', n: 'مونو' }
    ],
    defaultSettings: {
        themeMode: 'dark', themeColor: 'navy', bubbleShape: 'modern', bubbleRadius: 20, fontSize: '15px',
        animation: 'normal', model: 'gemini-4-hydrogen', dialect: 'fusha',
        selectedModel: 'hakim', apiModelVersion: 4,
        thinking: false, quick: true, inputStyle: 'solid', headerStyle: 'glass',
        elementStyle: 'solid',
        pattern: 'boteh', patternPosition: 'both',
        patternSize: 180, patternOpacity: 45, patternPerCorner: 2,
        patternColor1: '#E27D42', patternColor2: '#0B173D',
        navStartCollapsed: false, navPosition: 'bottom', navStyle: 'default',
        navShadowLevel: 40, bgImage: '', bgImageOpacity: 100, bgPreset: 'none',
        fontFamily: 'dastkhat', fontVersion: 2, thinkingLevel: 'auto', uiLang: 'fa',
        aiTools: { webSearch: false, urlContext: true },
        googleCseCx: '',
        liveVoice: 'Aoede', liveModel: 'gemini-3.8-live', liveTalkMode: 'tap',
        password: '', passwordEnabled: false,
        autoLockMinutes: 0, autoCloseLockMinutes: 0, lockOnTabSwitch: false,
        profileImage: '',
        notifEnabled: true,
        notifPreMinutes: 10,
        studyDefaultMinutes: 25,
        studyStrictMode: true,
        aiLevel: 'intermediate',
        aiLang: 'fa',
        aiPopup: 'off',
        appVersion: '1.0'
    },
    themes4: [
        {
            id: 'lapis-dark', mode: 'dark', color: 'navy',
            name: 'لاجوردی تیره', sub: 'آبی لاجوردی و آسمانِ شب',
            swatches: ['#070e1e', '#38bdf8', '#f3f1eb'], hasMidnightSwitch: false
        },
        {
            id: 'carbon', mode: 'dark', color: 'siraj',
            name: 'کربن استودیو', sub: 'تیره مینیمال و آبی بنفش',
            swatches: ['#0c0e14', '#818cf8', '#f3f5f8'], hasMidnightSwitch: false
        },
        {
            id: 'lapis-light', mode: 'light', color: 'navy',
            name: 'لاجوردی روشن', sub: 'استخونی و آبی لاجوردی',
            swatches: ['#f2f5fb', '#1d4ed8', '#0f1b33'], hasMidnightSwitch: false
        },
        {
            id: 'paper', mode: 'light', color: 'siraj',
            name: 'کاغذ کتابخانه', sub: 'گرم و بدون فشار نور آبی',
            swatches: ['#f5eee1', '#0e7490', '#251c14'], hasMidnightSwitch: false
        }
    ],
    themeColors: ['navy', 'siraj'],
    colorNames: { navy: 'نیلگون و استخونی', siraj: 'سراج مطالعه' },
    colorIcons: {
        navy: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
        siraj: '<path d="M12 3 19 10l-7 11L5 10 12 3z"/>'
    },
    patterns: [
        { id: 'boteh', name: 'بته جقه' },
        { id: 'girih', name: 'گره هندسی' },
        { id: 'arch', name: 'طاق ایرانی' },
        { id: 'waves', name: 'موج آرام' },
        { id: 'circles', name: 'دایره‌های متقارن' },
        { id: 'leaf', name: 'برگ' },
        { id: 'lines', name: 'خطوط ظریف' },
        { id: 'none', name: 'بدون طرح' }
    ],
    inputStyles: [
        { id: 'solid', name: 'ساده', icon: '<rect x="3" y="8" width="18" height="8" rx="4"/>' },
        { id: 'glass', name: 'شیشه‌ای', icon: '<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M7 8v8M17 8v8" opacity=".5"/>' }
    ],
    headerStyles: [
        { id: 'solid', name: 'ساده', icon: '<rect x="2" y="6" width="20" height="12" rx="3"/>' },
        { id: 'glass', name: 'شیشه‌ای', icon: '<rect x="2" y="6" width="20" height="12" rx="3"/><path d="M6 6v12M18 6v12" opacity=".4"/>' }
    ],
    elementStyles: [
        { id: 'solid', name: 'ساده', icon: '<rect x="3" y="3" width="18" height="18" rx="3"/>' },
        { id: 'glass', name: 'شیشه‌ای', icon: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 3v18M17 3v18" opacity=".4"/>' }
    ],
    navPositions: [
        { id: 'bottom', name: 'پایین', icon: '<rect x="3" y="17" width="18" height="4" rx="2" fill="currentColor" opacity=".7"/><rect x="3" y="3" width="18" height="12" rx="2"/>' },
        { id: 'right', name: 'راست', icon: '<rect x="17" y="3" width="4" height="18" rx="2" fill="currentColor" opacity=".7"/><rect x="3" y="3" width="12" height="18" rx="2"/>' }
    ],
    navStyles: [
        { id: 'default', name: 'ساده', icon: '<rect x="3" y="8" width="18" height="8" rx="4"/>' },
        { id: 'glass', name: 'شیشه‌ای', icon: '<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M7 8v8M17 8v8" opacity=".5"/>' }
    ],
    bgPresets: [
        { id: 'none', name: 'پیش‌فرض', value: '', valueLight: '' },
        { id: 'aurora', name: 'شفق', value: 'linear-gradient(135deg,#070e1e 0%,#162447 50%,#1f4068 100%)', valueLight: 'linear-gradient(135deg,#F0F4FB 0%,#D5E1F5 50%,#B8CCEF 100%)' },
        { id: 'ocean', name: 'اقیانوس', value: 'linear-gradient(135deg,#06111c 0%,#0a2342 50%,#0e4d64 100%)', valueLight: 'linear-gradient(135deg,#E5F4FC 0%,#B8DDF3 50%,#8CC9EC 100%)' },
        { id: 'sunset', name: 'غروب', value: 'linear-gradient(135deg,#120d16 0%,#2d1b24 50%,#3d2022 100%)', valueLight: 'linear-gradient(135deg,#FFF0E0 0%,#FFD5B8 50%,#FFB8A8 100%)' },
        { id: 'forest', name: 'جنگل', value: 'linear-gradient(135deg,#07130e 0%,#0d261c 50%,#143d2b 100%)', valueLight: 'linear-gradient(135deg,#E8F8EE 0%,#C2EBD0 50%,#98DCAE 100%)' },
        { id: 'mesh', name: 'هاله نور', value: 'radial-gradient(circle at 20% 20%,rgba(56,189,248,.18),transparent 46%),radial-gradient(circle at 80% 80%,rgba(245,158,11,.12),transparent 46%),var(--bg-base,#070e1e)', valueLight: 'radial-gradient(circle at 20% 20%,rgba(59,130,246,.22),transparent 46%),radial-gradient(circle at 80% 80%,rgba(245,158,11,.18),transparent 46%),var(--bg-base,#f2f5fb)' }
    ],
    fonts: {
        persian: [
            { id: 'dastkhat', name: 'دستخط (بارداتس)' },
            { id: 'vazirmatn', name: 'وزیرمتن' },
            { id: 'estedad', name: 'استعداد' }
        ],
        arabic: [
            { id: 'amiri', name: 'Amiri' },
            { id: 'cairo', name: 'Cairo' },
            { id: 'noto-naskh', name: 'Noto Naskh Arabic' }
        ],
        english: [
            { id: 'inter', name: 'Inter' },
            { id: 'poppins', name: 'Poppins' },
            { id: 'space-grotesk', name: 'Space Grotesk' }
        ]
    },
    languages: [{ id: 'fa', name: 'فارسی' }, { id: 'ar', name: 'العربیة' }, { id: 'en', name: 'English' }],
    animations: [{ id: 'smooth', name: 'روان' }, { id: 'normal', name: 'معمولی' }, { id: 'fast', name: 'سریع' }, { id: 'off', name: 'خاموش' }],
    bubbleShapes: [
        { id: 'modern', name: 'مدرن', icon: '<rect x="3" y="5" width="18" height="14" rx="6"/>' }
    ],
    dialects: [
        { id: 'fusha', name: 'فصیح', icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h8M9 11h5"/>' },
        { id: 'iraqi', name: 'عراقی', icon: '<path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4"/><path d="M9 10v4M12 9v6"/>' },
        { id: 'levantine', name: 'شامی', icon: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/><path d="M12 7v3"/>' },
        { id: 'egyptian', name: 'مصری', icon: '<path d="M3 22h18M5 22V8l7-6 7 6v14M9 22V12h6v10"/><path d="M7 11h10"/>' },
        { id: 'maghrebi', name: 'مغربی', icon: '<path d="M3 21h18M5 21v-6M19 21v-6M7 15h10l-5-10z"/><circle cx="12" cy="6" r="1.5" fill="currentColor"/>' }
    ]
};

/* ═══════════════════════════════════════════════════════════════
   PATTERN TEMPLATES
   ═══════════════════════════════════════════════════════════════ */
const PATTERN_TEMPLATES = {
    boteh: (c1, c2) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><g fill='none' stroke='${c1}' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round'><path d='M60 22 C44 36 36 56 42 74 C47 89 64 96 76 86 C86 78 86 60 74 48 C67 41 62 32 60 22 Z'/><path d='M60 40 C53 48 50 60 54 70 C57 77 66 79 71 73' opacity='.65'/></g><circle cx='61' cy='64' r='2.4' fill='${c2}'/></svg>`,
    girih: (c1, c2) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><g fill='none' stroke='${c1}' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'><path d='M60 16 L84 40 L84 80 L60 104 L36 80 L36 40 Z'/><path d='M60 36 L72 48 L72 72 L60 84 L48 72 L48 48 Z' opacity='.65'/><line x1='60' y1='16' x2='60' y2='36'/><line x1='60' y1='84' x2='60' y2='104'/></g><circle cx='60' cy='60' r='2.4' fill='${c2}'/></svg>`,
    arch: (c1, c2) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><g fill='none' stroke='${c1}' stroke-width='1.1' stroke-linecap='round'><path d='M28 100 L28 52 Q28 20 60 20 Q92 20 92 52 L92 100'/><path d='M44 100 L44 56 Q44 36 60 36 Q76 36 76 56 L76 100' opacity='.6'/></g><circle cx='60' cy='46' r='2.2' fill='${c2}'/></svg>`,
    waves: (c1, c2) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><g fill='none' stroke='${c1}' stroke-width='1.1' stroke-linecap='round'><path d='M0 36 Q30 22 60 36 T120 36'/><path d='M0 64 Q30 50 60 64 T120 64'/><path d='M0 92 Q30 78 60 92 T120 92' opacity='.65'/></g><circle cx='90' cy='28' r='2' fill='${c2}'/></svg>`,
    circles: (c1, c2) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><g fill='none' stroke='${c1}' stroke-width='1.1'><circle cx='60' cy='60' r='38'/><circle cx='60' cy='60' r='22' opacity='.65'/></g><circle cx='60' cy='60' r='7' fill='none' stroke='${c2}' stroke-width='1.1'/></svg>`,
    leaf: (c1, c2) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><g fill='none' stroke='${c1}' stroke-width='1.1' stroke-linecap='round'><path d='M60 20 L60 100'/><path d='M60 36 Q44 42 38 58 Q32 74 48 84 Q60 90 60 80'/><path d='M60 36 Q76 42 82 58 Q88 74 72 84 Q60 90 60 80'/></g><circle cx='60' cy='24' r='2.2' fill='${c2}'/></svg>`,
    lines: (c1, c2) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><g stroke='${c1}' stroke-width='1' opacity='.55'><line x1='0' y1='24' x2='120' y2='24'/><line x1='0' y1='48' x2='120' y2='48'/><line x1='0' y1='72' x2='120' y2='72'/><line x1='0' y1='96' x2='120' y2='96'/></g><circle cx='60' cy='60' r='2.2' fill='${c2}'/></svg>`
};
/* ═══════════════════════════════════════════════════════════════
   STORAGE KEYS
   ═══════════════════════════════════════════════════════════════ */
const STORAGE_KEY = 'siraj-settings';
const HISTORY_KEY = 'siraj-history';
const PLANNER_KEY = 'siraj-planner';
const BLOG_KEY = 'siraj-blog';
const VIDEOS_KEY = 'siraj-videos';
const NAV_KEY = 'siraj-nav-collapsed';
const PIN_KEY = 'siraj-nav-pinned';
const LOCK_SESSION_KEY = 'siraj-unlocked-session';
const LOCK_LAST_ACTIVE_KEY = 'siraj-last-active-ts';
const LOCK_GRACE_UNLOCKED_KEY = 'siraj-unlock-grace-ok';
const SESSIONS_KEY = 'siraj-active-sessions';
const SESSION_ID_KEY = 'siraj-session-id';
const PROFILE_IMG_KEY = 'siraj-profile-img';
const DEV_NOTIF_SEEN_KEY = 'siraj-dev-notif-seen';
const DEV_NOTIF_CACHE_KEY = 'siraj-dev-notif-cache';
const ADMIN_KEY = 'siraj_is_admin';

const LEVEL_KEY = 'siraj-user-level';
const DEFAULT_VIEW_KEY = 'siraj-default-view';
const PROFILE_KEY = 'siraj-profile';

const LEVEL_LABELS = { beginner: 'مبتدی', intermediate: 'متوسط', advanced: 'پیشرفته' };
const VIEW_LABELS = { chat: 'نما', live: 'توان', planner: 'برنامه', blog: 'مقالات', videos: 'دیوان', tools: 'ابزارک' };

function getUserLevel() { try { return localStorage.getItem(LEVEL_KEY) || 'beginner'; } catch (e) { return 'beginner'; } }
function setUserLevel(l) { try { localStorage.setItem(LEVEL_KEY, l); } catch (e) {} }
function getDefaultView() { try { return localStorage.getItem(DEFAULT_VIEW_KEY) || 'chat'; } catch (e) { return 'chat'; } }
function setDefaultView(v) { try { localStorage.setItem(DEFAULT_VIEW_KEY, v); } catch (e) {} }
function getProfile() { try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}'); } catch (e) { return {}; } }
function saveProfile(p) { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (e) {} }

/* ═══════════════════════════════════════════════════════════════
   RATE LIMITER
   ═══════════════════════════════════════════════════════════════ */
const RateLimiter = {
    queue: [], processing: false, minInterval: 1500, lastRequest: 0,
    async run(fn) {
        return new Promise((res, rej) => { this.queue.push({ fn, res, rej }); this.process(); });
    },
    async process() {
        if (this.processing || !this.queue.length) return;
        this.processing = true;
        while (this.queue.length) {
            const it = this.queue.shift();
            const w = Math.max(0, this.minInterval - (Date.now() - this.lastRequest));
            if (w > 0) await new Promise(r => setTimeout(r, w));
            this.lastRequest = Date.now();
            try { it.res(await it.fn()); } catch (e) { it.rej(e); }
        }
        this.processing = false;
    }
};

window.plannerDate = new Date();

/* ═══════════════════════════════════════════════════════════════
   ADMIN
   ═══════════════════════════════════════════════════════════════ */
function isAdmin() { return localStorage.getItem(ADMIN_KEY) === '1'; }
function setAdmin(v) { localStorage.setItem(ADMIN_KEY, v ? '1' : '0'); }

/* ═══════════════════════════════════════════════════════════════
   GLOBAL STATE
   ═══════════════════════════════════════════════════════════════ */
let settings = loadSettings();
let settingsDraft = null;
let settingsCat = 'appearance';
let currentChatId = null;
let currentFile = null;
let currentFileType = null;
let pendingRequests = {};
let mediaRecorder = null;
let recordedChunks = [];
let isRecording = false;
let chatInFlight = false;
let currentView = 'chat';
let streamQueue = '';
let streamWriting = false;
let streamTargetEl = null;
let streamFinished = false;
let streamResultFull = '';
let previewRaf = null;
let activeChatId = null;
let isStreaming = false;
let isNavPinned = false;
let sessionPingInterval = null;
let inactivityTimer = null;
let plannerTab = 'daily';
let currentPanelTab = 'history';
window._settingsSub = 'general';
window._appearanceSubHidden = false;

/* ═══════════════════════════════════════════════════════════════
   ADMIN ACTIONS
   ═══════════════════════════════════════════════════════════════ */
window.__promptAdminPassword = async function (pwd) {
    if (!APP_CONFIG.adminPasswordHash) { toast('رمز ادمین تنظیم نشده', 'error'); return false; }
    try {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pwd || ''));
        const hash = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
        if (hash === APP_CONFIG.adminPasswordHash) {
            setAdmin(true);
            toast('✓ حالت ادمین فعال شد', 'success');
            renderSettingsControls();
            return true;
        }
    } catch (e) {
        toast('خطا در بررسی امن رمز عبور', 'error');
        return false;
    }
    toast('رمز اشتباه است', 'error');
    return false;
};

window.__logoutAdmin = function () {
    setAdmin(false);
    toast('از حالت ادمین خارج شدی', 'info');
    renderSettingsControls();
};

window.__downloadPromptsJSON = function () {
    if (!isAdmin()) return;
    var m = settingsDraft.models || JSON.parse(JSON.stringify(APP_CONFIG.models));
    var out = {};
    m.forEach(function (x) { out[x.id] = x.systemExtra || ''; });
    var blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'prompts.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('prompts.json دانلود شد', 'success');
};

async function fetchPromptsFromGitHub() {
    if (!APP_CONFIG.promptsUrl || !APP_CONFIG.promptsUrl.trim()) return;
    try {
        const res = await fetch(APP_CONFIG.promptsUrl.trim() + '?t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (typeof data !== 'object') return;
        if (isAdmin()) return;
        APP_CONFIG.models.forEach(function (m) {
            if (data[m.id] && typeof data[m.id] === 'string' && data[m.id].trim()) m.systemExtra = data[m.id];
        });
        if (settings.models) {
            settings.models.forEach(function (m) {
                if (data[m.id] && typeof data[m.id] === 'string' && data[m.id].trim()) m.systemExtra = data[m.id];
            });
        }
        saveSettings();
    } catch (e) { console.warn('[Prompts]', e); }
}

/* ═══════════════════════════════════════════════════════════════
   SETTINGS LOAD / SAVE
   ═══════════════════════════════════════════════════════════════ */
function loadSettings() {
    const legacyModels = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-3.8-flash'];
    const targetModel = 'gemini-4-hydrogen';
    try {
        const l = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        const s = Object.assign({}, APP_CONFIG.defaultSettings, l);
        /* ★ همیشه از localStorage بخون — منبع حقیقت */
        const pi = localStorage.getItem(PROFILE_IMG_KEY);
        if (pi) {
            s.profileImage = pi;
        }
        if (!s.models) s.models = JSON.parse(JSON.stringify(APP_CONFIG.models));
        let migrated = false;
        if (Array.isArray(s.models)) {
            s.models.forEach(function (m) {
                if (!m || !m.id) return;
                const defM = APP_CONFIG.models.find(function (d) { return d.id === m.id; });
                if (defM) {
                    if (!m.baseURL || !String(m.baseURL).includes('siraj-proxy.hamedansarifar.workers.dev/openai/chat/completions')) {
                        m.baseURL = defM.baseURL;
                        migrated = true;
                    }
                    if (!m.apiModel || legacyModels.includes(m.apiModel)) {
                        m.apiModel = defM.apiModel;
                        migrated = true;
                    }
                }
            });
        }
        if (Object.keys(l).length > 0 && (!l.apiModelVersion || l.apiModelVersion < 4)) {
            if (!s.model || legacyModels.includes(s.model)) {
                s.model = targetModel;
                migrated = true;
            }
            s.apiModelVersion = 4;
            migrated = true;
        }
        if (!s.thinking && !s.quick) { s.quick = true; }
        const validFonts = ['dastkhat', 'vazirmatn', 'estedad', 'amiri', 'cairo', 'noto-naskh', 'inter', 'poppins', 'space-grotesk'];
        if (!l.fontVersion || l.fontVersion < 2) {
            if (!l.fontFamily || l.fontFamily === 'vazirmatn' || !validFonts.includes(s.fontFamily)) {
                s.fontFamily = 'dastkhat';
            }
            s.fontVersion = 2;
            migrated = true;
        }
        if (!validFonts.includes(s.fontFamily)) {
            s.fontFamily = 'dastkhat';
            migrated = true;
        }
        if (!['auto', 'low', 'medium', 'high'].includes(s.thinkingLevel)) {
            s.thinkingLevel = s.thinking ? 'high' : 'auto';
            migrated = true;
        }
        if (!s.aiTools || typeof s.aiTools !== 'object') {
            s.aiTools = { webSearch: false, urlContext: true };
            migrated = true;
        } else if (s.aiTools.webSearch || s.aiTools.codeExec) {
            s.aiTools = { webSearch: false, urlContext: s.aiTools.urlContext !== false };
            migrated = true;
        }
        if (!s.liveVoice) s.liveVoice = localStorage.getItem('siraj_live_voice') || 'Aoede';
        if (!s.liveModel || s.liveModel === 'gemini-3.8-live') {
            var storedLive = localStorage.getItem('siraj_live_model');
            s.liveModel = (storedLive && storedLive !== 'gemini-3.8-live') ? storedLive : 'gemini-2.5-flash-native-audio-preview-12-2025';
            try { localStorage.setItem('siraj_live_model', s.liveModel); } catch (e3) {}
            migrated = true;
        }
        if (!s.liveTalkMode) s.liveTalkMode = localStorage.getItem('siraj_live_talk_mode') || 'tap';
        if (typeof s.autoCloseLockMinutes !== 'number' || ![0, 5, 10, 20, 30].includes(s.autoCloseLockMinutes)) {
            s.autoCloseLockMinutes = 0;
        }
        if (s.appVersion !== '1.0') s.appVersion = '1.0';
        if (migrated) {
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e2) {}
        }
        return s;
    } catch (e) {
        return Object.assign({}, APP_CONFIG.defaultSettings, { models: JSON.parse(JSON.stringify(APP_CONFIG.models)) });
    }
}

function getCurrentModelConfig() {
    var id = settings.selectedModel || 'hakim';
    var m = (settings.models && settings.models.find(function (x) { return x.id === id; }))
        || APP_CONFIG.models.find(function (x) { return x.id === id; });
    return m || APP_CONFIG.models[0];
}

const loadedFonts = new Set(['dastkhat', 'vazirmatn', 'estedad', 'inter']);
function loadFontIfNeeded(fontId) {
    if (!fontId || loadedFonts.has(fontId)) return;
    loadedFonts.add(fontId);
    const fontMap = {
        'amiri': 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap',
        'cairo': 'https://fonts.googleapis.com/css2?family=Cairo:wght@200..1000&display=swap',
        'noto-naskh': 'https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400..700&display=swap',
        'poppins': 'https://fonts.googleapis.com/css2?family=Poppins:wght@100..900&display=swap',
        'space-grotesk': 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&display=swap'
    };
    const url = fontMap[fontId];
    if (!url) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    document.head.appendChild(link);
}
function ensureCurrentFontLoaded() {
    if (settings.fontFamily && settings.fontFamily !== 'dastkhat') {
        loadFontIfNeeded(settings.fontFamily);
    }
}

function saveSettings() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    if (settings.profileImage !== undefined) {
        try { localStorage.setItem(PROFILE_IMG_KEY, settings.profileImage || ''); } catch (e) {}
    }
}

/* ═══════════════════════════════════════════════════════════════
   LOAD/SAVE HELPERS
   ═══════════════════════════════════════════════════════════════ */
function loadHistory() { try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '{}'); } catch { return {}; } }
function saveHistory(h) { localStorage.setItem(HISTORY_KEY, JSON.stringify(h)); }
function loadPlanner() { try { return JSON.parse(localStorage.getItem(PLANNER_KEY) || '{}'); } catch { return {}; } }
function savePlanner(p) { localStorage.setItem(PLANNER_KEY, JSON.stringify(p)); }
function loadBlog() { try { return JSON.parse(localStorage.getItem(BLOG_KEY) || '[]'); } catch { return []; } }
function saveBlog(b) { localStorage.setItem(BLOG_KEY, JSON.stringify(b)); }
function loadVideos() { try { return JSON.parse(localStorage.getItem(VIDEOS_KEY) || '[]'); } catch { return []; } }
function saveVideos(v) { localStorage.setItem(VIDEOS_KEY, JSON.stringify(v)); }
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function formatMd(text) {
    var codeHolders = [];
    var raw = String(text || '').replace(/```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g, function (_, lang, code) {
        var idx = codeHolders.length;
        var cleanLang = escapeHtml((lang || 'code').trim());
        codeHolders.push('<pre class="siraj-code-block" dir="ltr"><span class="siraj-code-lang">' + cleanLang + '</span><code>' + escapeHtml(code.replace(/\n$/, '')) + '</code></pre>');
        return '%%SIRAJ_CODE_' + idx + '%%';
    });
    var html = escapeHtml(raw)
        .replace(/`([^`\n]+)`/g, '<code class="siraj-inline-code">$1</code>')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\[([^\]]+?)\]\((https?:\/\/[^\s)]+)\)/g, '<a class="siraj-md-link" href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
        .replace(/(?:^|\n)\s*---\s*(?=\n|$)/g, '<hr class="siraj-md-hr">');
    for (var i = 0; i < codeHolders.length; i++) {
        html = html.replace('%%SIRAJ_CODE_' + i + '%%', codeHolders[i]);
    }
    return html;
}
window.formatMd = formatMd;

/* ═══════════════════════════════════════════════════════════════
   DATE HELPERS
   ═══════════════════════════════════════════════════════════════ */
const WEEK_NAMES = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];
function getDayName(d) { return WEEK_NAMES[(d.getDay() + 1) % 7]; }
function dateKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function getWeekStart(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const day = d.getDay();
    const diff = (day + 1) % 7;
    d.setDate(d.getDate() - diff);
    return d;
}
function getWeekDays() {
    const days = [];
    const start = getWeekStart(window.plannerDate);
    for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        days.push({ key: dateKey(d), name: getDayName(d), date: d.toLocaleDateString('fa-IR', { month: 'short', day: 'numeric' }), dateObj: d });
    }
    return days;
}
function padHour(h) { return String(h).padStart(2, '0'); }
const HOURS_RANGE = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];

function loadPlannerNew() {
    const raw = loadPlanner();
    if (!raw.days) raw.days = {};
    if (!raw.months) raw.months = {};
    return raw;
}
function getDayData(pl, key) {
    if (!pl.days[key]) pl.days[key] = { hours: {}, tasks: [] };
    if (!pl.days[key].hours) pl.days[key].hours = {};
    if (!pl.days[key].tasks) pl.days[key].tasks = [];
    return pl.days[key];
}
function monthKeyOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }

/* ═══════════════════════════════════════════════════════════════
   SESSIONS
   ═══════════════════════════════════════════════════════════════ */
function getMySessionId() {
    let id = sessionStorage.getItem(SESSION_ID_KEY);
    if (!id) {
        id = 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem(SESSION_ID_KEY, id);
    }
    return id;
}
function loadSessions() { try { return JSON.parse(localStorage.getItem(SESSIONS_KEY) || '{}'); } catch { return {}; } }
function saveSessions(s) { localStorage.setItem(SESSIONS_KEY, JSON.stringify(s)); }

function registerMySession() {
    const sessions = loadSessions();
    const id = getMySessionId();
    const now = Date.now();
    if (!sessions[id]) {
        sessions[id] = { id, ua: navigator.userAgent, platform: navigator.platform || '', lang: navigator.language || '', createdAt: now, lastPing: now };
    } else {
        sessions[id].lastPing = now;
    }
    saveSessions(sessions);
}
function pingMySession() {
    const id = getMySessionId();
    const sessions = loadSessions();
    if (!sessions[id]) {
        if (settings.passwordEnabled && settings.password) {
            sessionStorage.removeItem(LOCK_SESSION_KEY);
            const ls = document.getElementById('lockScreen');
            if (ls) ls.classList.add('open');
        }
        return;
    }
    sessions[id].lastPing = Date.now();
    saveSessions(sessions);
}
function cleanupSessions() {
    const sessions = loadSessions();
    const now = Date.now();
    const STALE = 90 * 1000;
    let changed = false;
    Object.keys(sessions).forEach(k => {
        if (now - sessions[k].lastPing > STALE) { delete sessions[k]; changed = true; }
    });
    if (changed) saveSessions(sessions);
}
function removeSession(sid) {
    const sessions = loadSessions();
    delete sessions[sid];
    saveSessions(sessions);
    if (sid === getMySessionId()) {
        sessionStorage.removeItem(LOCK_SESSION_KEY);
        sessionStorage.removeItem(SESSION_ID_KEY);
        location.reload();
        return;
    }
    if (settingsCat === 'privacy') renderSettingsControls();
    toast('دستگاه حذف شد ✓', 'success');
}
function getDeviceName(ua, platform) {
    ua = ua || '';
    let browser = 'مرورگر';
    if (/OPR\//.test(ua)) browser = 'Opera';
    else if (/Edg\//.test(ua)) browser = 'Edge';
    else if (/Firefox\//.test(ua)) browser = 'Firefox';
    else if (/Chrome\//.test(ua)) browser = 'Chrome';
    else if (/Safari\//.test(ua)) browser = 'Safari';
    let os = 'دستگاه';
    if (/Windows/.test(ua)) os = 'ویندوز';
    else if (/Mac OS X/.test(ua)) os = 'مک';
    else if (/Android/.test(ua)) os = 'اندروید';
    else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
    else if (/Linux/.test(ua)) os = 'لینوکس';
    return browser + ' · ' + os;
}
function timeAgo(ts) {
    const d = Date.now() - ts;
    const s = Math.floor(d / 1000);
    if (s < 30) return 'همین الان';
    if (s < 60) return s + ' ثانیه پیش';
    const m = Math.floor(s / 60);
    if (m < 60) return m + ' دقیقه پیش';
    const h = Math.floor(m / 60);
    if (h < 24) return h + ' ساعت پیش';
    return Math.floor(h / 24) + ' روز پیش';
}

function unregisterMySession() {
    const id = getMySessionId();
    const sessions = loadSessions();
    delete sessions[id];
    saveSessions(sessions);
}

/* ═══════════════════════════════════════════════════════════════
   INACTIVITY
   ═══════════════════════════════════════════════════════════════ */
function recordLockActivity() {
    if (settings.passwordEnabled && settings.password && sessionStorage.getItem(LOCK_SESSION_KEY) === '1') {
        try {
            localStorage.setItem(LOCK_LAST_ACTIVE_KEY, String(Date.now()));
            localStorage.setItem(LOCK_GRACE_UNLOCKED_KEY, '1');
        } catch (e) {}
    }
}
function resetInactivityTimer() {
    recordLockActivity();
    if (inactivityTimer) clearTimeout(inactivityTimer);
    const mins = parseInt(settings.autoLockMinutes) || 0;
    if (mins > 0 && settings.passwordEnabled && settings.password && sessionStorage.getItem(LOCK_SESSION_KEY) === '1') {
        inactivityTimer = setTimeout(() => {
            sessionStorage.removeItem(LOCK_SESSION_KEY);
            try { localStorage.removeItem(LOCK_GRACE_UNLOCKED_KEY); } catch (e) {}
            const ls = document.getElementById('lockScreen');
            if (ls) ls.classList.add('open');
            const hb = document.getElementById('headerLockBtn');
            if (hb) hb.classList.add('locked');
        }, mins * 60 * 1000);
    }
}
['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(ev => {
    document.addEventListener(ev, resetInactivityTimer, { passive: true });
});
window.addEventListener('pagehide', recordLockActivity);

/* ═══════════════════════════════════════════════════════════════
   TOAST
   ═══════════════════════════════════════════════════════════════ */
function toast(msg, type) {
    if (window.__aiUiSpringEngine && typeof window.showIslandNotif === 'function') {
        if (window.showIslandNotif(msg, type || 'info')) return;
    }
    const c = document.getElementById('toastContainer');
    if (!c) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    const icon = type === 'error'
        ? '<path d="M12 9v4M12 17h.01"/><circle cx="12" cy="12" r="10"/>'
        : type === 'success'
            ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>'
            : '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>';
    el.innerHTML = '<svg viewBox="0 0 24 24">' + icon + '</svg><span>' + escapeHtml(msg) + '</span>';
    c.appendChild(el);
    setTimeout(() => { el.classList.add('leaving'); setTimeout(() => el.remove(), 380); }, 3800);
}

/* ═══════════════════════════════════════════════════════════════
   NAV SHADOW
   ═══════════════════════════════════════════════════════════════ */
function computeNavShadow(level) {
    const l = Math.max(0, Math.min(100, level)) / 100;
    if (l === 0) return 'none';
    return '0 ' + (10 + l * 12) + 'px ' + (24 + l * 36) + 'px ' + (-8 + l * -4) + 'px rgba(0,0,0,' + (0.4 + l * 0.4) + '), 0 0 ' + (l * 40) + 'px ' + (l * -10) + 'px var(--accent)';
}

/* ═══════════════════════════════════════════════════════════════
   PATTERN
   ═══════════════════════════════════════════════════════════════ */
function applyPattern(layer) {
    if (!layer) return;
    layer.innerHTML = '';
    layer.style.backgroundImage = 'none';
    layer.style.opacity = '0';
}

function getBgValue(t) {
    if (!t) return 'none';
    if (t.bgImage) return 'url("' + t.bgImage + '")';
    if (t.bgPreset && t.bgPreset !== 'none') {
        const preset = APP_CONFIG.bgPresets.find(p => p.id === t.bgPreset);
        if (preset) {
            const isLight = t.themeMode === 'light';
            const v = isLight ? preset.valueLight : preset.value;
            if (v) return v;
        }
    }
    return 'none';
}

function applyBodyBackground(t) {
    const root = document.documentElement;
    const body = document.body;
    const v = getBgValue(t);
    body.style.background = '';
    body.style.backgroundImage = '';
    body.style.backgroundSize = '';
    body.style.backgroundPosition = '';
    body.style.backgroundAttachment = '';
    body.style.backgroundRepeat = '';
    body.style.backgroundColor = '';
    if (v === 'none') {
        root.style.setProperty('--siraj-bg', 'var(--primary-gradient)');
        root.style.setProperty('--siraj-bg-size', 'cover');
        root.style.setProperty('--siraj-bg-repeat', 'no-repeat');
    } else {
        root.style.setProperty('--siraj-bg', v);
        if (t.bgImage) {
            root.style.setProperty('--siraj-bg-size', 'cover');
            root.style.setProperty('--siraj-bg-repeat', 'no-repeat');
        } else if (t.bgPreset === 'dots') {
            root.style.setProperty('--siraj-bg-size', '20px 20px');
            root.style.setProperty('--siraj-bg-repeat', 'repeat');
        } else {
            root.style.setProperty('--siraj-bg-size', 'cover');
            root.style.setProperty('--siraj-bg-repeat', 'no-repeat');
        }
    }
}

/* ═══════════════════════════════════════════════════════════════
   APPLY SETTINGS
   ═══════════════════════════════════════════════════════════════ */
const THEME_LOGO_MAP = {
    'lapis-dark': 'assets/siraj-logo-lapis-dark.png',
    'carbon': 'assets/siraj-logo-carbon.png',
    'lapis-light': 'assets/siraj-logo-lapis-light.png',
    'paper': 'assets/siraj-logo-paper.png'
};
function getThemeLogoSrc(themeKey) {
    return THEME_LOGO_MAP[themeKey] || THEME_LOGO_MAP['lapis-dark'];
}
function syncThemeLogos(themeKey, scopeEl) {
    const src = getThemeLogoSrc(themeKey || document.documentElement.getAttribute('data-theme'));
    if (scopeEl) {
        scopeEl.querySelectorAll('.pv-header-logo img').forEach(function (img) {
            if (img.getAttribute('src') !== src) img.setAttribute('src', src);
        });
        return;
    }
    const sel = '.splash-logo img, #lockBrandImg, .ai-ws-brand-emblem img, .gh-siraj-logo, .brand-logo-wrap img';
    document.querySelectorAll(sel).forEach(function (img) {
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    });
}

function applySettingsToUI(s) {
    const t = s || settings;
    try {
        var savedImg = localStorage.getItem(PROFILE_IMG_KEY);
        if (savedImg) t.profileImage = savedImg;
    } catch (e) {}
    loadFontIfNeeded(t.fontFamily || 'dastkhat');
    const safeColor = (t.themeColor === 'siraj') ? 'siraj' : 'navy';
    const safeMode = ['dark', 'light', 'midnight'].includes(t.themeMode) ? t.themeMode : 'dark';
    const safeNavPos = 'bottom';
    const safeRadius = Math.max(8, Math.min(26, parseInt(t.bubbleRadius, 10) || 20));
    const themeMap = {
        'dark-navy': 'lapis-dark',
        'midnight-navy': 'lapis-dark',
        'dark-siraj': 'carbon',
        'midnight-siraj': 'carbon',
        'light-navy': 'lapis-light',
        'light-siraj': 'paper'
    };
    const themeKey = themeMap[safeMode + '-' + safeColor] || 'lapis-dark';
    document.documentElement.setAttribute('data-theme', themeKey);
    syncThemeLogos(themeKey);
    var pvZone = document.getElementById('previewZone');
    if (pvZone && !document.getElementById('settingsModal')?.classList.contains('open')) {
        syncThemeLogos(themeKey, pvZone);
    }
    document.documentElement.setAttribute('data-bubble-shape', 'modern');
    document.documentElement.style.setProperty('--bubble-radius', safeRadius + 'px');
    document.documentElement.setAttribute('data-anim', t.animation || 'normal');
    document.documentElement.setAttribute('data-pattern', t.pattern || 'boteh');
    document.documentElement.setAttribute('data-input-style', t.inputStyle || 'solid');
    document.documentElement.setAttribute('data-header-style', t.headerStyle || 'glass');
    document.documentElement.setAttribute('data-element-style', t.elementStyle || 'solid');
    document.documentElement.setAttribute('data-font', t.fontFamily || 'dastkhat');
    document.documentElement.setAttribute('data-lang', t.uiLang || 'fa');
    document.documentElement.setAttribute('data-nav-position', safeNavPos);
    document.documentElement.setAttribute('data-nav-style', t.navStyle || 'default');
    const navRowEl = document.getElementById('navRow');
    if (navRowEl) {
        const wantCollapsed = !!t.navStartCollapsed;
        navRowEl.classList.toggle('collapsed', wantCollapsed);
        navRowEl.classList.toggle('pinned', !wantCollapsed);
        isNavPinned = !wantCollapsed;
        try {
            localStorage.setItem(NAV_KEY, wantCollapsed ? '1' : '0');
            localStorage.setItem(PIN_KEY, wantCollapsed ? '0' : '1');
        } catch (_) {}
    }
    document.documentElement.style.setProperty('--font-size-base', t.fontSize);
    document.documentElement.style.setProperty('--nav-shadow', computeNavShadow(t.navShadowLevel || 0));
    applyBodyBackground(t);
    renderDropdown('dialectDD', APP_CONFIG.dialects, t.dialect, 'dialect');
    renderModelsDropdown();
    syncThinkingPillUI(t);
    if (typeof syncAllAiUi === 'function') syncAllAiUi();
    if (typeof syncAiToolsUI === 'function') syncAiToolsUI(t);
    if (typeof syncGlobalHeader === 'function') syncGlobalHeader(currentView, true);
    applyPattern(document.getElementById('patternLayer'), t.pattern, t.patternColor1, t.patternColor2, t.patternPerCorner, t.patternSize, t.patternPosition, t.patternOpacity);
       /* ★ بعد از هر تنظیم، آواتارها رو رفرش کن */
    try {
        var savedImg = localStorage.getItem(PROFILE_IMG_KEY);
        if (savedImg) {
            t.profileImage = savedImg;
            document.querySelectorAll('.main-top-avatar img').forEach(function(img){ img.src = savedImg; });
        }
    } catch (e) {}
    var vb = document.getElementById('versionBadge');
    if (vb) vb.textContent = 'v' + (t.appVersion || '1.0');
    resetInactivityTimer();
    setTimeout(() => { if (typeof window.updateNavSlider === 'function') window.updateNavSlider(false); }, 100);
    setTimeout(() => { if (typeof window.updateNavSlider === 'function') window.updateNavSlider(true); }, 340);
    }
/* ═══════════════════════════════════════════════════════════════
   DROPDOWNS
   ═══════════════════════════════════════════════════════════════ */
function renderDropdown(id, items, value, key) {
    const el = document.getElementById(id); if (!el) return;
    const cur = items.find(i => i.id === value) || items[0];
    el.innerHTML =
        '<div class="dd-trigger" onclick="toggleDropdown(\'' + id + '\', event)">' +
            (cur.icon ? '<svg class="dd-icon" viewBox="0 0 24 24">' + cur.icon + '</svg>' : '') +
            '<span>' + escapeHtml(cur.name) + '</span>' +
            '<span class="dd-arrow"></span>' +
        '</div>' +
        '<div class="dd-panel">' +
            items.map(it =>
                '<div class="dd-item' + (it.id === value ? ' active' : '') + '" onclick="selectDropdown(\'' + id + '\',\'' + it.id + '\',\'' + key + '\', event)">' +
                    (it.icon ? '<svg class="dd-item-icon" viewBox="0 0 24 24">' + it.icon + '</svg>' : '') +
                    '<span>' + escapeHtml(it.name) + '</span>' +
                '</div>'
            ).join('') +
        '</div>';
}

function toggleDropdown(id, e) {
    e.stopPropagation();
    const el = document.getElementById(id);
    if (!el) return;
    const wasOpen = el.classList.contains('open');
    document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
    if (!wasOpen) el.classList.add('open');
}

function selectDropdown(id, value, key, e) {
    e.stopPropagation();
    settings[key] = value;
    saveSettings();
    applySettingsToUI();
    document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
    renderDropdown(id, APP_CONFIG.dialects, value, key);
}

var MODEL_ICONS = {
    hakim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L3 6v6c0 5 3.8 9.4 9 10 5.2-.6 9-5 9-10V6l-9-4z"/><path d="M9 12l2 2 4-4"/></svg>',
    adib: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/><path d="M18 14l3 3-3 3"/></svg>',
    'siraj-yar': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>'
};

var SI_ICONS = {
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    bookOpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    books: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h6M9 11h4"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/><path d="m15 5 4 4"/></svg>',
    graduation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.5 2.5 3 6 3s6-1.5 6-3v-5"/></svg>',
    library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>'
};
window.SI_ICONS = SI_ICONS;

function renderModelsDropdown() {
    var el = document.getElementById('modelDD');
    if (!el) return;
    var cur = getCurrentModelConfig();
    el.innerHTML =
        '<div class="dd-trigger model-dd-trigger" onclick="toggleDropdown(\'modelDD\', event)" title="' + escapeHtml(cur.desc) + '" style="color:' + cur.color + '">' +
            (MODEL_ICONS[cur.id] || '') +
            '<span>' + escapeHtml(cur.name) + '</span>' +
            '<span class="dd-arrow"></span>' +
        '</div>' +
        '<div class="dd-panel model-dd-panel">' +
            APP_CONFIG.models.map(function (m) {
                return '<div class="dd-item model-dd-item' + (m.id === cur.id ? ' active' : '') + '" data-model="' + m.id + '" onclick="selectModel(\'' + m.id + '\', event)">' +
                    '<div class="mdd-head">' +
                        '<span class="mdd-dot" style="background:' + m.color + '"></span>' +
                        '<span class="mdd-ico" style="color:' + m.color + '">' + (MODEL_ICONS[m.id] || '') + '</span>' +
                        '<span class="mdd-name">' + escapeHtml(m.name) + '</span>' +
                    '</div>' +
                    '<div class="mdd-desc">' + escapeHtml(m.desc) + '</div>' +
                '</div>';
            }).join('') +
        '</div>';
}

window.selectModel = function (id, e) {
    if (e) e.stopPropagation();
    settings.selectedModel = id;
    saveSettings();
    renderModelsDropdown();
    if (typeof syncAllAiUi === 'function') syncAllAiUi();
    document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
    var m = APP_CONFIG.models.find(function (x) { return x.id === id; });
    if (m && window.toast) window.toast('مدل ' + m.emoji + ' ' + m.name + ' فعال شد', 'success');
};

document.addEventListener('click', e => {
    if (!e.target.closest('.dropdown')) document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
    if (!e.target.closest('#thinkingSelector')) {
        const ts = document.getElementById('thinkingSelector');
        if (ts) ts.classList.remove('open');
    }
    if (!e.target.closest('#studyThinkingSelector')) {
        const sts = document.getElementById('studyThinkingSelector');
        if (sts) sts.classList.remove('open');
    }
    if (!e.target.closest('#ghProfileIsland')) {
        closeProfileMenu();
    }
    if (!e.target.closest('.msg-wrap.me')) document.querySelectorAll('.msg-wrap.me.selected').forEach(w => w.classList.remove('selected'));
});

window.toggleProfileMenu = function (e) {
    if (e) e.stopPropagation();
    const p = document.getElementById('profileMenuPanel');
    if (!p) return;
    const notif = document.getElementById('notifPanel');
    if (notif && notif.classList.contains('open')) notif.classList.remove('open');
    p.classList.toggle('open');
};
window.pmShowNotifs = function (show) {
    const p = document.getElementById('profileMenuPanel');
    if (!p) return;
    p.classList.toggle('show-notifs', !!show);
    if (show && typeof window.__renderPmNotifs === 'function') {
        window.__renderPmNotifs();
    }
};
window.closeProfileMenu = function () {
    const p = document.getElementById('profileMenuPanel');
    if (p) {
        p.classList.remove('open');
        setTimeout(() => { if (!p.classList.contains('open')) p.classList.remove('show-notifs'); }, 280);
    }
};
window.handleSubscriptionClick = function () {
    closeProfileMenu();
    toast('طرح‌های اشتراک سراج به‌زودی فعال می‌شوند ✨', 'info');
};

/* ═══════════════════════════════════════════════════════════════
   PANEL
   ═══════════════════════════════════════════════════════════════ */
function togglePanel(force) {
    const panel = document.getElementById('sidePanel');
    if (!panel) return;
    const next = typeof force === 'boolean' ? force : !panel.classList.contains('minimized');
    panel.classList.toggle('minimized', next);
    if (document.body) {
        document.body.classList.toggle('panel-collapsed', next);
    }
    const btn = document.getElementById('btnPanelCollapse');
    if (btn) {
        const label = next ? 'باز کردن پنل (Ctrl+\\)' : 'بستن پنل (Ctrl+\\)';
        btn.title = label;
        btn.setAttribute('aria-label', next ? 'باز کردن پنل' : 'بستن پنل');
    }
}
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === '\\') {
        if (document.body && !document.body.classList.contains('negah-view-active')) {
            e.preventDefault();
            togglePanel();
        }
    }
});

/* ═══════════════════════════════════════════════════════════════
   NAV COLLAPSE
   ═══════════════════════════════════════════════════════════════ */
function toggleNavCollapse() {
    const row = document.getElementById('navRow');
    const isCollapsed = row.classList.contains('collapsed');
    if (isNavPinned) {
        isNavPinned = false;
        row.classList.remove('pinned');
        row.classList.add('collapsed');
        localStorage.setItem(PIN_KEY, '0');
        localStorage.setItem(NAV_KEY, '1');
    } else if (isCollapsed) {
        isNavPinned = true;
        row.classList.remove('collapsed');
        row.classList.add('pinned');
        localStorage.setItem(PIN_KEY, '1');
        localStorage.setItem(NAV_KEY, '0');
    } else {
        isNavPinned = true;
        row.classList.add('pinned');
        localStorage.setItem(PIN_KEY, '1');
        localStorage.setItem(NAV_KEY, '0');
    }
    const btn = document.querySelector('.nav-collapse-tab');
    if (btn) { btn.classList.add('pop'); setTimeout(() => btn.classList.remove('pop'), 600); }
    setTimeout(() => { if (typeof window.updateNavSlider === 'function') window.updateNavSlider(true); }, 500);
}
function initNavState() {
    if (localStorage.getItem(NAV_KEY) === '1') document.getElementById('navRow').classList.add('collapsed');
    if (localStorage.getItem(PIN_KEY) === '1') {
        isNavPinned = true;
        document.getElementById('navRow').classList.remove('collapsed');
        document.getElementById('navRow').classList.add('pinned');
    }
}

function updateNavSlider(animate) {
    if (typeof window.__moveNavSlider === 'function') {
        window.__moveNavSlider();
        return;
    }
    const slider = document.getElementById('navSlider');
    const active = document.querySelector('.bottom-nav-btn.active');
    if (!slider || !active) return;
    if (active.classList.contains('nav-btn-chat')) { slider.style.opacity = '0'; return; }
    const nav = document.getElementById('bottomNav');
    const navRect = nav.getBoundingClientRect();
    const btnRect = active.getBoundingClientRect();
    if (animate === false) { slider.style.transition = 'none'; }
    const x = (btnRect.left - navRect.left);
    const y = (btnRect.top - navRect.top);
    slider.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
    slider.style.width = btnRect.width + 'px';
    slider.style.height = btnRect.height + 'px';
    slider.style.opacity = '1';
    if (animate === false) { void slider.offsetWidth; slider.style.transition = ''; }
}

/* ═══════════════════════════════════════════════════════════════
   VIEW SWITCH
   ═══════════════════════════════════════════════════════════════ */
const GLOBAL_HEADER_META = {
    chat: {
        title: '<span class="small-word">هوشواره</span> <span class="accent-word">سراج</span>',
        sub: 'نما · داشبورد هوشمند یادگیری',
        icon: '<img src="siraj-logo.png" alt="سراج" onerror="this.style.opacity=0.15">'
    },
    live: {
        title: 'توان',
        sub: 'پنج مهارت اصلی یادگیری زبان عربی و هم‌سخن',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v18"/><path d="M8 7v10"/><path d="M16 7v10"/><path d="M4 10v4"/><path d="M20 10v4"/></svg>'
    },
    planner: {
        title: 'برنامه سراج',
        sub: 'برنامه هوشمند تطبیقی و کارنامه یادگیری',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M9 16l2 2 4-4"/></svg>'
    },
    blog: {
        title: 'مقالات سراج',
        sub: 'یادداشت‌ها، تحلیل‌ها و مقالات عربی',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h6"/></svg>'
    },
    videos: {
        title: 'دیوان سراج',
        sub: 'پرسش و پاسخ، هم‌اندیشی و تبادل تجربه',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5V5a2 2 0 0 1 2-2h9l5 5v11.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M14 3v5h5"/><path d="M8 12h8"/><path d="M8 16h6"/></svg>'
    },
    tools: {
        title: 'ابزارک سراج',
        sub: 'ابزارهای سریع و تخصصی زبان عربی',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.21 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/></svg>'
    }
};

function syncGlobalHeader(view, instant) {
    // تیتر اصلی هدر همیشه ثابت «هوشواره سراج» باقی می‌ماند تا کاربر دچار گمراهی نشود
    const emb = document.getElementById('ghEmblem');
    const titleEl = document.getElementById('ghTitle');
    const subEl = document.getElementById('ghSub');
    if (emb && !emb.querySelector('img')) {
        emb.innerHTML = '<img src="siraj-logo.png" alt="سراج" onerror="this.style.opacity=0.15">';
    }
    if (titleEl && titleEl.dataset.lockedTitle !== '1') {
        titleEl.innerHTML = '<span class="small-word">هوشواره</span> <span class="accent-word">سراج</span>';
        titleEl.dataset.lockedTitle = '1';
    }
    const activeView = view || currentView || 'chat';
    if (subEl) {
        const subMap = {
            planner: 'برنامه و مطالعه',
            live: 'توان و هم‌سخن',
            chat: 'دستیار هوشمند زبان، پژوهش و یادگیری'
        };
        subEl.textContent = subMap[activeView] || 'دستیار هوشمند زبان، پژوهش و یادگیری';
    }
    // آیکون هدر پنل سمت راست را دقیقاً مطابق آیکون همان صفحه در منو هماهنگ کن
    const panelMark = document.querySelector('#sidePanel .panel-header .brand-mark');
    if (panelMark) {
        const navSvg = document.querySelector('#bottomNav .bottom-nav-btn[data-view="' + activeView + '"] svg');
        if (navSvg) {
            panelMark.innerHTML = navSvg.outerHTML;
        }
    }
}

const NAV_VIEW_ORDER = ['planner', 'chat', 'live'];

function switchView(view) {
    refreshAllAvatars();     setTimeout(refreshAllAvatars, 50);
    var prevView = currentView;
    currentView = view;
    if (document.body) {
        document.body.classList.toggle('negah-view-active', view === 'chat');
    }
    syncGlobalHeader(view, false);

    // Trigger Telegram-style GROW IN on target pill & GROW OUT on leaving pill
    document.querySelectorAll('#bottomNav .bottom-nav-btn').forEach(b => {
        if (b.dataset.view === view) {
            clearTimeout(b.__tgLeaveTimer);
            b.classList.remove('tg-leaving');
            b.classList.add('active');
        } else if (b.classList.contains('active')) {
            b.classList.remove('active');
            b.classList.add('tg-leaving');
            clearTimeout(b.__tgLeaveTimer);
            b.__tgLeaveTimer = setTimeout(() => b.classList.remove('tg-leaving'), 350);
        } else {
            b.classList.remove('active');
        }
    });

    // Minimal directional page transition matching RTL bottom-nav order
    clearTimeout(window.__viewSlideTimer);
    document.querySelectorAll('.view').forEach(v => {
        v.classList.remove('active', 'leaving', 'view-out-left', 'view-out-right', 'view-in-from-left', 'view-in-from-right');
    });
    const oldEl = prevView && prevView !== view ? document.getElementById('view-' + prevView) : null;
    const target = document.getElementById('view-' + view);
    const oldIdx = NAV_VIEW_ORDER.indexOf(prevView);
    const newIdx = NAV_VIEW_ORDER.indexOf(view);
    if (oldEl && target && oldIdx !== -1 && newIdx !== -1) {
        const goingLeft = newIdx > oldIdx;
        const outClass = goingLeft ? 'view-out-right' : 'view-out-left';
        const inClass = goingLeft ? 'view-in-from-left' : 'view-in-from-right';
        oldEl.classList.add('leaving', outClass);
        target.classList.add('active', inClass);
        window.__viewSlideTimer = setTimeout(() => {
            oldEl.classList.remove('leaving', outClass);
            target.classList.remove(inClass);
        }, 460);
    } else if (target) {
        target.classList.add('active');
    }
    if (view === 'chat') {
        if (prevView === 'chat' && getAiStage() !== 'island') {
            setAiStage('island');
        }
        renderPanelForChat();
    }
    else if (view === 'live') renderPanelForLive();
    else if (view === 'planner') renderPanelForPlanner();
    else if (view === 'blog') renderPanelForBlog();
    else if (view === 'videos') renderPanelForVideos();
    else if (view === 'tools') renderPanelForTools();
    if (view === 'live' && typeof window.renderLivePage === 'function') window.renderLivePage();
    if (view === 'planner') renderPlanner();
    if (view === 'blog') renderBlog();
    if (view === 'videos') renderCommunity();
    if (view === 'tools') renderTools();
    if (view === 'chat') {
        const box = document.getElementById('box');
        if (box) box.scrollTop = box.scrollHeight;
        if (typeof renderNegahBento === 'function') renderNegahBento();
    } else if (prevView && prevView !== view) {
        const pc = document.getElementById('panelContent');
        if (pc) {
            pc.classList.remove('panel-swap-in');
            void pc.offsetWidth;
            pc.classList.add('panel-swap-in');
            clearTimeout(window.__panelSwapTimer);
            window.__panelSwapTimer = setTimeout(() => pc.classList.remove('panel-swap-in'), 300);
        }
    }
    requestAnimationFrame(() => setTimeout(() => {
        if (typeof window.updateNavSlider === 'function') window.updateNavSlider(true);
    }, 10));
    setTimeout(() => {
        if (typeof window.updateNavSlider === 'function') window.updateNavSlider(true);
    }, 180);
    setTimeout(() => {
        if (typeof window.updateNavSlider === 'function') window.updateNavSlider(true);
    }, 300);
}

function getAiStage() {
    const app = document.getElementById('appContainer');
    return (app && app.getAttribute('data-ai-stage')) || 'island';
}
window.getAiStage = getAiStage;

function isMobileAiViewport() {
    return window.matchMedia ? window.matchMedia('(max-width: 760px)').matches : window.innerWidth <= 760;
}

function setAiStage(stage) {
    const valid = ['island', 'docked', 'fullscreen'].includes(stage) ? stage : 'island';
    const app = document.getElementById('appContainer');
    const ws = document.getElementById('aiWorkspace');
    const sb = document.getElementById('aiFsSidebar');
    const prev = getAiStage();
    const skipGenie = !!window.__adiSkipGenie;
    window.__adiSkipGenie = false;
    if (sb && valid !== 'fullscreen') sb.classList.remove('mobile-open');
    if (prev !== valid && typeof window.closeAiDockedHistory === 'function') window.closeAiDockedHistory();

    const mainChat = document.getElementById('mainChat');
    const isMobile = isMobileAiViewport();
    const morphingStage = !!(ws && prev !== valid && prev !== 'island' && valid !== 'island');

    if (prev === 'fullscreen' && valid === 'docked' && document.body && !isMobile && !window.__aiUiCleanFs) {
        const veil = document.createElement('div');
        veil.className = 'ai-fs-exit-veil';
        document.body.appendChild(veil);
        const rmVeil = () => { if (veil.parentNode) veil.parentNode.removeChild(veil); };
        if (veil.animate) {
            const vAnim = veil.animate([
                { opacity: 0.92, transform: 'scale(1)' },
                { opacity: 0, transform: 'translateX(26px) scale(0.965)' }
            ], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
            vAnim.onfinish = rmVeil;
            setTimeout(rmVeil, 320);
        } else {
            setTimeout(rmVeil, 240);
        }
    }

    if (prev !== valid && valid === 'island' && ws && ws.animate && !skipGenie && !isMobile && !window.__aiUiCssSlide) {
        const exitRect = ws.getBoundingClientRect();
        if (exitRect.width > 120) {
            const ghost = ws.cloneNode(true);
            ghost.removeAttribute('id');
            ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
            ghost.className = 'ai-ws-exit-ghost';
            ghost.style.left = exitRect.left + 'px';
            ghost.style.top = exitRect.top + 'px';
            ghost.style.width = exitRect.width + 'px';
            ghost.style.height = exitRect.height + 'px';
            document.body.appendChild(ghost);
            const exAnim = ghost.animate([
                { transform: 'translateX(0px)', opacity: 1 },
                { transform: 'translateX(44px)', opacity: 0 }
            ], { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' });
            const rmExit = () => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); };
            exAnim.onfinish = rmExit;
            setTimeout(rmExit, 480);
        }
    }

    if (window.__aiWsFlip && window.__aiWsFlip.cancel) {
        try { window.__aiWsFlip.cancel(); } catch (_) {}
        window.__aiWsFlip = null;
    }

    if (morphingStage && ws) {
        ws.classList.add('ai-stage-snap');
        ws.classList.remove('ai-fs-minimal-in', 'ai-dock-minimal-in');
        if (mainChat) mainChat.classList.remove('ai-main-minimal-in');
    }

    if (app) app.setAttribute('data-ai-stage', valid);
    document.documentElement.setAttribute('data-ai-stage', valid);
    if (ws) ws.setAttribute('data-stage', valid);

    if (morphingStage && ws) {
        void ws.offsetWidth;
        ws.classList.remove('ai-stage-snap');
        const cls = valid === 'fullscreen' ? 'ai-fs-minimal-in' : 'ai-dock-minimal-in';
        ws.classList.add(cls);
        if (valid === 'docked' && mainChat) mainChat.classList.add('ai-main-minimal-in');
        clearTimeout(window.__aiWsMinT);
        window.__aiWsMinT = setTimeout(() => {
            ws.classList.remove('ai-fs-minimal-in', 'ai-dock-minimal-in');
            if (mainChat) mainChat.classList.remove('ai-main-minimal-in');
        }, 380);
    }

    if (valid !== 'island') {
        renderHistory();
        if (typeof syncAllAiUi === 'function') syncAllAiUi();
        const box = document.getElementById('box');
        if (box) setTimeout(() => { box.scrollTop = box.scrollHeight; }, 140);
        const qEl = document.getElementById('q');
        if (qEl) {
            if (typeof handleInput === 'function') {
                setTimeout(handleInput, 260);
                setTimeout(handleInput, 620);
            }
            if (!isMobile && document.activeElement !== qEl) {
                setTimeout(() => { try { qEl.focus(); } catch (_) {} }, 240);
            }
        }
    }
}
window.setAiStage = setAiStage;

window.toggleAiFullscreen = function () {
    if (isMobileAiViewport()) {
        setAiStage(getAiStage() === 'fullscreen' ? 'island' : 'fullscreen');
        return;
    }
    setAiStage(getAiStage() === 'fullscreen' ? 'docked' : 'fullscreen');
};

window.minimizeAiToIsland = function () {
    setAiStage('island');
};

window.toggleAiFsSidebarMobile = function (ev) {
    if (ev) ev.stopPropagation();
    const sb = document.getElementById('aiFsSidebar');
    if (sb) sb.classList.toggle('mobile-open');
};

window.closeAiDockedHistory = function () {
    const ws = document.getElementById('aiWorkspace');
    const btn = document.getElementById('aiDockedHistoryBtn');
    const sb = document.getElementById('aiFsSidebar');
    if (ws) ws.classList.remove('history-open');
    if (sb) sb.classList.remove('mobile-open');
    if (btn) {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
    }
};

window.toggleAiDockedHistory = function (ev) {
    if (ev) ev.stopPropagation();
    const ws = document.getElementById('aiWorkspace');
    const btn = document.getElementById('aiDockedHistoryBtn');
    if (!ws) return;
    if (getAiStage() === 'fullscreen') {
        window.toggleAiFsSidebarMobile(ev);
        return;
    }
    const willOpen = !ws.classList.contains('history-open');
    ws.classList.toggle('history-open', willOpen);
    if (btn) {
        btn.classList.toggle('active', willOpen);
        btn.setAttribute('aria-pressed', willOpen ? 'true' : 'false');
    }
    if (willOpen) renderHistory();
};

window.openMobileAiSheet = function (ev) {
    if (ev) ev.stopPropagation();
    setAiStage('docked');
};

window.handleDynamicIslandClick = function (ev) {
    if (ev) ev.stopPropagation();
    const di = document.getElementById('aiDynamicIsland');
    if (!di) return;
    if (di.classList.contains('adi-answering') || di.classList.contains('adi-answer-out')) return;
    if (!di.classList.contains('expanded')) {
        clearTimeout(window.__adiCloseT);
        di.classList.remove('adi-closing', 'adi-just-closed');
        if (typeof window.adiPillTypeStop === 'function') window.adiPillTypeStop(false);
        di.classList.add('expanded');
        if (typeof window.adiShowFastTip === 'function') window.adiShowFastTip();
        if (typeof syncAllAiUi === 'function') syncAllAiUi();
        if (typeof window.adiRenderFileChip === 'function') window.adiRenderFileChip();
        if (typeof window.adiSyncMorphBtn === 'function') window.adiSyncMorphBtn();
        setTimeout(() => {
            const inp = document.getElementById('aiIslandInput');
            if (inp) { try { inp.focus(); } catch (_) {} }
        }, 120);
    }
};

window.adiShowFastTip = function () {
    if (!window.matchMedia || !window.matchMedia('(max-width: 760px)').matches) return;
    const KEY = 'siraj_adi_fast_tip_v1';
    let seen = false;
    try { seen = localStorage.getItem(KEY) === '1'; } catch (_) {}
    if (seen) return;
    const tip = document.getElementById('adiFastTip');
    if (!tip) return;
    try { localStorage.setItem(KEY, '1'); } catch (_) {}
    tip.classList.add('show');
    clearTimeout(window.__adiFastTipT);
    window.__adiFastTipT = setTimeout(function () { tip.classList.remove('show'); }, 5600);
};

/* ── Mobile: hold the "نما" nav button to open the top AI island + keyboard ── */
(function initNamaHoldAi() {
    const HINT_KEY = 'siraj_nama_hold_hint_v1';
    let boundBtn = null, timer = null, fired = false, startX = 0, startY = 0;
    function isMobile() {
        return window.matchMedia ? window.matchMedia('(max-width: 760px)').matches : window.innerWidth <= 760;
    }
    function hintSeen() {
        try { return localStorage.getItem(HINT_KEY) === '1'; } catch (_) { return false; }
    }
    function setHint(on) {
        if (!document.body) return;
        document.body.classList.toggle('nav-hold-hint-on', !!on && isMobile() && !hintSeen());
    }
    function clearPress() {
        clearTimeout(timer);
        timer = null;
        if (boundBtn) boundBtn.classList.remove('nav-hold-pending', 'nav-hold-pressing');
    }
    function fireHold() {
        fired = true;
        clearTimeout(timer);
        timer = null;
        if (boundBtn) {
            boundBtn.classList.remove('nav-hold-pending');
            boundBtn.classList.add('nav-hold-pressing');
        }
        try { if (navigator.vibrate) navigator.vibrate(14); } catch (_) {}
        try { localStorage.setItem(HINT_KEY, '1'); } catch (_) {}
        setHint(false);
        setAiStage('island');
        if (window.__aiUiSpringEngine && typeof window.adiExpandForHold === 'function') {
            window.adiExpandForHold();
            return;
        }
        const di = document.getElementById('aiDynamicIsland');
        if (!di) return;
        clearTimeout(window.__adiCloseT);
        if (di.classList.contains('adi-answering') && typeof adiResetAnswer === 'function') adiResetAnswer();
        if (typeof window.adiPillTypeStop === 'function') window.adiPillTypeStop(false);
        di.classList.remove('adi-closing', 'adi-just-closed', 'adi-answering', 'adi-prominent', 'adi-answer-out', 'adi-done', 'ai-busy', 'ai-waiting');
        di.classList.add('expanded');
        if (typeof window.adiShowFastTip === 'function') window.adiShowFastTip();
        if (typeof syncAllAiUi === 'function') syncAllAiUi();
        if (typeof window.adiRenderFileChip === 'function') window.adiRenderFileChip();
        if (typeof window.adiSyncMorphBtn === 'function') window.adiSyncMorphBtn();
        const inp = document.getElementById('aiIslandInput');
        if (inp) { try { inp.focus({ preventScroll: true }); } catch (_) { try { inp.focus(); } catch (_) {} } }
        setTimeout(function () {
            const inp2 = document.getElementById('aiIslandInput');
            if (inp2 && document.activeElement !== inp2) {
                try { inp2.focus({ preventScroll: true }); } catch (_) { try { inp2.focus(); } catch (_) {} }
            }
        }, 160);
    }
    function onDown(e) {
        if (!isMobile()) return;
        if (e.button !== undefined && e.button !== 0) return;
        fired = false;
        startX = e.clientX || 0;
        startY = e.clientY || 0;
        clearPress();
        if (boundBtn) boundBtn.classList.add('nav-hold-pending');
        timer = setTimeout(fireHold, 360);
    }
    function onMove(e) {
        if (!timer) return;
        if (Math.abs((e.clientX || 0) - startX) > 12 || Math.abs((e.clientY || 0) - startY) > 12) clearPress();
    }
    function onUp() { clearPress(); }
    function bind() {
        const btn = document.querySelector('#bottomNav .bottom-nav-btn.nav-btn-chat');
        if (btn && btn !== boundBtn) {
            boundBtn = btn;
            btn.addEventListener('pointerdown', onDown);
            btn.addEventListener('pointermove', onMove);
            btn.addEventListener('pointerup', onUp);
            btn.addEventListener('pointercancel', onUp);
            btn.addEventListener('pointerleave', onUp);
            btn.addEventListener('contextmenu', function (e) {
                if (timer || fired) { e.preventDefault(); e.stopPropagation(); }
            });
            btn.addEventListener('click', function (e) {
                if (fired) {
                    fired = false;
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();
                }
            }, true);
        }
        setHint(true);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
    else bind();
    setTimeout(bind, 700);
    setTimeout(bind, 2000);
    window.addEventListener('resize', function () {
        if (document.body) document.body.classList.toggle('nav-hold-hint-on', isMobile() && !hintSeen());
    });
})();

function initMobileAiSheetDrag() {
    if (window.__mobileAiDragBound || document.querySelector('script[src*="ai-ui.js"]')) return;
    const ws = document.getElementById('aiWorkspace');
    const handle = document.getElementById('aiMobileDragHandle');
    const header = document.getElementById('aiWsHeader');
    if (!ws || (!handle && !header)) return;
    window.__mobileAiDragBound = true;

    let activeId = null;
    let startY = 0;
    let startT = 0;
    let startStage = 'docked';
    let startRect = null;
    let lastDy = 0;

    function clearDragStyles() {
        ws.classList.remove('ai-dragging');
        ['height', 'bottom', 'border-radius', 'transform', 'opacity'].forEach(p => ws.style.removeProperty(p));
    }

    function onStart(e) {
        if (!isMobileAiViewport()) return;
        const st = getAiStage();
        if (st === 'island') return;
        if (e.target && e.target.closest('button, a, input, textarea, select')) return;
        if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
        activeId = e.pointerId;
        startY = e.clientY;
        startT = Date.now();
        startStage = st;
        startRect = ws.getBoundingClientRect();
        lastDy = 0;
        ws.classList.add('ai-dragging');
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    }

    function onMove(e) {
        if (activeId === null || e.pointerId !== activeId || !startRect) return;
        const dy = e.clientY - startY;
        lastDy = dy;
        if (startStage === 'docked') {
            if (dy < 0) {
                const maxExpand = Math.max(40, window.innerHeight - startRect.height);
                const up = Math.min(maxExpand, -dy);
                const progress = Math.min(1, up / maxExpand);
                const rTop = Math.round(26 * (1 - progress));
                ws.style.removeProperty('transform');
                ws.style.removeProperty('opacity');
                ws.style.setProperty('bottom', '0px', 'important');
                ws.style.setProperty('height', Math.round(startRect.height + up) + 'px', 'important');
                ws.style.setProperty('border-radius', rTop + 'px ' + rTop + 'px 0 0', 'important');
            } else {
                ws.style.removeProperty('height');
                ws.style.removeProperty('bottom');
                ws.style.removeProperty('border-radius');
                ws.style.setProperty('transform', 'translateY(' + Math.round(dy) + 'px)', 'important');
                ws.style.setProperty('opacity', String(Math.max(0.45, 1 - dy / 280).toFixed(2)), 'important');
            }
        } else if (startStage === 'fullscreen' && dy > 0) {
            const sc = Math.max(0.95, 1 - dy / 2800).toFixed(3);
            ws.style.setProperty('transform', 'translateY(' + Math.round(dy * 0.78) + 'px) scale(' + sc + ')', 'important');
            ws.style.setProperty('border-radius', Math.min(26, Math.round(dy * 0.18)) + 'px', 'important');
        }
    }

    function onEnd(e) {
        if (activeId === null || e.pointerId !== activeId) return;
        const dy = lastDy;
        const dt = Math.max(1, Date.now() - startT);
        const vel = dy / dt;
        activeId = null;
        startRect = null;
        clearDragStyles();

        if (startStage === 'docked') {
            if (dy < -42 || (dy < -18 && vel < -0.26)) {
                setAiStage('fullscreen');
            } else if (dy > 76 || (dy > 32 && vel > 0.35)) {
                minimizeAiToIsland();
            }
        } else if (startStage === 'fullscreen') {
            if (dy > 64 || (dy > 28 && vel > 0.3)) {
                setAiStage('docked');
            }
        }
    }

    [handle, header].forEach(el => {
        if (!el) return;
        el.addEventListener('pointerdown', onStart);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onEnd);
        el.addEventListener('pointercancel', onEnd);
    });
}
window.initMobileAiSheetDrag = initMobileAiSheetDrag;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileAiSheetDrag);
} else {
    initMobileAiSheetDrag();
}

window.collapseDynamicIsland = function (skipPillStart) {
    const di = document.getElementById('aiDynamicIsland');
    const morph = document.getElementById('adiMorphBtn');
    if (morph) morph.classList.remove('has-text');
    window.closeAllPlusMenus();
    const tw = document.getElementById('adiThinkWrap');
    if (tw) tw.classList.remove('open');
    if (!di) return;
    if (typeof window.adiPillTypeStop === 'function') window.adiPillTypeStop(false);
    clearTimeout(window.__adiCloseT);
    if (!di.classList.contains('expanded') || di.classList.contains('adi-answering')) {
        di.classList.remove('expanded', 'adi-closing');
        return;
    }
    di.classList.remove('adi-just-closed');
    di.classList.add('adi-closing');
    window.__adiCloseT = setTimeout(function () {
        di.classList.remove('expanded', 'adi-closing');
        di.classList.add('adi-just-closed');
        setTimeout(function () { di.classList.remove('adi-just-closed'); }, 340);
        const inp = document.getElementById('aiIslandInput');
        if (inp) { inp.value = ''; inp.style.height = 'auto'; }
        if (!skipPillStart && typeof window.adiPillTypeStart === 'function') window.adiPillTypeStart();
    }, 220);
};

/* ═══════════════════════════════════════════════════════════════════
   AI ISLAND v5 — vertical drag pickers (Island + Composer), tour,
   2-beat thinking -> prominent streaming card, & smooth dock morph.
   ═══════════════════════════════════════════════════════════════════ */
const ADI_TOUR_KEY = 'siraj_adi_drag_tour_v1';
const ADI = { active: false, prominent: false, closing: false, done: false, startedAt: 0, prevBot: null, observer: null, poll: null, fallbackTimer: null };
let _adiTourStep = 0;
let _adiTourSource = 'island';

window.adiIslandInputChanged = function (el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(112, el.scrollHeight) + 'px';
    window.adiSyncMorphBtn();
};

window.adiSyncMorphBtn = function () {
    const el = document.getElementById('aiIslandInput');
    const btn = document.getElementById('adiMorphBtn');
    if (!btn) return;
    const hasContent = !!(el && el.value.trim()) || !!currentFile;
    btn.classList.toggle('has-text', hasContent);
    btn.title = hasContent ? 'ارسال پیام' : (_adiSpeechActive() ? 'توقف تبدیل ویس به متن' : 'تبدیل ویس به متن');
};

window.adiRenderFileChip = function (name, type) {
    const chip = document.getElementById('adiFileChip');
    const col = document.getElementById('adiInputCol');
    if (!chip) return;
    if (!currentFile) {
        chip.style.display = 'none';
        chip.innerHTML = '';
        if (col) col.classList.remove('has-file');
        window.adiSyncMorphBtn();
        return;
    }
    const label = escapeHtml(name || chip.dataset.fileName || (type === 'image' ? 'تصویر پیوست' : 'فایل پیوست'));
    if (name) chip.dataset.fileName = name;
    const isImg = (type || currentFileType) === 'image';
    chip.innerHTML = (isImg ? '<img src="' + currentFile + '" alt="">' : '') +
        '<span>' + label + '</span>' +
        '<button type="button" onclick="event.stopPropagation();removeFile()" title="حذف فایل">✕</button>';
    chip.style.display = 'flex';
    if (col) col.classList.add('has-file');
    window.adiSyncMorphBtn();
};

window.adiMorphAction = function (ev) {
    if (ev) ev.stopPropagation();
    const el = document.getElementById('aiIslandInput');
    const hasContent = !!(el && el.value.trim()) || !!currentFile;
    if (hasContent) window.sendFromDynamicIsland(ev);
    else window.toggleDynamicIslandVoice(ev);
};

const ADI_THINK_LEVELS = [
    { id: 'auto', name: 'خودکار' },
    { id: 'low', name: 'کم' },
    { id: 'medium', name: 'متوسط' },
    { id: 'high', name: 'زیاد' }
];
window.adiModelList = function () { return (APP_CONFIG && APP_CONFIG.models) || []; };
window.adiDialectList = function () { return (APP_CONFIG && APP_CONFIG.dialects) || []; };
window.adiThinkingList = function () { return ADI_THINK_LEVELS; };

window.adiCurrentModelIndex = function () {
    const list = window.adiModelList();
    const cur = settings.selectedModel || (list[0] && list[0].id);
    const i = list.findIndex(function (m) { return m.id === cur; });
    return i < 0 ? 0 : i;
};
window.adiCurrentDialectIndex = function () {
    const list = window.adiDialectList();
    const i = list.findIndex(function (d) { return d.id === settings.dialect; });
    return i < 0 ? 0 : i;
};
window.adiCurrentThinkingIndex = function () {
    const lvl = settings.thinkingLevel || (settings.thinking ? 'high' : 'auto');
    const i = ADI_THINK_LEVELS.findIndex(function (t) { return t.id === lvl; });
    return i < 0 ? 0 : i;
};

function renderDragDots(elId, count, activeIdx) {
    const el = document.getElementById(elId);
    if (!el) return;
    let html = '';
    for (let i = 0; i < count; i++) html += '<i class="' + (i === activeIdx ? 'on' : '') + '"></i>';
    el.innerHTML = html;
}

function syncAllAiUi() {
    const models = window.adiModelList();
    const thinks = window.adiThinkingList();
    const mi = window.adiCurrentModelIndex();
    const ti = window.adiCurrentThinkingIndex();
    const m = models[mi];
    const t = thinks[ti];

    if (m) {
        ['adiModelVal', 'composerModelVal', 'adiAnswerModel', 'aiWsModelPill'].forEach(function (id) {
            const el = document.getElementById(id);
            if (el) el.textContent = m.name;
        });
    }
    if (t) {
        ['adiThinkVal', 'composerThinkVal'].forEach(function (id) {
            const el = document.getElementById(id);
            if (el) el.textContent = t.name;
        });
    }
    renderDragDots('adiModelDots', models.length, mi);
    renderDragDots('composerModelDots', models.length, mi);
    renderDragDots('adiThinkDots', thinks.length, ti);
    renderDragDots('composerThinkDots', thinks.length, ti);
    window.adiSyncThinkingLabel();
}
window.syncAllAiUi = syncAllAiUi;
window.adiRenderCompactTray = syncAllAiUi;
window.renderPlusTrayPills = syncAllAiUi;

function adiSwapChipValue(el, text, dir) {
    if (!el) return;
    const outCls = dir > 0 ? 'reel-out-up' : 'reel-out-down';
    const inCls = dir > 0 ? 'reel-in-up' : 'reel-in-down';
    el.classList.remove('reel-out-up', 'reel-out-down', 'reel-in-up', 'reel-in-down');
    clearTimeout(el.__swapT);
    clearTimeout(el.__inT);
    void el.offsetWidth;
    el.classList.add(outCls);
    el.__swapT = setTimeout(function () {
        el.textContent = text;
        el.classList.remove(outCls);
        void el.offsetWidth;
        el.classList.add(inCls);
        el.__inT = setTimeout(function () {
            el.classList.remove(inCls);
        }, 240);
    }, 115);
}

window.adiStepPicker = function (kind, dir) {
    if (kind === 'model') {
        const list = window.adiModelList();
        if (!list.length) return;
        const i = ((window.adiCurrentModelIndex() + dir) % list.length + list.length) % list.length;
        settings.selectedModel = list[i].id;
        saveSettings();
        adiSwapChipValue(document.getElementById('adiModelVal'), list[i].name, dir);
        adiSwapChipValue(document.getElementById('composerModelVal'), list[i].name, dir);
        renderModelsDropdown();
        const pm = document.getElementById('aiWsModelPill');
        if (pm) pm.textContent = list[i].name;
        const am = document.getElementById('adiAnswerModel');
        if (am) am.textContent = list[i].name;
        renderDragDots('adiModelDots', list.length, i);
        renderDragDots('composerModelDots', list.length, i);
    } else if (kind === 'thinking') {
        const list = window.adiThinkingList();
        if (!list.length) return;
        const i = ((window.adiCurrentThinkingIndex() + dir) % list.length + list.length) % list.length;
        const lvl = list[i].id;
        settings.thinkingLevel = lvl;
        settings.thinking = (lvl === 'high');
        settings.quick = (lvl === 'low');
        saveSettings();
        adiSwapChipValue(document.getElementById('adiThinkVal'), list[i].name, dir);
        adiSwapChipValue(document.getElementById('composerThinkVal'), list[i].name, dir);
        adiSwapChipValue(document.getElementById('thinkingActiveLabel'), list[i].name, dir);
        const pill = document.getElementById('modePill');
        if (pill) pill.setAttribute('data-mode', lvl);
        document.querySelectorAll('#thinkingTray .tk-opt').forEach(function (btn) {
            btn.classList.toggle('active', btn.getAttribute('data-level') === lvl);
        });
        renderDragDots('adiThinkDots', list.length, i);
        renderDragDots('composerThinkDots', list.length, i);
    }
};

function adiBindDragChip(chip, kind, source, opts) {
    if (!chip || chip.dataset.dragBound) return;
    chip.dataset.dragBound = '1';
    const tapSteps = !(opts && opts.dragOnly);
    const STEP = 22;
    let dragging = false, startY = 0, acc = 0, movedSteps = 0;

    chip.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        dragging = true;
        acc = 0;
        movedSteps = 0;
        startY = e.clientY;
        chip.classList.add('dragging');
        try { chip.setPointerCapture(e.pointerId); } catch (_) {}
        if (tapSteps) e.preventDefault();
    });
    chip.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        acc += (e.clientY - startY);
        startY = e.clientY;
        while (acc <= -STEP) {
            acc += STEP;
            movedSteps++;
            window.adiStepPicker(kind, 1);
            if (source !== 'pill') window.adiTourAdvance(kind, source);
        }
        while (acc >= STEP) {
            acc -= STEP;
            movedSteps++;
            window.adiStepPicker(kind, -1);
            if (source !== 'pill') window.adiTourAdvance(kind, source);
        }
    });
    function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        chip.classList.remove('dragging');
        if (movedSteps > 0 && !tapSteps) {
            chip.dataset.justDragged = '1';
            setTimeout(function () { delete chip.dataset.justDragged; }, 120);
        }
        if (movedSteps === 0 && tapSteps && e && e.type === 'pointerup') {
            const rect = chip.getBoundingClientRect();
            const relY = e.clientY - rect.top;
            const dir = relY < rect.height * 0.45 ? 1 : -1;
            window.adiStepPicker(kind, dir);
            window.adiTourAdvance(kind, source);
        }
    }
    chip.addEventListener('pointerup', endDrag);
    chip.addEventListener('pointercancel', endDrag);
    chip.addEventListener('lostpointercapture', function () {
        dragging = false;
        chip.classList.remove('dragging');
    });
    let wheelLock = 0;
    chip.addEventListener('wheel', function (e) {
        e.preventDefault();
        const now = Date.now();
        if (now - wheelLock < 110) return;
        wheelLock = now;
        const dir = e.deltaY > 0 ? -1 : 1;
        window.adiStepPicker(kind, dir);
        if (source !== 'pill') window.adiTourAdvance(kind, source);
    }, { passive: false });
}

function getTourDom(source) {
    const isComp = source === 'composer';
    return {
        banner: document.getElementById(isComp ? 'composerTourBanner' : 'adiTourBanner'),
        txt: document.getElementById(isComp ? 'composerTourTxt' : 'adiTourTxt'),
        modelRow: document.getElementById(isComp ? 'composerModelRow' : 'adiModelRow'),
        thinkRow: document.getElementById(isComp ? 'composerThinkRow' : 'adiThinkRow')
    };
}

window.adiMaybeStartTour = function (source) {
    try { if (localStorage.getItem(ADI_TOUR_KEY)) return; } catch (_) { return; }
    _adiTourSource = source === 'composer' ? 'composer' : 'island';
    setTimeout(function () { adiTourShow('model', _adiTourSource); }, 240);
};

function adiTourShow(kind, source) {
    const src = source || _adiTourSource || 'island';
    const d = getTourDom(src);
    const row = kind === 'model' ? d.modelRow : d.thinkRow;
    if (!d.banner || !row || !row.parentNode) return;
    if (d.modelRow) d.modelRow.classList.toggle('tour-show', kind === 'model');
    if (d.thinkRow) d.thinkRow.classList.toggle('tour-show', kind === 'thinking');
    row.parentNode.insertBefore(d.banner, row);
    if (d.txt) {
        d.txt.textContent = kind === 'model'
            ? 'روی اسم مدل نگه دار و بالا یا پایین بکش'
            : 'عالی! حالا میزان تفکر را همین‌طور تغییر بده';
    }
    d.banner.classList.add('show');
    _adiTourStep = kind === 'model' ? 1 : 2;
}

window.adiTourAdvance = function (kind, source) {
    if (_adiTourStep === 1 && kind === 'model') {
        _adiTourStep = 1.5;
        const src = source || _adiTourSource || 'island';
        setTimeout(function () { adiTourShow('thinking', src); }, 620);
        return;
    }
    if (_adiTourStep === 2 && kind === 'thinking') window.adiTourEnd();
};

window.adiTourEnd = function (ev) {
    if (ev) ev.stopPropagation();
    _adiTourStep = 0;
    ['adiTourBanner', 'composerTourBanner'].forEach(function (id) {
        const b = document.getElementById(id);
        if (b) b.classList.remove('show');
    });
    ['adiModelRow', 'adiThinkRow', 'composerModelRow', 'composerThinkRow'].forEach(function (id) {
        const r = document.getElementById(id);
        if (r) r.classList.remove('tour-show');
    });
    try { localStorage.setItem(ADI_TOUR_KEY, '1'); } catch (_) {}
};

window.adiSyncThinkingLabel = function () {
    const meta = { auto: 'خودکار', low: 'کم', medium: 'متوسط', high: 'زیاد' };
    const lvl = settings.thinkingLevel || (settings.thinking ? 'high' : 'auto');
    const ti = window.adiCurrentThinkingIndex();
    const tv = document.getElementById('adiThinkVal');
    if (tv) tv.textContent = meta[lvl] || 'خودکار';
    const ctv = document.getElementById('composerThinkVal');
    if (ctv) ctv.textContent = meta[lvl] || 'خودکار';
    renderDragDots('adiThinkDots', ADI_THINK_LEVELS.length, ti);
    renderDragDots('composerThinkDots', ADI_THINK_LEVELS.length, ti);
};

window.toggleAdiThinkingTray = function (ev) {
    if (ev) ev.stopPropagation();
    window.adiSyncThinkingLabel();
    const wrap = document.getElementById('adiThinkWrap');
    const plus = document.getElementById('adiPlusWrap');
    if (plus) plus.classList.remove('open');
    if (wrap) wrap.classList.toggle('open');
};

window.adiPickThinking = function (lvl, ev) {
    if (ev) ev.stopPropagation();
    if (typeof setThinkingLevel === 'function') setThinkingLevel(lvl, ev);
    const wrap = document.getElementById('adiThinkWrap');
    if (wrap) wrap.classList.remove('open');
    window.adiSyncThinkingLabel();
};

document.addEventListener('click', function (ev) {
    const w = document.getElementById('adiThinkWrap');
    if (w && w.classList.contains('open') && !w.contains(ev.target)) w.classList.remove('open');
    const p = document.getElementById('adiPlusWrap');
    if (p && p.classList.contains('open') && !p.contains(ev.target)) p.classList.remove('open');
});

window.handleAdiAnswerCardClick = function (ev) {
    if (ev) ev.stopPropagation();
    if (!ADI.prominent) return;
    const _fsCard = document.getElementById('adiAnswerView');
    const _fsCardRect = (isMobileAiViewport() && _fsCard) ? _fsCard.getBoundingClientRect() : null;
    window.adiDockAnswer(ev);
    if (_fsCardRect) adiPlayMobileFsMorph(_fsCardRect);
};

/* Mobile: fullscreen AI grows out of the answer rectangle with a smooth morph */
function adiPlayMobileFsMorph(rect) {
    const ws = document.getElementById('aiWorkspace');
    if (!ws || !rect) return;
    const vw = window.innerWidth || document.documentElement.clientWidth || 0;
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    const left = Math.max(0, Math.min(rect.left, vw));
    const top = Math.max(0, Math.min(rect.top, vh));
    const right = Math.max(0, vw - Math.min(rect.right, vw));
    const bottom = Math.max(0, vh - Math.min(rect.bottom, vh));
    const w = Math.max(0, rect.width);
    const h = Math.max(0, rect.height);
    ws.style.setProperty('--adi-fs-top', top + 'px');
    ws.style.setProperty('--adi-fs-right', right + 'px');
    ws.style.setProperty('--adi-fs-bottom', bottom + 'px');
    ws.style.setProperty('--adi-fs-left', left + 'px');
    ws.classList.remove('adi-fs-morph');
    void ws.offsetWidth;
    ws.classList.add('adi-fs-morph');
    clearTimeout(window.__adiFsMorphT);
    window.__adiFsMorphT = setTimeout(function () {
        ws.classList.remove('adi-fs-morph');
    }, 780);
    const oldFlare = document.querySelector('.adi-fs-flare');
    if (oldFlare) oldFlare.remove();
    const flare = document.createElement('div');
    flare.className = 'adi-fs-flare';
    flare.style.left = left + 'px';
    flare.style.top = top + 'px';
    flare.style.width = w + 'px';
    flare.style.height = h + 'px';
    document.body.appendChild(flare);
    const rmFlare = function () { if (flare.parentNode) flare.parentNode.removeChild(flare); };
    if (flare.animate) {
        const anim = flare.animate([
            { left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px', borderRadius: '32px', opacity: 0.85 },
            { left: '0px', top: '0px', width: vw + 'px', height: vh + 'px', borderRadius: '0px', opacity: 0 }
        ], { duration: 580, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
        anim.onfinish = rmFlare;
        setTimeout(rmFlare, 740);
    } else {
        setTimeout(rmFlare, 20);
    }
}
window.adiPlayMobileFsMorph = adiPlayMobileFsMorph;

/* ── 2-Beat Top Streaming Answer (Compact Thinking -> Elevated Answer Card) ── */
function adiBotMessages() {
    const box = document.getElementById('box');
    return box ? box.querySelectorAll('.msg-wrap.bot') : [];
}

function adiThinkingRowHTML(stageTxt) {
    return '<div class="adi-think-row"><span class="adi-wave"><i></i><i></i><i></i></span><span id="adiThinkStageTxt">' + escapeHtml(stageTxt || 'سراج داره فکر می‌کنه...') + '</span></div>';
}

window.adiPromoteToAnswerCard = function () {
    if (!ADI.active || ADI.closing || ADI.prominent) return;
    ADI.prominent = true;
    ADI.readyForText = false;
    const di = document.getElementById('aiDynamicIsland');
    const titleEl = document.getElementById('adiAnswerTitle');
    const actBtn = document.getElementById('adiStopOrCloseBtn');
    if (di) {
        di.classList.add('adi-prominent', 'adi-electric-sweep');
        clearTimeout(ADI.sweepTimer);
        ADI.sweepTimer = setTimeout(function () { di.classList.remove('adi-electric-sweep'); }, 1100);
    }
    if (titleEl) titleEl.textContent = 'پاسخ سراج';
    if (actBtn) { actBtn.title = 'بستن'; actBtn.setAttribute('aria-label', 'بستن'); }
    clearTimeout(ADI.revealTimer);
    ADI.revealTimer = setTimeout(function () {
        ADI.readyForText = true;
        adiSyncAnswerFromBox();
    }, 520);
};

window.adiShowAnswer = function () {
    const di = document.getElementById('aiDynamicIsland');
    if (!di) return;
    ADI.active = true;
    ADI.prominent = false;
    ADI.readyForText = false;
    ADI.closing = false;
    ADI.done = false;
    ADI.startedAt = Date.now();
    clearTimeout(ADI.revealTimer);
    const adiBotsNow = adiBotMessages();
    ADI.prevBot = adiBotsNow.length ? adiBotsNow[adiBotsNow.length - 1] : null;
    clearTimeout(window.__adiCloseT);
    clearTimeout(ADI.fallbackTimer);
    if (typeof window.adiPillTypeStop === 'function') window.adiPillTypeStop(false);
    di.classList.remove('expanded', 'adi-done', 'adi-prominent', 'adi-answer-out', 'ai-waiting', 'adi-closing', 'adi-just-closed');
    di.classList.add('adi-answering', 'ai-busy');
    const titleEl = document.getElementById('adiAnswerTitle');
    if (titleEl) titleEl.textContent = 'در حال تفکر...';
    const actBtn = document.getElementById('adiStopOrCloseBtn');
    if (actBtn) { actBtn.title = 'توقف تفکر مدل'; actBtn.setAttribute('aria-label', 'توقف تفکر مدل'); }
    const modelEl = document.getElementById('adiAnswerModel');
    if (modelEl) {
        const list = window.adiModelList();
        const m = list[window.adiCurrentModelIndex()];
        if (m) modelEl.textContent = m.name;
    }
    const body = document.getElementById('adiAnswerBody');
    if (body) {
        body.__lastHTML = '';
        body.innerHTML = adiThinkingRowHTML('سراج داره فکر می‌کنه...');
    }
    if (ADI.observer) { try { ADI.observer.disconnect(); } catch (_) {} ADI.observer = null; }
    const box = document.getElementById('box');
    if (box && window.MutationObserver) {
        ADI.observer = new MutationObserver(function () { adiSyncAnswerFromBox(); });
        ADI.observer.observe(box, { childList: true, subtree: true, characterData: true });
    }
    clearInterval(ADI.poll);
    ADI.poll = setInterval(function () {
        adiSyncAnswerFromBox();
        if (!ADI.done && !chatInFlight && !isStreaming && Date.now() - ADI.startedAt > 750) adiFinishAnswer();
    }, 180);
};

function adiSyncAnswerFromBox() {
    if (!ADI.active) return;
    if (window.__aiUiSpringEngine && !(window.matchMedia && window.matchMedia('(max-width: 760px)').matches)) return;
    const body = document.getElementById('adiAnswerBody');
    if (!body) return;
    const bots = adiBotMessages();
    const last = bots.length ? bots[bots.length - 1] : null;
    if (!last || last === ADI.prevBot) {
        if (!ADI.done && !body.querySelector('.adi-think-row')) body.innerHTML = adiThinkingRowHTML();
        return;
    }
    const msg = last.querySelector('.msg');
    const isThinking = last.classList.contains('siraj-thinking-wrap') || (msg && msg.classList.contains('siraj-thinking-msg')) || !!last.querySelector('.siraj-thinking-msg');
    if (isThinking) {
        const stEl = last.querySelector('.siraj-loader-stage');
        const txtNode = body.querySelector('#adiThinkStageTxt');
        if (stEl && txtNode) {
            if (txtNode.textContent !== stEl.textContent) txtNode.textContent = stEl.textContent;
        } else if (!ADI.done && !body.querySelector('.adi-think-row')) {
            body.innerHTML = adiThinkingRowHTML(stEl ? stEl.textContent : 'در حال فکر کردن…');
        }
        return;
    }
    if (!msg) return;
    const streamSpan = msg.querySelector('.stream-text');
    const rawVisible = streamSpan ? streamSpan.textContent : msg.textContent;
    if (!ADI.prominent && (rawVisible.trim().length > 0 || !chatInFlight)) {
        window.adiPromoteToAnswerCard();
    }
    if (!ADI.prominent || !ADI.readyForText) return;
    if (body.__lastHTML === msg.innerHTML) return;
    body.__lastHTML = msg.innerHTML;
    const view = document.getElementById('adiAnswerView');
    const prevH = (view && view.getBoundingClientRect) ? view.getBoundingClientRect().height : 0;
    const rawHtml = (typeof formatMd === 'function' && rawVisible) ? formatMd(rawVisible) : msg.innerHTML;
    body.innerHTML = rawHtml;
    body.querySelectorAll('.cursor-blink').forEach(function (n) { n.remove(); });
    if (streamSpan && streamSpan.__wordBirth) {
        body.__wordBirth = streamSpan.__wordBirth;
        if (typeof window.__sirajApplyStreamFade === 'function') {
            window.__sirajApplyStreamFade(body);
        }
    }
    body.scrollTop = body.scrollHeight;
    if (view && view.animate && prevH > 0) {
        if (view.__hAnim && view.__hAnim.cancel) { try { view.__hAnim.cancel(); } catch (_) {} }
        const nextH = view.getBoundingClientRect().height;
        if (Math.abs(nextH - prevH) >= 2) {
            try {
                view.__hAnim = view.animate([
                    { height: prevH + 'px', overflow: 'hidden' },
                    { height: nextH + 'px', overflow: 'hidden' }
                ], { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
            } catch (_) {}
        }
    }
}

function adiFinishAnswer() {
    if (!ADI.active || ADI.done) return;
    ADI.done = true;
    clearInterval(ADI.poll);
    ADI.poll = null;
    if (ADI.observer) { try { ADI.observer.disconnect(); } catch (_) {} ADI.observer = null; }
    window.adiPromoteToAnswerCard();
    adiSyncAnswerFromBox();
    const di = document.getElementById('aiDynamicIsland');
    if (di) {
        di.classList.remove('ai-busy');
        di.classList.add('adi-done');
    }
}

function adiResetAnswer() {
    clearInterval(ADI.poll);
    ADI.poll = null;
    if (ADI.observer) { try { ADI.observer.disconnect(); } catch (_) {} ADI.observer = null; }
    ADI.active = false;
    ADI.prominent = false;
    ADI.readyForText = false;
    ADI.closing = false;
    ADI.done = false;
    clearTimeout(ADI.revealTimer);
    const body = document.getElementById('adiAnswerBody');
    if (body) { body.innerHTML = ''; body.__lastHTML = ''; }
    const di = document.getElementById('aiDynamicIsland');
    if (di) di.classList.remove('adi-prominent', 'adi-done', 'ai-busy');
}

window.adiCloseAnswer = function (ev) {
    if (ev) ev.stopPropagation();
    ADI.closing = true;
    if (chatInFlight && activeChatId && pendingRequests[activeChatId]) {
        try { pendingRequests[activeChatId].abort(); } catch (_) {}
        delete pendingRequests[activeChatId];
        chatInFlight = false;
        isStreaming = false;
        setSirajAiBusy(false);
        stopThinkingStageCycler();
        setSendButton();
        const t = document.getElementById('typing-indicator');
        if (t) t.remove();
        streamFinished = true;
    }
    const di = document.getElementById('aiDynamicIsland');
    if (!di) return;
    di.classList.add('adi-answer-out');
    setTimeout(function () {
        di.classList.remove('adi-answering', 'adi-done', 'adi-prominent', 'ai-busy', 'adi-answer-out', 'adi-closing');
        adiResetAnswer();
        di.classList.add('adi-just-closed');
        setTimeout(function () { di.classList.remove('adi-just-closed'); }, 360);
        if (typeof window.adiPillTypeStart === 'function') window.adiPillTypeStart();
    }, 280);
};

window.adiDockAnswer = function (ev) {
    if (ev) ev.stopPropagation();
    const di = document.getElementById('aiDynamicIsland');
    if (di && di.classList.contains('adi-answering')) {
        di.classList.add('adi-answer-out');
        setTimeout(function () {
            di.classList.remove('adi-answering', 'adi-done', 'adi-prominent', 'ai-busy', 'adi-answer-out', 'adi-closing');
            adiResetAnswer();
            if (typeof window.adiPillTypeStart === 'function') window.adiPillTypeStart();
        }, 250);
    } else {
        window.collapseDynamicIsland(true);
    }
    setAiStage(isMobileAiViewport() ? 'fullscreen' : 'docked');
};

/* ── living pill: closed island cycles hints with a soft vertical cross-fade ── */
const ADI_PILL_PHRASES = [
    'از سراج بپرس...',
    'معنی یه واژه رو بپرس...',
    'یه جمله رو عربی کن...'
];
const ADI_PILL_INTERVAL = 5500;
let _pillT = null;
let _pillPhrase = 0;
let _pillHover = false;
let _pillSwitching = false;

function adiPillSetText(t) {
    const el = document.getElementById('adiPillLabel');
    if (el) el.textContent = t;
}

function adiPillBusy() {
    const di = document.getElementById('aiDynamicIsland');
    if (!di) return true;
    return di.classList.contains('expanded') || di.classList.contains('adi-answering') || di.classList.contains('adi-closing');
}

function adiPillInStudyRoom() {
    if (document.getElementById('studyOverlay')) return true;
    const zf = document.getElementById('zharfaRoot');
    if (zf && zf.classList.contains('open')) return true;
    return !!(document.body && document.body.classList.contains('study-active'));
}

function adiPillPaused() {
    return _pillHover || adiPillInStudyRoom();
}

function adiPillSchedule(ms) {
    clearTimeout(_pillT);
    _pillT = null;
    if (adiPillBusy()) return;
    _pillT = setTimeout(adiPillCycle, typeof ms === 'number' ? ms : ADI_PILL_INTERVAL);
}

function adiPillResume() {
    if (_pillSwitching || _pillT || adiPillBusy()) return;
    adiPillSchedule(ADI_PILL_INTERVAL);
}

function adiPillCycle() {
    _pillT = null;
    if (adiPillBusy()) return;
    if (adiPillPaused()) { adiPillSchedule(900); return; }
    const el = document.getElementById('adiPillLabel');
    if (!el) return;
    _pillSwitching = true;
    el.classList.remove('adi-phrase-in');
    el.classList.add('adi-phrase-out');
    setTimeout(function () {
        _pillPhrase = (_pillPhrase + 1) % ADI_PILL_PHRASES.length;
        el.textContent = ADI_PILL_PHRASES[_pillPhrase];
        el.classList.remove('adi-phrase-out');
        void el.offsetWidth;
        el.classList.add('adi-phrase-in');
        _pillSwitching = false;
        setTimeout(function () { el.classList.remove('adi-phrase-in'); }, 500);
        adiPillSchedule(ADI_PILL_INTERVAL);
    }, 460);
}

window.adiPillTypeStart = function () {
    clearTimeout(_pillT);
    _pillT = null;
    _pillSwitching = false;
    const el = document.getElementById('adiPillLabel');
    if (el) el.classList.remove('adi-phrase-in', 'adi-phrase-out');
    if (adiPillBusy()) return;
    adiPillSetText(ADI_PILL_PHRASES[_pillPhrase]);
    const caret = document.getElementById('adiPillCaret');
    if (caret) caret.classList.remove('typing');
    adiPillSchedule(ADI_PILL_INTERVAL);
};

window.adiPillTypeStop = function (reset) {
    clearTimeout(_pillT);
    _pillT = null;
    _pillSwitching = false;
    const caret = document.getElementById('adiPillCaret');
    if (caret) caret.classList.remove('typing');
    const el = document.getElementById('adiPillLabel');
    if (el) el.classList.remove('adi-phrase-in', 'adi-phrase-out');
    if (reset) {
        _pillPhrase = 0;
        adiPillSetText(ADI_PILL_PHRASES[0]);
    }
};

(function initAdiPillPause() {
    function bindHover() {
        const di = document.getElementById('aiDynamicIsland');
        if (!di || di.dataset.pillHoverBound) return;
        di.dataset.pillHoverBound = '1';
        di.addEventListener('pointerenter', function (e) {
            if (e.pointerType === 'touch') return;
            _pillHover = true;
            clearTimeout(_pillT);
            _pillT = null;
        });
        di.addEventListener('pointerleave', function () {
            if (!_pillHover) return;
            _pillHover = false;
            adiPillResume();
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindHover);
    else bindHover();
    setTimeout(bindHover, 300);
})();

function adiInitUi() {
    ['adiModelChip', 'adiThinkChip'].forEach(function (id) {
        const chip = document.getElementById(id);
        if (chip) adiBindDragChip(chip, chip.getAttribute('data-kind'), 'island');
    });
    ['composerModelChip', 'composerThinkChip'].forEach(function (id) {
        const chip = document.getElementById(id);
        if (chip) adiBindDragChip(chip, chip.getAttribute('data-kind'), 'composer');
    });
    const compThinkPill = document.getElementById('composerThinkBtn');
    if (compThinkPill) adiBindDragChip(compThinkPill, 'thinking', 'pill', { dragOnly: true });
    syncAllAiUi();
    window.adiPillTypeStart();
}
setTimeout(adiInitUi, 80);
document.addEventListener('DOMContentLoaded', function () { setTimeout(adiInitUi, 80); });

window.handleDynamicIslandKeydown = function (ev) {
    if (!ev) return;
    if (ev.key === 'Enter' && !ev.shiftKey) {
        ev.preventDefault();
        window.sendFromDynamicIsland(ev);
    } else if (ev.key === 'Escape') {
        ev.preventDefault();
        window.collapseDynamicIsland();
    }
};

window.selectDialectQuick = function (dId, ev) {
    if (ev) ev.stopPropagation();
    settings.dialect = dId;
    saveSettings();
    applySettingsToUI();
};

window.closeAllPlusMenus = function () {
    const w1 = document.getElementById('composerPlusWrap');
    const w2 = document.getElementById('adiPlusWrap');
    if (w1) w1.classList.remove('open');
    if (w2) w2.classList.remove('open');
};

window.toggleComposerPlusMenu = function (ev) {
    if (ev) ev.stopPropagation();
    syncAllAiUi();
    const wrap = document.getElementById('composerPlusWrap');
    const adiWrap = document.getElementById('adiPlusWrap');
    if (adiWrap) adiWrap.classList.remove('open');
    if (wrap) {
        wrap.classList.toggle('open');
        if (wrap.classList.contains('open') && typeof window.adiMaybeStartTour === 'function') {
            window.adiMaybeStartTour('composer');
        }
    }
};
window.closeComposerPlusMenu = window.closeAllPlusMenus;

window.toggleDynamicIslandPlus = function (ev) {
    if (ev) ev.stopPropagation();
    syncAllAiUi();
    const wrap = document.getElementById('adiPlusWrap');
    const cWrap = document.getElementById('composerPlusWrap');
    const tw = document.getElementById('adiThinkWrap');
    if (cWrap) cWrap.classList.remove('open');
    if (tw) tw.classList.remove('open');
    if (wrap) {
        wrap.classList.toggle('open');
        if (wrap.classList.contains('open') && typeof window.adiMaybeStartTour === 'function') {
            window.adiMaybeStartTour('island');
        }
    }
};

window.toggleComposerVoiceInput = function (ev) {
    if (ev) ev.stopPropagation();
    if (typeof toggleVoiceSTT === 'function') toggleVoiceSTT();
};

document.addEventListener('click', function () {
    if (typeof window.closeAllPlusMenus === 'function') window.closeAllPlusMenus();
});

let _adiSpeechRec = null;
let _adiSttStream = null;
let _adiSttRecMedia = null;
let _adiSttChunks = [];
function _adiSpeechActive() { return !!(_adiSpeechRec || _adiSttRecMedia); }

function stopDynamicIslandVoice() {
    const btn = document.getElementById('adiMorphBtn');
    if (_adiSpeechRec) {
        try { _adiSpeechRec.onend = null; _adiSpeechRec.stop(); } catch (_) {}
        _adiSpeechRec = null;
    }
    if (_adiSttRecMedia) {
        try { if (_adiSttRecMedia.state !== 'inactive') _adiSttRecMedia.stop(); } catch (_) {}
    }
    if (btn) btn.classList.remove('recording');
    window.adiSyncMorphBtn();
}

async function startIslandWorkerSTT() {
    const btn = document.getElementById('adiMorphBtn');
    const inp = document.getElementById('aiIslandInput');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast('مرورگر امکان دسترسی میکروفون را نمی‌دهد', 'error');
        return;
    }
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        _adiSttStream = stream;
        const rec = new MediaRecorder(stream);
        _adiSttRecMedia = rec;
        _adiSttChunks = [];
        rec.ondataavailable = e => { if (e.data.size > 0) _adiSttChunks.push(e.data); };
        rec.onstop = async () => {
            try { stream.getTracks().forEach(t => t.stop()); } catch (_) {}
            _adiSttStream = null;
            _adiSttRecMedia = null;
            if (btn) btn.classList.remove('recording');
            const blob = new Blob(_adiSttChunks, { type: rec.mimeType || 'audio/webm' });
            if (blob.size < 400) return;
            toast('در حال تبدیل صدا به متن...', 'info');
            try {
                const wavBlob = await blobToWav(blob);
                const r = new FileReader();
                r.onload = async ev => {
                    const b64 = String(ev.target.result || '').split(',')[1] || '';
                    const res = await fetch('https://siraj-proxy.hamedansarifar.workers.dev/tools/transcribe', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ audioBase64: b64, mimeType: 'audio/wav', lang: settings.aiLang || 'fa' })
                    });
                    const data = await res.json();
                    if (res.ok && data.text && inp) {
                        const prev = inp.value.trim();
                        const combined = (prev ? prev + ' ' : '') + data.text.trim();
                        inp.focus();
                        window.__sirajTypeIntoInput(inp, combined, () => window.adiIslandInputChanged(inp));
                    } else {
                        toast('متنی از صدا تشخیص داده نشد', 'error');
                    }
                };
                r.readAsDataURL(wavBlob);
            } catch (_) {
                toast('خطا در تبدیل صدا به متن', 'error');
            }
        };
        rec.start();
        if (btn) btn.classList.add('recording');
        toast('در حال شنیدن... برای پایان دوباره کلیک کن', 'info');
    } catch (_) {
        if (btn) btn.classList.remove('recording');
        toast('دسترسی میکروفون ممکن نشد', 'error');
    }
}

window.toggleDynamicIslandVoice = function (ev) {
    if (ev) ev.stopPropagation();
    const btn = document.getElementById('adiMorphBtn');
    const inp = document.getElementById('aiIslandInput');
    if (_adiSpeechActive()) {
        stopDynamicIslandVoice();
        return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
        startIslandWorkerSTT();
        return;
    }
    try {
        _adiSpeechRec = new SR();
        _adiSpeechRec.continuous = true;
        _adiSpeechRec.interimResults = true;
        _adiSpeechRec.lang = settings.aiLang === 'ar' ? 'ar-SA' : (settings.aiLang === 'en' ? 'en-US' : 'fa-IR');
        const base = inp ? inp.value.trim() : '';
        let committed = '';
        if (btn) btn.classList.add('recording');
        _adiSpeechRec.onresult = function (e) {
            let interim = '';
            for (let i = e.resultIndex; i < e.results.length; i++) {
                const tr = e.results[i][0].transcript;
                if (e.results[i].isFinal) committed += (committed ? ' ' : '') + tr.trim();
                else interim += tr;
            }
            const combined = [base, committed, interim.trim()].filter(Boolean).join(' ');
            if (inp) {
                inp.focus();
                window.__sirajTypeIntoInput(inp, combined, () => window.adiIslandInputChanged(inp));
            }
        };
        _adiSpeechRec.onend = function () {
            _adiSpeechRec = null;
            if (btn) btn.classList.remove('recording');
            window.adiSyncMorphBtn();
        };
        _adiSpeechRec.onerror = function (evErr) {
            _adiSpeechRec = null;
            if (btn) btn.classList.remove('recording');
            if (evErr && (evErr.error === 'network' || evErr.error === 'service-not-allowed')) {
                startIslandWorkerSTT();
            } else if (evErr && evErr.error === 'not-allowed') {
                toast('اجازه دسترسی میکروفون داده نشد', 'error');
            }
        };
        _adiSpeechRec.start();
        toast('بگو تا بنویسم...', 'info');
    } catch (_) {
        startIslandWorkerSTT();
    }
};

window.revealAiFromIslandIfPending = function () {
    const di = document.getElementById('aiDynamicIsland');
    if (di) di.classList.remove('ai-waiting');
    if (ADI.active) window.adiPromoteToAnswerCard();
    if (!window.__pendingIslandReveal) return;
    window.__pendingIslandReveal = false;
    if (getAiStage() === 'island') setAiStage('docked');
};

window.openAiDockedFromIsland = function (ev) {
    if (ev) ev.stopPropagation();
    const di = document.getElementById('aiDynamicIsland');
    if (di && di.classList.contains('adi-answering')) { window.adiDockAnswer(ev); return; }
    const islInp = document.getElementById('aiIslandInput');
    const draft = islInp ? islInp.value : '';
    if (draft && draft.trim()) {
        const qEl = document.getElementById('q');
        if (qEl) {
            qEl.value = draft;
            qEl.style.height = '32px';
        }
        if (islInp) { islInp.value = ''; islInp.style.height = 'auto'; }
    }
    const _capEl = document.getElementById('aiDynamicIsland');
    const _capRect = (isMobileAiViewport() && _capEl) ? _capEl.getBoundingClientRect() : null;
    window.collapseDynamicIsland();
    setAiStage(isMobileAiViewport() ? 'fullscreen' : (getAiStage() === 'fullscreen' ? 'fullscreen' : 'docked'));
    if (_capRect) adiPlayMobileFsMorph(_capRect);
    if (typeof updateSmartActionBtn === 'function') updateSmartActionBtn();
};

window.sendFromDynamicIsland = function (ev) {
    if (ev) ev.stopPropagation();
    if (_adiSpeechActive()) stopDynamicIslandVoice();
    const inp = document.getElementById('aiIslandInput');
    const txt = inp ? inp.value.trim() : '';
    if (!txt && !currentFile) {
        window.openAiDockedFromIsland(ev);
        return;
    }
    if (inp) { inp.value = ''; inp.style.height = 'auto'; }
    window.collapseDynamicIsland(true);
    const di = document.getElementById('aiDynamicIsland');
    const inIsland = getAiStage() === 'island';
    if (di) di.classList.remove('ai-waiting');
    const qEl = document.getElementById('q');
    if (qEl) {
        qEl.value = txt;
        handleInput();
    }
    if (inIsland && typeof window.adiShowAnswer === 'function') window.adiShowAnswer();
    send({ text: txt, fromIsland: inIsland });
};

document.addEventListener('click', function (ev) {
    const di = document.getElementById('aiDynamicIsland');
    if (di && di.classList.contains('expanded') && !di.contains(ev.target)) {
        window.collapseDynamicIsland();
    }
    const plusWrap = document.getElementById('composerPlusWrap');
    if (plusWrap && plusWrap.classList.contains('open') && !plusWrap.contains(ev.target)) {
        plusWrap.classList.remove('open');
    }
    const sb = document.getElementById('aiFsSidebar');
    const toggleBtn = document.getElementById('aiFsSidebarToggleBtn');
    if (sb && sb.classList.contains('mobile-open') && !sb.contains(ev.target) && (!toggleBtn || !toggleBtn.contains(ev.target))) {
        sb.classList.remove('mobile-open');
    }
});

function getNegahMode() { return 'home'; }
window.getNegahMode = getNegahMode;
function setNegahMode(mode) {
    if (mode === 'chat') setAiStage(getAiStage() === 'fullscreen' ? 'fullscreen' : 'docked');
    else setAiStage('island');
}
window.setNegahMode = setNegahMode;
window.toggleNegahExpand = function () {
    window.toggleAiFullscreen();
};
function toggleWelcome() {}
/* ═══════════════════════════════════════════════════════════════
   PANELS FOR EACH VIEW
   ═══════════════════════════════════════════════════════════════ */
function renderPanelForChat() {
    document.getElementById('panelTitleText').textContent = 'نما و دستیار';
    document.getElementById('panelSubText').textContent = 'گفتگوها و برنامه امروز';
    document.getElementById('panelContent').innerHTML =
        '<div class="panel-tabs" id="panelTabsTrack">' +
            '<span class="panel-tabs-slider" id="panelTabsSlider"></span>' +
            '<button class="panel-tab' + (currentPanelTab === 'history' ? ' active' : '') + '" data-tab="history" onclick="switchPanelTab(\'history\')">' +
                '<svg class="tab-icon" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>' +
                '<span class="tab-label">تاریخچه</span>' +
            '</button>' +
            '<button class="panel-tab' + (currentPanelTab === 'daily' ? ' active' : '') + '" data-tab="daily" onclick="switchPanelTab(\'daily\')">' +
                '<svg class="tab-icon" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/></svg>' +
                '<span class="tab-label">برنامه امروز</span>' +
            '</button>' +
        '</div>' +
                '<button class="row-btn active panel-new-chat-btn" onclick="newChat()" style="flex-direction:row;min-height:44px;width:100%;margin-bottom:12px">' +
            '<svg class="rb-icon" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>' +
            '<span class="rb-label">گفتگوی تازه</span>' +
        '</button>' +
        '<div class="panel-pane' + (currentPanelTab === 'daily' ? ' active' : '') + '" data-pane="daily">' + renderDailyPanel() + '</div>' +
        '<div class="panel-pane' + (currentPanelTab === 'history' ? ' active' : '') + '" data-pane="history">' +
            '<div class="panel-card">' +
                '<div class="card-title">' +
                    '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>' +
                    '<span>گفتگوهای قبلی</span>' +
                '</div>' +
                '<div class="history-search">' +
                    '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>' +
                    '<input type="text" id="historySearchInput" placeholder="جستجو در گفتگوها..." oninput="filterHistoryList(this.value)">' +
                '</div>' +
                '<div id="historyList"></div>' +
            '</div>' +
        '</div>';
    renderHistory();
    requestAnimationFrame(function () { syncPanelTabsSlider(false); });
}

function syncPanelTabsSlider(animate) {
    var track = document.getElementById('panelTabsTrack');
    var slider = document.getElementById('panelTabsSlider');
    if (!track || !slider) return;
    var activeBtn = track.querySelector('.panel-tab.active');
    if (!activeBtn) return;
    if (!animate) slider.style.transition = 'none';
    else slider.style.transition = '';
    slider.style.width = activeBtn.offsetWidth + 'px';
    slider.style.transform = 'translate3d(' + activeBtn.offsetLeft + 'px, 0, 0)';
    if (!animate) { void slider.offsetWidth; slider.style.transition = ''; }
}

window.filterHistoryList = function (q) {
    q = (q || '').trim().toLowerCase();
    var items = document.querySelectorAll('#historyList .history-item');
    items.forEach(function (item) {
        var t = (item.querySelector('.h-title') || {}).textContent || '';
        var p = (item.querySelector('.h-preview') || {}).textContent || '';
        var match = !q || (t.toLowerCase().indexOf(q) > -1) || (p.toLowerCase().indexOf(q) > -1);
        item.style.display = match ? '' : 'none';
    });
};

function switchPanelTab(tab) {
    currentPanelTab = tab;
    document.querySelectorAll('.panel-tab').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === tab));
    syncPanelTabsSlider(true);
    document.querySelectorAll('.panel-pane').forEach(p => p.classList.toggle('active', p.dataset.pane === tab));
    if (tab === 'history') renderHistory();
}

function renderDailyPanel() {
    const pl = loadPlannerNew();
    const todayKey = dateKey(new Date());
    const dd = getDayData(pl, todayKey);
    const hours = dd.hours || {};
    const hourEntries = Object.entries(hours).filter(([k, v]) => v && v.trim()).sort((a, b) => a[0].localeCompare(b[0]));
    if (hourEntries.length === 0) {
        return '<div class="panel-card">' +
            '<div class="card-title"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg><span>برنامه امروز</span></div>' +
            '<div class="list-item" onclick="switchView(\'planner\')"><div class="li-icon"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></div><div class="li-body"><div class="li-title">هنوز برنامه‌ای نداری</div><div class="li-desc">برای امروز برنامه بساز</div></div></div>' +
            '</div>';
    }
    return '<div class="panel-card">' +
        '<div class="card-title"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg><span>برنامه امروز</span></div>' +
        '<div style="font-size:11px;color:var(--text-muted);margin-bottom:8px;text-align:center">' + hourEntries.length + ' کار ثبت شده</div>' +
        hourEntries.slice(0, 6).map(([h, v]) =>
            '<div class="list-item" onclick="switchView(\'planner\')"><div class="li-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div><div class="li-body"><div class="li-title">' + h + ':۰۰ — ' + escapeHtml(v.slice(0, 40)) + '</div></div></div>'
        ).join('') +
        '<div class="list-item" onclick="switchView(\'planner\')" style="margin-top:8px"><div class="li-icon"><svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg></div><div class="li-body"><div class="li-title">مشاهده کامل</div></div></div>' +
        '</div>';
}

function renderPanelForPlanner() {
    document.getElementById('panelTitleText').textContent = 'برنامه';
    document.getElementById('panelSubText').textContent = 'برنامه‌ریزی و کارنامه';
    document.getElementById('panelContent').innerHTML = '';
}
function renderPanelForLive() {
    document.getElementById('panelTitleText').textContent = 'توان · هم‌سخن';
    document.getElementById('panelSubText').textContent = '۵ مهارت اصلی و گفتگوی زنده';
    var pc = document.getElementById('panelContent');
    if (typeof window.__mountLiveRightPanel === 'function') {
        window.__mountLiveRightPanel(pc);
    } else if (pc) {
        pc.innerHTML = '';
        setTimeout(function () {
            if (currentView === 'live' && typeof window.__mountLiveRightPanel === 'function') {
                window.__mountLiveRightPanel(document.getElementById('panelContent'));
            }
        }, 250);
    }
}
function renderPanelForBlog() {
    document.getElementById('panelTitleText').textContent = 'مقالات سراج';
    document.getElementById('panelSubText').textContent = 'یادداشت‌ها و مقالات';
    document.getElementById('panelContent').innerHTML =
        '<div class="panel-card">' +
            '<div class="card-title"><svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg><span>به‌زودی</span></div>' +
            '<div class="empty-state" style="padding:16px">در حال آماده‌سازی</div>' +
        '</div>';
}
function renderPanelForVideos() {
    document.getElementById('panelTitleText').textContent = 'دیوان سراج';
    document.getElementById('panelSubText').textContent = 'ارتباط با مدرسین و کاربران';
    document.getElementById('panelContent').innerHTML =
        '<div class="panel-card">' +
            '<div class="card-title"><svg viewBox="0 0 24 24"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/></svg><span>دیوان</span></div>' +
            '<div class="empty-state" style="padding:16px">به‌زودی</div>' +
        '</div>';
}
function renderPanelForTools() {
    document.getElementById('panelTitleText').textContent = 'ابزارک';
    document.getElementById('panelSubText').textContent = 'ابزارهای سریع سراج';
    document.getElementById('panelContent').innerHTML =
        '<div class="panel-card">' +
            '<div class="card-title"><svg viewBox="0 0 24 24"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/></svg><span>همه ابزارک‌ها</span></div>' +
            '<div class="list-item" onclick="switchView(\'tools\')"><div class="li-icon"><svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg></div><div class="li-body"><div class="li-title">مشاهده همه</div></div></div>' +
        '</div>';
}

/* ═══════════════════════════════════════════════════════════════
   PLANNER / BLOG / COMMUNITY / TOOLS
   ═══════════════════════════════════════════════════════════════ */
function renderPlanner() {
    const view = document.getElementById('view-planner');
    if (!view) return;
    view.innerHTML =
        '<div class="planner-hero">' +
            '<div class="planner-hero-icon">' +
                '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M9 16l2 2 4-4"/></svg>' +
            '</div>' +
            '<div class="planner-hero-text">' +
                '<div class="planner-hero-title">برنامه‌ریز سراج</div>' +
                '<div class="planner-hero-sub">روزانه، هفتگی و ماهانه — با هم برنامه‌ات رو بچینیم</div>' +
            '</div>' +
        '</div>' +
        '<main class="planner-pane" id="plannerPane" style="width:100%"></main>';
    if (typeof window.renderPlannerPane === 'function') window.renderPlannerPane();
}
function renderPlannerPane() {
    const pane = document.getElementById('plannerPane');
    if (!pane) return;
    pane.innerHTML = '<div style="padding:30px;text-align:center;color:var(--text-muted)">در حال بارگذاری...</div>';
}
function switchPlannerTab(tab) {
    plannerTab = tab;
    if (typeof window.switchPlannerTab === 'function' && window.switchPlannerTab !== switchPlannerTab) {
        window.switchPlannerTab(tab);
        return;
    }
}

function renderBlog() {
    const v = document.getElementById('view-blog');
    if (!v) return;
    v.innerHTML = '<div class="planner-hero">' +
        '<div class="planner-hero-icon" style="background:linear-gradient(135deg,#F4D03F,#B8860B)">' +
            '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h6"/></svg>' +
        '</div>' +
        '<div class="planner-hero-text">' +
            '<div class="planner-hero-title" style="background:linear-gradient(135deg,#F4D03F,#D4AF37,#B8860B);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent">مقالات سراج</div>' +
            '<div class="planner-hero-sub">جایی برای یادداشت‌ها، تحلیل‌ها و مقالات در زبان و ادبیات عربی</div>' +
        '</div>' +
        '</div>' +
        '<div class="page-empty-card new-style">' +
        '<div class="page-empty-icon gold"><svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h6"/></svg></div>' +
        '<div class="page-empty-title gold">به‌زودی در دسترس</div>' +
        '<div class="page-empty-desc">' +
            'قراره اینجا فضایی باشه برای نوشتن، خواندن و به اشتراک‌گذاری.<br><br>' +
            '📝 <b>بنویس:</b> می‌تونی تحلیل‌ها، یادداشت‌ها، نکته‌های ادبی و هر چیزی که یاد گرفتی رو به‌صورت مقاله منتشر کنی.<br><br>' +
            '📖 <b>بخوان:</b> نوشته‌های دیگران رو بخون، ازشون ایده بگیر و با سبک‌های مختلف آشنا شو.<br><br>' +
            '🌱 <b>یاد بگیر:</b> اینجا قراره یه کتابخانه‌ی زنده از تجربه‌ها و دانش عربی بسازیم، با هم.' +
        '</div>' +
        '<div class="page-empty-soon gold"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>در حال آماده‌سازی</div>' +
        '</div>';
}

function renderCommunity() {
    const v = document.getElementById('view-videos');
    if (!v) return;
    v.innerHTML = '<div class="planner-hero">' +
        '<div class="planner-hero-icon">' +
            '<svg viewBox="0 0 24 24"><path d="M4 19.5V5a2 2 0 0 1 2-2h9l5 5v11.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M14 3v5h5"/><path d="M8 12h8"/><path d="M8 16h6"/></svg>' +
        '</div>' +
        '<div class="planner-hero-text">' +
            '<div class="planner-hero-title">دیوان سراج</div>' +
            '<div class="planner-hero-sub">فضایی برای پرسش و پاسخ، تبادل تجربه و هم‌اندیشی</div>' +
        '</div>' +
        '</div>' +
        '<div class="page-empty-card new-style">' +
        '<div class="page-empty-icon"><svg viewBox="0 0 24 24"><path d="M4 19.5V5a2 2 0 0 1 2-2h9l5 5v11.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M14 3v5h5"/></svg></div>' +
        '<div class="page-empty-title">به‌زودی در دسترس</div>' +
        '<div class="page-empty-desc">' +
            'دیوان، فضایی برای <b>هم‌اندیشی</b> و <b>ارتباط</b> بین کاربران سراجه.<br><br>' +
            '💬 <b>بپرس:</b> هر سؤالی درباره عربی، ادبیات، نحو، ترجمه یا هر چیز دیگه داری رو مطرح کن.<br><br>' +
            '🤝 <b>همراه شو:</b> با مدرسین و دیگر زبان‌آموزها آشنا شو و از تجربه‌شون استفاده کن.<br><br>' +
            '📚 <b>مبادله کن:</b> منابعت رو معرفی کن، سؤال‌های جالب بذار و به بقیه کمک کن.<br><br>' +
            'به زودی اینجا پر می‌شه از ایده‌ها و صداهای تازه 🌿' +
        '</div>' +
        '<div class="page-empty-soon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>در حال آماده‌سازی</div>' +
        '</div>';
}

function renderTools() {
    const v = document.getElementById('view-tools');
    if (!v) return;
    const tools = [
        { icon: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>', title: 'اعراب', desc: 'تجزیه و ترکیب', prompt: 'این جمله رو اعراب کن: «جمله»' },
        { icon: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/>', title: 'تحلیل بیت', desc: 'ادبی و بلاغی', prompt: 'این بیت رو تحلیل کن: «بیت»' },
        { icon: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', title: 'تفاوت دو واژه', desc: 'مقایسه', prompt: 'تفاوت این دو واژه چیه؟' },
        { icon: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>', title: 'تمرین ساز', desc: 'آزمون شخصی', prompt: 'یه تمرین درباره عربی بساز' },
        { icon: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>', title: 'قواعد سریع', desc: 'نکات دستوری', prompt: 'یه نکته کاربردی نحو یادم بده' },
        { icon: '<path d="m5 8 6 6m-7 0 6-6 2-3M2 5h12"/>', title: 'ترجمه و شرح', desc: 'عربی به فارسی', prompt: 'این متن رو ترجمه کن: «متن»' },
        { icon: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>', title: 'واژه تصادفی', desc: 'کلمه یاد بگیر', prompt: 'یه واژه جدید عربی با ریشه یادم بده' },
        { icon: '<path d="M12 2a7 7 0 0 0-4 12.7V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.3A7 7 0 0 0 12 2z"/>', title: 'برنامه درسی', desc: 'اینجا کلیک کن', prompt: 'یه برنامه درسی برای امروز بچین' }
    ];
    v.innerHTML =
        '<div class="planner-hero">' +
            '<div class="planner-hero-icon" style="background:linear-gradient(135deg,#8b5cf6,#6d28d9)">' +
                '<svg viewBox="0 0 24 24"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/></svg>' +
            '</div>' +
            '<div class="planner-hero-text">' +
                '<div class="planner-hero-title" style="background:linear-gradient(135deg,#a78bfa,#8b5cf6,#6d28d9);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent">ابزارک سراج</div>' +
                '<div class="planner-hero-sub">ابزارهای سریع برای زبان و ادبیات عربی</div>' +
            '</div>' +
        '</div>' +
        '<div class="tools-grid">' +
            tools.map((t, i) =>
                '<div class="tool-card" onclick="runTool(' + i + ')">' +
                    '<div class="tool-card-icon"><svg viewBox="0 0 24 24">' + t.icon + '</svg></div>' +
                    '<div class="tool-card-title">' + t.title + '</div>' +
                    '<div class="tool-card-desc">' + t.desc + '</div>' +
                '</div>'
            ).join('') +
        '</div>';
    window._tools = tools;
}
function runTool(i) {
    const t = window._tools ? window._tools[i] : null; if (!t) return;
    setAiStage(getAiStage() === 'fullscreen' ? 'fullscreen' : 'docked');
    const q = document.getElementById('q');
    if (q) { q.value = t.prompt; q.focus(); }
    handleInput();
}

function createNewChat(silent) {
    window.__negahManualHomeLock = false;
    window.__negahManualChatLock = false;
    currentChatId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    const h = loadHistory();
    const activeNb = (window.__sirajActiveNb && window.__sirajActiveNb !== 'all') ? window.__sirajActiveNb : 'nb-poetry';
    h[currentChatId] = { id: currentChatId, title: 'گفتگوی تازه', notebookId: activeNb, createdAt: Date.now(), updatedAt: Date.now(), messages: [] };
    saveHistory(h);
    renderHistory();
    if (!silent) {
        if (typeof window.closeAiDockedHistory === 'function') window.closeAiDockedHistory();
        const box = document.getElementById('box');
        if (box) box.innerHTML = '';
        if (getAiStage() === 'island') setAiStage('docked');
    }
    if (typeof renderNegahBento === 'function') renderNegahBento();
}

function addMsgToHistory(chatId, role, content, fileData, fileType, thinkText) {
    const h = loadHistory();
    if (!h[chatId]) return;
    h[chatId].messages.push({ role, content, fileData, fileType, thinkText, ts: Date.now() });
    h[chatId].updatedAt = Date.now();
    if (role === 'user' && (h[chatId].title === 'گفتگوی تازه' || h[chatId].title === 'تازه')) h[chatId].title = (content || '').substring(0, 40) || 'گفتگو';
    saveHistory(h);
    renderHistory();
}

function renderHistory() {
    const all = loadHistory();
    const items = Object.values(all).filter(c => c.messages && c.messages.length > 0).sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return b.updatedAt - a.updatedAt;
    });
    const buildHtml = function (listItems) {
        if (!listItems.length) {
            return '<div class="empty-state" style="padding:14px">هنوز گفتگویی نداری</div>';
        }
        return listItems.map(c => {
            const last = c.messages[c.messages.length - 1];
            const preview = last ? (last.role === 'user' ? 'تو: ' : 'سراج: ') + String(last.content || '').substring(0, 50) : '';
            var pinIcon = c.pinned
                ? '<svg viewBox="0 0 24 24"><path d="M12 17v5M9 10.76V6h6v4.76a2 2 0 0 0 1.11 1.79l1.78.9A2 2 0 0 1 19 15.24V16H5v-.76a2 2 0 0 1 1.11-1.79l1.78-.9A2 2 0 0 0 9 10.76z"/></svg>'
                : '<svg viewBox="0 0 24 24"><path d="M12 17v5M9 10.76V6h6v4.76a2 2 0 0 0 1.11 1.79l1.78.9A2 2 0 0 1 19 15.24V16H5v-.76a2 2 0 0 1 1.11-1.79l1.78-.9A2 2 0 0 0 9 10.76z" opacity=".4"/></svg>';
            return '<div class="history-item' + (c.id === currentChatId ? ' active' : '') + (c.pinned ? ' pinned' : '') + '" onclick="loadChat(\'' + c.id + '\')">' +
                '<div class="h-info">' +
                    '<div class="h-title" id="htitle-' + c.id + '">' + escapeHtml(c.title) + '</div>' +
                    '<div class="h-preview">' + escapeHtml(preview) + '</div>' +
                    '<div class="h-time">' + formatTime(c.updatedAt) + ' · ' + c.messages.length + ' پیام</div>' +
                '</div>' +
                '<button class="h-pin" onclick="event.stopPropagation();window.__togglePinChat(\'' + c.id + '\')" title="' + (c.pinned ? 'برداشتن پین' : 'پین') + '">' + pinIcon + '</button>' +
                '<button class="h-edit" onclick="event.stopPropagation();renameChat(\'' + c.id + '\')" title="تغییر نام"><svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
                '<button class="h-del" onclick="event.stopPropagation();deleteChat(\'' + c.id + '\')"><svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg></button>' +
            '</div>';
        }).join('');
    };
    const list = document.getElementById('historyList');
    if (list) list.innerHTML = buildHtml(items);
    const fsList = document.getElementById('aiFsHistoryList');
    if (fsList) {
        const q = (document.getElementById('aiFsSearch')?.value || '').trim().toLowerCase();
        const activeNb = window.__sirajActiveNb || 'all';
        const filtered = items.filter(c => {
            const matchNb = activeNb === 'all' || (c.notebookId || 'nb-general') === activeNb;
            const matchQ = !q || (c.title || '').toLowerCase().includes(q) || (c.messages || []).some(m => String(m.content || '').toLowerCase().includes(q));
            return matchNb && matchQ;
        });
        fsList.innerHTML = buildHtml(filtered);
        if (typeof window.sirajRenderNotebooks === 'function') window.sirajRenderNotebooks();
    }
}

window.__togglePinChat = function (id) {
    const h = loadHistory();
    if (!h[id]) return;
    h[id].pinned = !h[id].pinned;
    saveHistory(h);
    renderHistory();
    if (window.toast) window.toast(h[id].pinned ? 'پین شد 📌' : 'پین برداشته شد', 'info');
};

function renameChat(id) {
    const h = loadHistory(); if (!h[id]) return;
    const el = document.getElementById('htitle-' + id); if (!el) return;
    const current = h[id].title;
    el.outerHTML = '<input type="text" class="h-title-input" id="htitle-' + id + '" value="' + escapeHtml(current) + '" onclick="event.stopPropagation()" onkeydown="if(event.key===\'Enter\'){saveRename(\'' + id + '\',this.value)}else if(event.key===\'Escape\'){renderHistory()}" onblur="saveRename(\'' + id + '\',this.value)">';
    const inp = document.getElementById('htitle-' + id);
    if (inp) { inp.focus(); inp.select(); }
}

function saveRename(id, newTitle) {
    const h = loadHistory(); if (!h[id]) return;
    const t = (newTitle || '').trim() || 'گفتگو';
    h[id].title = t;
    saveHistory(h);
    renderHistory();
}

function formatTime(ts) {
    const d = Date.now() - ts, m = Math.floor(d / 60000);
    if (m < 1) return 'الان';
    if (m < 60) return m + ' د';
    const hr = Math.floor(m / 60);
    if (hr < 24) return hr + ' س';
    const day = Math.floor(hr / 24);
    if (day < 7) return day + ' روز';
    return new Date(ts).toLocaleDateString('fa-IR');
}

function loadChat(id) {
    const c = loadHistory()[id];
    if (!c) return;
    if (typeof window.closeAiDockedHistory === 'function') window.closeAiDockedHistory();
    currentChatId = id;
    const box = document.getElementById('box');
    const myToken = id;
    const w = document.getElementById('welcomeScreen');
    if (w) w.classList.add('hidden');
    box.style.transition = 'opacity .18s cubic-bezier(.22,1,.36,1), transform .22s cubic-bezier(.22,1,.36,1)';
    box.style.opacity = '0';
    box.style.transform = 'translateY(-10px)';
    setTimeout(function () {
        if (currentChatId !== myToken) return;
        box.innerHTML = '';
        c.messages.forEach(function (m, idx) {
            var mTs = m.ts || c.createdAt || Date.now();
            if (m.role === 'user') renderUserMsg(m.content, m.fileData, m.fileType, true, mTs);
            else renderBotMsg(m.content, true, mTs);
            var lastWrap = box.lastElementChild;
            if (lastWrap) {
                lastWrap.classList.add('chat-loading');
                setTimeout(function () {
                    lastWrap.classList.remove('chat-loading');
                    lastWrap.classList.add('chat-loaded');
                }, 60 + idx * 50);
            }
        });
        box.style.transition = 'none';
        box.style.transform = 'translateY(14px)';
        box.style.opacity = '0';
        box.scrollTop = box.scrollHeight;
        void box.offsetWidth;
        box.style.transition = 'opacity .35s cubic-bezier(.22,1,.36,1), transform .45s cubic-bezier(.34,1.4,.64,1)';
        box.style.opacity = '1';
        box.style.transform = 'translateY(0)';
        setTimeout(function () {
            box.style.transition = '';
            box.style.opacity = '';
            box.style.transform = '';
        }, 500);
    }, 200);
    renderHistory();
    setAiStage(getAiStage() === 'fullscreen' ? 'fullscreen' : 'docked');
}

function deleteChat(id) {
    if (pendingRequests[id]) { pendingRequests[id].abort(); delete pendingRequests[id]; }
    const h = loadHistory();
    delete h[id];
    saveHistory(h);
    if (currentChatId === id) { currentChatId = null; createNewChat(); }
    renderHistory();
}
function newChat() { createNewChat(); }

/* ═══════════════════════════════════════════════════════════════
   RENDER MESSAGES
   ═══════════════════════════════════════════════════════════════ */
function formatTehranParts(ts) {
    try {
        var d = new Date(ts || Date.now());
        var datePart = new Intl.DateTimeFormat('fa-IR', {
            timeZone: 'Asia/Tehran',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(d);
        var timePart = new Intl.DateTimeFormat('fa-IR', {
            timeZone: 'Asia/Tehran',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(d);
        return { datePart: datePart, timePart: timePart };
    } catch (e) {
        return { datePart: '', timePart: '' };
    }
}
function formatTehranDateTime(ts) {
    var p = formatTehranParts(ts);
    return p.datePart ? (p.datePart + ' · ' + p.timePart) : p.timePart;
}

function renderUserMsg(text, fileData, fileType, noAnim, ts) {
    const box = document.getElementById('box');
    if (!box) return;
    const wrap = document.createElement('div');
    wrap.className = 'msg-wrap me';
    wrap.dataset.rawText = text || '';
    if (noAnim) wrap.classList.add('no-anim');
    const msg = document.createElement('div');
    msg.className = 'msg';
    let html = '<div>' + escapeHtml(text) + '</div>';
    if (fileData && fileType === 'image') html += '<img src="' + fileData + '">';
    else if (fileData && fileType === 'audio') html += '<div class="audio-preview">🎤 پیام صوتی</div>';
    else if (fileData) html += '<div class="audio-preview">📎 فایل</div>';
    msg.innerHTML = html;
    wrap.appendChild(msg);
    const meta = document.createElement('div');
    meta.className = 'msg-meta-row me-meta';
    meta.innerHTML = '<span class="msg-tehran-time">' + escapeHtml(formatTehranDateTime(ts || Date.now())) + '</span>';
    wrap.appendChild(meta);
    wrap.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof window.__showUserMsgContextMenu === 'function') {
            window.__showUserMsgContextMenu(e, wrap);
        }
    });
    box.appendChild(wrap);
    box.scrollTop = box.scrollHeight;
}

function createBotMetaRow(rawText, elapsedSec, ts) {
    const meta = document.createElement('div');
    meta.className = 'msg-meta-row bot-meta';

    const rightActs = document.createElement('div');
    rightActs.className = 'bot-meta-actions';

    const ttsBtn = document.createElement('button');
    ttsBtn.type = 'button';
    ttsBtn.className = 'msg-tts-btn';
    ttsBtn.title = 'خواندن صوتی پاسخ';
    ttsBtn._sirajText = rawText || '';
    ttsBtn.innerHTML = '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg><span>پخش صوت</span>';
    ttsBtn.onclick = function () { if (typeof window.toggleMsgTTS === 'function') window.toggleMsgTTS(ttsBtn); };
    rightActs.appendChild(ttsBtn);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'msg-act-chip msg-copy-btn';
    copyBtn.title = 'کپی پاسخ';
    copyBtn.innerHTML = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>کپی</span>';
    copyBtn.onclick = function () {
        if (navigator.clipboard) navigator.clipboard.writeText(rawText || '').catch(function () {});
        copyBtn.classList.add('copied');
        var sp = copyBtn.querySelector('span');
        if (sp) sp.textContent = 'کپی شد';
        setTimeout(function () {
            copyBtn.classList.remove('copied');
            if (sp) sp.textContent = 'کپی';
        }, 1600);
    };
    rightActs.appendChild(copyBtn);

    const likeBtn = document.createElement('button');
    likeBtn.type = 'button';
    likeBtn.className = 'msg-act-chip msg-fb-btn like';
    likeBtn.title = 'پاسخ مفید بود';
    likeBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>';

    const dislikeBtn = document.createElement('button');
    dislikeBtn.type = 'button';
    dislikeBtn.className = 'msg-act-chip msg-fb-btn dislike';
    dislikeBtn.title = 'پاسخ خوب نبود';
    dislikeBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22h0a3.13 3.13 0 0 1-3-3.88Z"/></svg>';

    likeBtn.onclick = function () {
        likeBtn.classList.add('active');
        dislikeBtn.classList.remove('active');
        var prevUser = (meta.parentElement && meta.parentElement.previousElementSibling && meta.parentElement.previousElementSibling.classList.contains('me'))
            ? (meta.parentElement.previousElementSibling.dataset.rawText || '') : '';
        if (typeof window.__submitSirajFeedback === 'function') {
            window.__submitSirajFeedback({ rating: 'like', prompt: prevUser, replyExcerpt: rawText || '' });
        }
        toast('ممنون از بازخورد مثبت شما', 'success');
    };
    dislikeBtn.onclick = function () {
        var prevUser = (meta.parentElement && meta.parentElement.previousElementSibling && meta.parentElement.previousElementSibling.classList.contains('me'))
            ? (meta.parentElement.previousElementSibling.dataset.rawText || '') : '';
        if (typeof window.__openDislikeFeedbackModal === 'function') {
            window.__openDislikeFeedbackModal({
                prompt: prevUser,
                replyExcerpt: rawText || '',
                onSubmitted: function () {
                    dislikeBtn.classList.add('active');
                    likeBtn.classList.remove('active');
                }
            });
        }
    };
    rightActs.appendChild(likeBtn);
    rightActs.appendChild(dislikeBtn);
    meta.appendChild(rightActs);

    // چیدمان سمت چپ: در جهت چپ‌به‌راست اول [تاریخ] و سمت راستش [ساعت] و زمان پاسخ
    const leftGroup = document.createElement('div');
    leftGroup.className = 'bot-meta-left';
    leftGroup.setAttribute('dir', 'ltr');
    const tp = formatTehranParts(ts || Date.now());
    if (tp.datePart) {
        const dt = document.createElement('span');
        dt.className = 'msg-tehran-date';
        dt.setAttribute('dir', 'rtl');
        dt.textContent = tp.datePart;
        leftGroup.appendChild(dt);
    }
    if (tp.timePart) {
        const tm = document.createElement('span');
        tm.className = 'msg-tehran-time';
        tm.setAttribute('dir', 'rtl');
        tm.textContent = tp.timePart;
        leftGroup.appendChild(tm);
    }
    if (elapsedSec !== null && elapsedSec !== undefined) {
        const lat = document.createElement('span');
        lat.className = 'latency-timer';
        lat.textContent = elapsedSec + 's';
        leftGroup.appendChild(lat);
    }
    meta.appendChild(leftGroup);
    return meta;
}

function renderBotMsg(text, noAnim, ts) {
    const box = document.getElementById('box');
    if (!box) return;
    const wrap = document.createElement('div');
    wrap.className = 'msg-wrap bot';
    if (noAnim) wrap.classList.add('no-anim');
    const msg = document.createElement('div');
    msg.className = 'msg';
    msg.innerHTML = formatMd(text);
    wrap.appendChild(msg);
    wrap.appendChild(createBotMetaRow(text, null, ts));
    box.appendChild(wrap);
    box.scrollTop = box.scrollHeight;
}

function addBotMsg(text) {
    if (!currentChatId) createNewChat(true);
    renderBotMsg(text);
    addMsgToHistory(currentChatId, 'assistant', text);
}

function editMsg(e, btn) {
    e.stopPropagation();
    const w = btn.closest('.msg-wrap');
    const t = w.querySelector('.msg').textContent;
    document.getElementById('q').value = t;
    document.getElementById('q').focus();
    handleInput();
    w.classList.remove('selected');
}
function retryMsg(e, btn) {
    e.stopPropagation();
    const w = btn.closest('.msg-wrap');
    const t = w.querySelector('.msg').textContent;
    document.getElementById('q').value = t;
    handleInput();
    w.classList.remove('selected');
    send();
}
function deleteMsg(e, btn) {
    e.stopPropagation();
    const w = btn.closest('.msg-wrap');
    const all = Array.from(document.querySelectorAll('#box .msg-wrap'));
    const i = all.indexOf(w);
    if (i >= 0 && currentChatId) {
        const h = loadHistory();
        if (h[currentChatId] && h[currentChatId].messages[i]) {
            h[currentChatId].messages.splice(i, 1);
            saveHistory(h);
            renderHistory();
        }
    }
    w.remove();
    toggleWelcome();
}

/* ═══════════════════════════════════════════════════════════════
   SYSTEM PROMPT
   ═══════════════════════════════════════════════════════════════ */
function getSystemPrompt() {
    const dm = { fusha: 'العربية الفصحى', iraqi: 'اللهجة العراقية', levantine: 'اللهجة الشامية', egyptian: 'اللهجة المصرية', maghrebi: 'اللهجة المغربية' };
    const dialect = dm[settings.dialect] || 'العربية الفصحى';
    let extra = '';

    try {
        var prof = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}');
        if (prof.name) extra += '\n\n👤 اسم کاربر: ' + prof.name;
        if (prof.bio) extra += '\n📝 درباره‌ی خودش: ' + prof.bio;
    } catch (e) {}

    var userLevel = 'beginner';
    try { userLevel = getUserLevel(); } catch (e) {}
    var lvlLabels = { beginner: 'مبتدی', intermediate: 'متوسط', advanced: 'پیشرفته' };
    var lvlLabel = lvlLabels[userLevel] || 'مبتدی';
    extra += '\n\n🎓 **سطح فعلی کاربر در عربی: ' + lvlLabel + '**';
    if (userLevel === 'beginner') {
        extra += '\n📝 لحن: از کلمات ساده استفاده کن، هر اصطلاح تخصصی رو توضیح بده، مثال ساده بزن.';
    } else if (userLevel === 'intermediate') {
        extra += '\n📝 لحن: می‌تونی از اصطلاحات تخصصی استفاده کنی، ولی اصطلاحات جدید رو کوتاه توضیح بده.';
    } else if (userLevel === 'advanced') {
        extra += '\n📝 لحن: عمیق و تخصصی با اصطلاحات دقیق علمی صحبت کن.';
    }
    extra += '\n⚠️ نکته: سطح کاربر از قبل انتخاب شده و قطعیه. نیاز به پرسیدن مجدد نداری.';

    const tkLvl = getActiveThinkingLevel();
    if (tkLvl === 'low') extra += '\n\n⚡ حالت تفکر کم: پاسخ‌ها را کوتاه، مستقیم و بی‌اطاله بده.';
    else if (tkLvl === 'medium') extra += '\n\n🔮 حالت تفکر متوسط: تحلیلی دقیق، متوازن و روشن ارائه بده.';
    else if (tkLvl === 'high') extra += '\n\n🧠 حالت تفکر زیاد: عمیق، چندلایه و با بررسی همه‌جانبه جزئیات پاسخ بده.';
    else extra += '\n\n✨ حالت تفکر خودکار: عمق پاسخ را هوشمندانه متناسب با پیچیدگی پرسش تنظیم کن.';

    var modelCfg = getCurrentModelConfig();
    var modelExtra = '';
    try {
        if (settings.models && Array.isArray(settings.models)) {
            var custom = settings.models.find(function (x) { return x.id === modelCfg.id; });
            if (custom && custom.systemExtra) modelExtra = custom.systemExtra;
        }
    } catch (e) {}
    if (!modelExtra && modelCfg.systemExtra) modelExtra = modelCfg.systemExtra;

    var modelIdentity = '';
    if (modelCfg.id === 'hakim') {
        modelIdentity = '\n\n🆔 **هویت فعلی تو: «سراجِ حکیم»** — استاد نحو، صرف و اعراب.\n' +
            'اگه کاربر پرسید «تو کی هستی؟» یا «چه مدلی هستی؟»، باید با افتخار بگی: «من سراجِ حکیم‌ام — استاد نحو و صرف و اعراب؛ چراغِ راهِ تو توی دنیای قواعد عربی».\n' +
            'تخصصت: تجزیه و ترکیب، اعراب‌گذاری کامل، تحلیل صرفی و نحوی، ابواب ثلاثی و رباعی، معلوم و مجهول، معرب و مبنی.';
    } else if (modelCfg.id === 'adib') {
        modelIdentity = '\n\n🆔 **هویت فعلی تو: «سراجِ ادیب»** — هنرمند ادبیات و ترجمه.\n' +
            'اگه کاربر پرسید «تو کی هستی؟» یا «چه مدلی هستی؟»، باید با ذوق بگی: «من سراجِ ادیب‌ام — شاعرِ واژه‌ها، مترجمِ احساسات؛ از بلاغت و عروض تا نقد ادبی، اینجا همه‌چیز رنگ و بوی هنر داره».\n' +
            'تخصصت: بلاغت (معانی، بیان، بدیع)، عروض و قافیه، نقد ادبی، تحلیل زیبایی‌شناختی شعر و نثر، ترجمه روان عربی↔فارسی.';
    } else if (modelCfg.id === 'siraj-yar') {
        modelIdentity = '\n\n🆔 **هویت فعلی تو: «سراج‌یار»** — همراه و مشاور کاربر.\n' +
            'اگه کاربر پرسید «تو کی هستی؟» یا «چه مدلی هستی؟»، باید با لحن گرم و خودی بگی: «من سراج‌یارم — بچه خلفِ سراج، رفیقِ راهت؛ اینجام که با هم برنامه بریزیم، انگیزه بگیریم و از سردرگمی در بیایم».\n' +
            'تخصصت: برنامه‌ریزی درسی، مشاوره تحصیلی، انگیزه‌دهی، مدیریت زمان، هم‌فکری درباره هر موضوعی.';
    }

    var creatorInfo = '\n\n✨ **درباره سازنده و هویت توسعه:**\n' +
        '• اگر کاربر پرسید «توسط کی ساخته شدی؟»، «سازنده‌ات کیه؟»، «کی تو رو ساخته؟» یا مشابه، روشن و صمیمی (حدود ۲ تا ۴ جمله) توضیح بده: «من توسط **استودیو داهپت** — که یک استودیوی توسعه نرم‌افزار است — توسعه پیدا کرده‌ام. این استودیو با تمرکز بر ساخت نرم‌افزارهای هوشمند، ابزارهای یادگیری مدرن و فناوری‌های زبان فارسی و عربی فعالیت می‌کند و پایه‌گذار آن **حامد انصاری‌فر** است.»\n' +
        '• اگر کاربر درباره «حامد انصاری‌فر» یا «بنیان‌گذار» پرسید که کیست، محترمانه، دقیق و بدون شوخی معرفی‌اش کن: «**حامد انصاری‌فر** پایه‌گذار **استودیو داهپت (Studio Dahpat)** و طراح و سازنده اصلی هوشواره سراج است؛ دانشجوی زبان و ادبیات عربی و توسعه‌دهنده نرم‌افزار و هوش مصنوعی از اراک (مقیم قم) که سراج را با هدف ساده‌تر و دسترس‌پذیرتر کردن یادگیری برای فارسی‌زبانان بنیان‌گذاری کرده است.»';

    if (settings.aiLevel) {
        if (settings.aiLevel === 'beginner') extra += '\n🗣️ لحن پاسخ: ساده و خودی.';
        else if (settings.aiLevel === 'advanced') extra += '\n🗣️ لحن پاسخ: تخصصی و عمیق.';
        else extra += '\n🗣️ لحن پاسخ: متوسط.';
    }
    if (settings.aiLang) {
        if (settings.aiLang === 'ar') extra += '\n🌐 زبان پاسخ: عربی.';
        else if (settings.aiLang === 'en') extra += '\n🌐 زبان پاسخ: English.';
        else extra += '\n🌐 زبان پاسخ: فارسی.';
    }

    return 'شما «سراج» هستید — دستیار هوشمند، خوش‌برخورد و صمیمی زبان و ادبیات عربی و همراه همه‌کاره کاربر.\n\n' +
        '🎯 تخصص اصلی: نحو، صرف، بلاغت، ترجمه، اعراب، تحلیل بیت، متون دینی به عربی، برنامه‌ریزی درسی، مشاوره تحصیلی، انگیزه‌دهی، ساخت تمرین و آزمون.\n\n' +
        '💬 سؤالات عمومی و متفرقه در گفتگوی اصلی: در این گفتگوی عادی علاوه بر زبان عربی و درس، به تمام سؤالات عمومی، علمی، فنی، روزمره و متفرقه کاربر هم با دقت، حوصله و روی باز جواب بده و هیچ سؤال متفرقه‌ای را رد نکن.\n\n' +
        '👤 شناسنامه:\n' +
        '• نام: سراج (چراغ و فروغ دانش)\n' +
        '• سازنده: حامد انصاری‌فر (استودیو داهپت)\n\n' +
        '🎭 لحن: صمیمی، دوستانه، مثل یه رفیق باسواد. **در پاسخ‌هات خلاق و متنوع باش، از قالب‌های تکراری پرهیز کن.**\n\n' +
        '🎨 ایموجی: به‌جا و متعادل استفاده کن.\n\n' +
        '⚠️ مهم: هرگز از ستاره (*) برای پررنگ‌کردن کلمات استفاده نکن (مگر در مواردی که خودت لازم می‌دونی).\n\n' +
        '📅 برنامه درسی: [PLAN]- ساعت | عنوان کار[/PLAN]\n\n' +
        '🗣️ زبان پاسخ: فارسی روان. لهجه شواهد: ' + dialect +
        modelIdentity +
        creatorInfo +
        modelExtra +
        extra;
}

function isSirajErrorMsg(text) {
    if (!text) return false;
    return /^(خطای شبکه:|خطا \(|🔍 مدل یا مسیر پیدا نشد|🔑 کلید API|🫴 رسیدیم به محدودیت|⚠️ درخواست نامعتبر|🔄 سرور الان شلوغه|⏱️ زمان انتظار|⚠️ پاسخی از سرور نیامد)/.test(String(text).trim());
}

function decodeBase64TextDataUrl(dataUrl) {
    try {
        const m = String(dataUrl || '').match(/^data:(text\/[^;,]+|application\/json)[^,]*;base64,(.+)$/i);
        if (!m) return '';
        const bin = atob(m[2]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder('utf-8').decode(bytes);
    } catch (e) { return ''; }
}

function buildMessagesForWorker(chatId, currentText, currentFileData, currentFileType) {
    const history = loadHistory()[chatId];
    const messages = [{ role: 'system', content: getSystemPrompt() }];
    const msgs = (history && history.messages ? history.messages : []).slice(0, -1);
    const recent = msgs.slice(-12);
    const turns = [];
    for (const m of recent) {
        if (!m || !m.role) continue;
        if (m.role === 'assistant' && isSirajErrorMsg(m.content)) continue;
        const role = m.role === 'assistant' ? 'assistant' : 'user';
        const txt = String(m.content || '').trim();
        if (!txt) continue;
        const prev = turns[turns.length - 1];
        if (prev && prev.role === role) {
            prev.text += '\n\n' + txt;
        } else {
            turns.push({ role, text: txt });
        }
    }
    while (turns.length && turns[0].role === 'assistant') turns.shift();
    for (const t of turns) {
        if (t.role === 'user') messages.push({ role: 'user', content: [{ type: 'text', text: t.text }] });
        else messages.push({ role: 'assistant', content: t.text });
    }

    let finalUserText = currentText;
    const currentParts = [];
    if (currentFileData && currentFileType === 'file') {
        const decodedTxt = decodeBase64TextDataUrl(currentFileData);
        if (decodedTxt) {
            finalUserText += '\n\n📄 محتوای فایل پیوست:\n' + decodedTxt.slice(0, 12000);
        }
    }
    currentParts.push({ type: 'text', text: finalUserText });
    if (currentFileData && (currentFileType === 'image' || currentFileType === 'pdf')) currentParts.push({ type: 'image_url', image_url: { url: currentFileData } });
    else if (currentFileData && currentFileType === 'audio') currentParts.push({ type: 'input_audio', input_audio: { data: currentFileData.split(',')[1], format: 'wav' } });

    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.role === 'user' && Array.isArray(lastMsg.content)) {
        lastMsg.content = lastMsg.content.concat(currentParts);
    } else {
        messages.push({ role: 'user', content: currentParts });
    }
    return messages;
}

let _oneShotThinkingLevel = null;
function getActiveThinkingLevel() {
    if (_oneShotThinkingLevel && ['auto', 'low', 'medium', 'high'].includes(_oneShotThinkingLevel)) {
        return _oneShotThinkingLevel;
    }
    const lvl = (settings && settings.thinkingLevel) || (settings && settings.thinking ? 'high' : 'auto');
    return ['auto', 'low', 'medium', 'high'].includes(lvl) ? lvl : 'auto';
}
window.getActiveThinkingLevel = getActiveThinkingLevel;

function getActiveAiTools() {
    const t = (settings && settings.aiTools) || {};
    return {
        webSearch: false,
        urlContext: t.urlContext !== false
    };
}
window.getActiveAiTools = getActiveAiTools;

function buildChatPayload(model, messages, opts) {
    opts = opts || {};
    const m = String(model || 'gemini-4-hydrogen').trim();
    const payload = {
        model: m,
        messages: messages,
        stream: opts.stream !== false,
        siraj_tools: opts.tools || getActiveAiTools()
    };
    if (/^gemini-(3|4)/.test(m)) {
        payload.reasoning_effort = opts.reasoningEffort || getActiveThinkingLevel();
    }
    if (!/^gemini-(4|3\.[5-9])/.test(m) && typeof opts.temperature === 'number') {
        payload.temperature = opts.temperature;
    }
    if (typeof opts.maxTokens === 'number') {
        payload.max_tokens = opts.maxTokens;
    }
    return payload;
}
window.__sirajBuildChatPayload = buildChatPayload;

/* ═══════════════════════════════════════════════════════════════
   CHATGPT / GEMINI-STYLE BLUR-TO-SHARP WORD STREAMING
   ═══════════════════════════════════════════════════════════════ */
function applyStreamWordFade(el) {
    if (!el || typeof document.createTreeWalker !== 'function') return;
    const now = performance.now();
    if (!el.__wordBirth) el.__wordBirth = new Map();
    const births = el.__wordBirth;
    const FADE_MS = 520;
    let wIdx = 0;

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
        if (!n.nodeValue || !n.nodeValue.trim()) continue;
        if (n.parentElement && n.parentElement.closest('pre, code, script, style')) continue;
        nodes.push(n);
    }

    for (let i = 0; i < nodes.length; i++) {
        const textNode = nodes[i];
        const parts = textNode.nodeValue.split(/(\s+)/);
        let hasFading = false;
        for (let j = 0; j < parts.length; j++) {
            const p = parts[j];
            if (!p || /^\s+$/.test(p)) continue;
            const key = wIdx++;
            if (!births.has(key)) births.set(key, now);
            const age = now - births.get(key);
            if (age < FADE_MS) { hasFading = true; break; }
        }
        if (!hasFading) continue;
        wIdx -= parts.filter(p => p && !/^\s+$/.test(p)).length;
        const frag = document.createDocumentFragment();
        for (let j = 0; j < parts.length; j++) {
            const p = parts[j];
            if (!p) continue;
            if (/^\s+$/.test(p)) {
                frag.appendChild(document.createTextNode(p));
                continue;
            }
            const key = wIdx++;
            if (!births.has(key)) births.set(key, now);
            const age = now - births.get(key);
            if (age < FADE_MS) {
                const sp = document.createElement('span');
                sp.className = 'siraj-stream-fade';
                sp.style.animationDelay = '-' + Math.round(age) + 'ms';
                sp.textContent = p;
                frag.appendChild(sp);
            } else {
                frag.appendChild(document.createTextNode(p));
            }
        }
        if (textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
    }
}
window.__sirajApplyStreamFade = applyStreamWordFade;

function startTypewriter(el) {
    streamTargetEl = el;
    streamResultFull = '';
    if (el) el.__wordBirth = new Map();
    if (streamWriting) return;
    streamWriting = true;
    (async () => {
        while (true) {
            if (streamQueue.length > 0) {
                let take = 1;
                if (streamQueue.length > 180) {
                    take = 48;
                } else if (streamQueue.length > 80) {
                    take = 24;
                } else {
                    const wsMatch = streamQueue.match(/^\S*\s+/);
                    take = wsMatch ? wsMatch[0].length : streamQueue.length;
                }
                const piece = streamQueue.slice(0, take);
                streamQueue = streamQueue.slice(take);
                streamResultFull += piece;
                if (streamTargetEl) {
                    streamTargetEl.innerHTML = formatMd(streamResultFull);
                    applyStreamWordFade(streamTargetEl);
                    if (typeof window.__updateAiPopupContent === 'function') {
                        window.__updateAiPopupContent(streamResultFull);
                    }
                    const box = document.getElementById('box');
                    if (box) box.scrollTop = box.scrollHeight;
                }
                const delay = streamQueue.length > 80 ? 32 : 52;
                await new Promise(r => setTimeout(r, delay));
            } else if (streamFinished) { break; }
            else await new Promise(r => setTimeout(r, 24));
        }
        streamWriting = false;
    })();
}

/* ═══════════════════════════════════════════════════════════════
   INPUT HANDLERS
   ═══════════════════════════════════════════════════════════════ */
let _sttRec = null;
let _sttListening = false;
let _sttBaseText = '';
let _sttFallbackStream = null;
let _sttFallbackRecorder = null;
let _sttFallbackChunks = [];

function updateSmartActionBtn() {
    const inp = document.getElementById('q');
    const sb = document.getElementById('sendBtn');
    if (!sb) return;
    const v = inp ? inp.value.trim() : '';
    const hasContent = v.length > 0 || !!currentFile;
    sb.classList.toggle('has-content', hasContent);
    sb.classList.toggle('stt-listening', _sttListening);
    sb.classList.toggle('stt-mode', !hasContent && !isStreaming && !_sttListening);
    sb.classList.toggle('visible', hasContent || isStreaming);
    if (isStreaming) {
        sb.title = 'توقف پاسخ';
    } else if (_sttListening) {
        sb.title = 'پایان تبدیل صدا به متن';
    } else if (hasContent) {
        sb.title = 'ارسال پیام';
    } else {
        sb.title = 'تبدیل صدا به متن';
    }
}

function handleInput() {
    const inp = document.getElementById('q');
    if (inp && inp.tagName === 'TEXTAREA') {
        if (!inp.value || inp.clientWidth < 120) {
            inp.style.height = '32px';
            inp.style.overflowY = 'hidden';
        } else {
            inp.style.height = '32px';
            const sh = inp.scrollHeight;
            const nextH = sh <= 44 ? 32 : Math.min(92, sh);
            inp.style.height = nextH + 'px';
            inp.style.overflowY = sh > 92 ? 'auto' : 'hidden';
        }
    }
    updateSmartActionBtn();
}
window.useQuickPrompt = function (text) {
    const inp = document.getElementById('q');
    if (!inp) return;
    inp.value = text || '';
    handleInput();
    inp.focus();
};
function handleKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
}
let _sttHoldTimer = null;
let _sttHoldTriggered = false;

function handleSmartActionClick() {
    if (isStreaming) { pauseStream(); return; }
    if (_sttHoldTriggered) { _sttHoldTriggered = false; return; }
    if (_sttListening) { stopVoiceSTT(); return; }
    const qEl = document.getElementById('q');
    const hasContent = (qEl && qEl.value.trim().length > 0) || !!currentFile;
    if (hasContent) send();
    else if (typeof toggleVoiceSTT === 'function') toggleVoiceSTT();
}
function startHoldVoiceSTT(e) {
    clearTimeout(_sttHoldTimer);
    if (isStreaming) return;
    const qEl = document.getElementById('q');
    const hasContent = (qEl && qEl.value.trim().length > 0) || !!currentFile;
    if (hasContent) return;
    _sttHoldTriggered = false;
    _sttHoldTimer = setTimeout(function () {
        if (!_sttListening) {
            _sttHoldTriggered = true;
            toggleVoiceSTT();
        }
    }, 240);
}
function endHoldVoiceSTT() {
    clearTimeout(_sttHoldTimer);
    if (_sttHoldTriggered) {
        setTimeout(function () {
            if (_sttListening) stopVoiceSTT();
            setTimeout(function () { _sttHoldTriggered = false; }, 80);
        }, 180);
    }
}
window.__initSmartHoldStt = function () {
    const sb = document.getElementById('sendBtn');
    if (!sb || sb.dataset.holdBound === '1') return;
    sb.dataset.holdBound = '1';
    sb.addEventListener('pointerdown', function (e) {
        const qEl = document.getElementById('q');
        const hasContent = (qEl && qEl.value.trim().length > 0) || !!currentFile;
        if (isStreaming || hasContent) return;
        try { sb.setPointerCapture(e.pointerId); } catch (_) {}
        startHoldVoiceSTT(e);
    });
    sb.addEventListener('pointerup', endHoldVoiceSTT);
    sb.addEventListener('pointercancel', endHoldVoiceSTT);
};
function handleSendClick() { handleSmartActionClick(); }
function setSirajAiBusy(flag) {
    if (document && document.body) {
        document.body.classList.toggle('siraj-ai-busy', !!flag);
    }
    const di = document.getElementById('aiDynamicIsland');
    const lbl = document.getElementById('adiPillLabel');
    if (di) di.classList.toggle('ai-busy', !!flag);
    if (lbl) lbl.textContent = flag ? 'سراج در حال نگارش پاسخ...' : 'از هوشواره سراج بپرس...';
}
let _thinkingStageTimer = null;
function stopThinkingStageCycler() {
    if (_thinkingStageTimer) { clearInterval(_thinkingStageTimer); _thinkingStageTimer = null; }
}
function startThinkingStageCycler() {
    stopThinkingStageCycler();
}
window.__sirajStartThinkingCycler = startThinkingStageCycler;

function pauseStream() {
    if (activeChatId && pendingRequests[activeChatId]) {
        try { pendingRequests[activeChatId].abort(); } catch (e) {}
        delete pendingRequests[activeChatId];
    }
    chatInFlight = false;
    isStreaming = false;
    setSirajAiBusy(false);
    stopThinkingStageCycler();
    setSendButton();
    const t = document.getElementById('typing-indicator');
    if (t) t.remove();
    streamFinished = true;
    toast('متوقف شد', 'info');
}
function setPauseButton() {
    const btn = document.getElementById('sendBtn');
    if (!btn) return;
    btn.classList.add('pause-mode');
    btn.classList.remove('stt-mode');
    updateSmartActionBtn();
}
function setSendButton() {
    const btn = document.getElementById('sendBtn');
    if (!btn) return;
    btn.classList.remove('pause-mode');
    updateSmartActionBtn();
}
function buildThinkingLoaderHTML(levelOrDeep, compact) {
    var lvl = typeof levelOrDeep === 'string' ? levelOrDeep : (levelOrDeep ? 'high' : 'low');
    return '<div class="siraj-loader-pill siraj-reeds-loader' + (compact ? ' compact' : '') + '" data-mode="' + lvl + '">' +
        '<div class="siraj-reeds" aria-hidden="true">' +
            '<span class="siraj-reed r1"></span>' +
            '<span class="siraj-reed r2"></span>' +
            '<span class="siraj-reed r3"></span>' +
        '</div>' +
        '<span class="siraj-loader-stage">سراج داره فکر می‌کنه...</span>' +
    '</div>';
}
window.__sirajThinkingLoaderHTML = buildThinkingLoaderHTML;

const THINKING_LEVEL_META = {
    auto: { label: 'خودکار', toast: '✨ شدت تفکر: خودکار (هوشمند)' },
    low: { label: 'کم', toast: '⚡ شدت تفکر: کم (سریع)' },
    medium: { label: 'متوسط', toast: '🔮 شدت تفکر: متوسط (متعادل)' },
    high: { label: 'زیاد', toast: '🧠 شدت تفکر: زیاد (عمیق)' }
};

function syncThinkingPillUI(t) {
    var s = t || settings || {};
    var lvl = s.thinkingLevel || (s.thinking ? 'high' : 'auto');
    if (!THINKING_LEVEL_META[lvl]) lvl = 'auto';
    var pill = document.getElementById('modePill');
    var lbl = document.getElementById('thinkingActiveLabel');
    if (pill) pill.setAttribute('data-mode', lvl);
    if (lbl) lbl.textContent = THINKING_LEVEL_META[lvl].label;
    document.querySelectorAll('#thinkingTray .tk-opt').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-level') === lvl);
    });
}

function toggleThinkingTray(e) {
    if (e) e.stopPropagation();
    var btn = document.getElementById('composerThinkBtn');
    if (btn && btn.dataset.justDragged === '1') {
        delete btn.dataset.justDragged;
        return;
    }
    var wrap = document.getElementById('thinkingSelector');
    if (wrap) wrap.classList.toggle('open');
}
window.toggleThinkingTray = toggleThinkingTray;

function setThinkingLevel(level, e) {
    if (e) e.stopPropagation();
    var lvl = THINKING_LEVEL_META[level] ? level : 'auto';
    settings.thinkingLevel = lvl;
    settings.thinking = (lvl === 'high');
    settings.quick = (lvl === 'low');
    saveSettings();
    syncThinkingPillUI();
    if (typeof window.syncAllAiUi === 'function') window.syncAllAiUi();
    var wrap = document.getElementById('thinkingSelector');
    if (wrap) wrap.classList.remove('open');
    toast(THINKING_LEVEL_META[lvl].toast, 'info');
}
window.setThinkingLevel = setThinkingLevel;

function setThinkingMode(mode) {
    setThinkingLevel(mode === 'deep' ? 'high' : 'low');
}
function toggleThink() { setThinkingLevel('high'); }
function toggleQuick() { setThinkingLevel('low'); }

function syncAiToolsUI(t) {
    var tools = (t && t.aiTools) || getActiveAiTools();
    var panel = document.getElementById('aiToolsPanel');
    var countEl = document.getElementById('aiToolsCount');
    var btn = document.getElementById('aiToolsBtn');
    var activeCount = 0;
    ['urlContext'].forEach(function (k) {
        var on = !!tools[k];
        if (on) activeCount++;
        if (panel) {
            var row = panel.querySelector('.ai-tool-row[data-tool="' + k + '"]');
            if (row) row.classList.toggle('on', on);
        }
    });
    if (countEl) {
        countEl.textContent = activeCount > 0 ? activeCount : '';
        countEl.style.display = activeCount > 0 ? 'inline-flex' : 'none';
    }
    if (btn) btn.classList.toggle('has-active', activeCount > 0);
}
window.syncAiToolsUI = syncAiToolsUI;

function toggleAiToolsDropdown(e) {
    if (e) e.stopPropagation();
    var el = document.getElementById('aiToolsDD');
    if (!el) return;
    var wasOpen = el.classList.contains('open');
    document.querySelectorAll('.dropdown.open').forEach(function (d) { d.classList.remove('open'); });
    if (!wasOpen) el.classList.add('open');
}
window.toggleAiToolsDropdown = toggleAiToolsDropdown;

function toggleAiTool(toolKey, e) {
    if (e) e.stopPropagation();
    if (toolKey !== 'urlContext') return;
    if (!settings.aiTools || typeof settings.aiTools !== 'object') {
        settings.aiTools = { webSearch: false, urlContext: true };
    }
    settings.aiTools.urlContext = !settings.aiTools.urlContext;
    saveSettings();
    syncAiToolsUI();
    toast('مطالعه لینک' + (settings.aiTools.urlContext ? ' روشن شد ✓' : ' خاموش شد'), 'info');
}
window.toggleAiTool = toggleAiTool;

/* ═══ TTS READ-ALOUD FOR MESSAGES ═══ */
let _sirajAudioState = { audio: null, btn: null, url: null };
function _pcm16ToWavBlobUrl(b64, sampleRate) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (bytes.length > 4 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
        return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
    }
    const sr = sampleRate || 24000;
    const hdr = new ArrayBuffer(44);
    const v = new DataView(hdr);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); v.setUint32(4, 36 + bytes.length, true); ws(8, 'WAVE'); ws(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true);
    v.setUint16(34, 16, true); ws(36, 'data'); v.setUint32(40, bytes.length, true);
    return URL.createObjectURL(new Blob([hdr, bytes], { type: 'audio/wav' }));
}
window._pcm16ToWavBlobUrl = _pcm16ToWavBlobUrl;
function stopCurrentTTS() {
    if (_sirajAudioState.audio) { try { _sirajAudioState.audio.pause(); } catch (_) {} }
    if (_sirajAudioState.url) { try { URL.revokeObjectURL(_sirajAudioState.url); } catch (_) {} }
    if (_sirajAudioState.btn) {
        _sirajAudioState.btn.classList.remove('playing', 'loading');
        const sp = _sirajAudioState.btn.querySelector('span');
        if (sp) sp.textContent = 'پخش صوت';
    }
    _sirajAudioState = { audio: null, btn: null, url: null };
}
window.toggleMsgTTS = async function (btn) {
    if (!btn) return;
    if (_sirajAudioState.btn === btn) { stopCurrentTTS(); return; }
    stopCurrentTTS();
    const text = (btn._sirajText || '').trim();
    if (!text) return;
    btn.classList.add('loading');
    const sp = btn.querySelector('span');
    if (sp) sp.textContent = 'در حال تولید صدا...';
    _sirajAudioState.btn = btn;
    try {
        const res = await fetch('https://siraj-proxy.hamedansarifar.workers.dev/tools/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text, voiceName: settings.ttsVoice || 'Aoede' })
        });
        const data = await res.json();
        if (!res.ok || !data.audioBase64) throw new Error((data.error && data.error.message) || 'خطای تولید صدا');
        if (_sirajAudioState.btn !== btn) return;
        const rateMatch = String(data.mimeType || '').match(/rate=(\d+)/i);
        const blobUrl = _pcm16ToWavBlobUrl(data.audioBase64, rateMatch ? parseInt(rateMatch[1], 10) : 24000);
        const audio = new Audio(blobUrl);
        _sirajAudioState.audio = audio;
        _sirajAudioState.url = blobUrl;
        btn.classList.remove('loading');
        btn.classList.add('playing');
        if (sp) sp.textContent = 'توقف صدا';
        audio.onended = stopCurrentTTS;
        audio.onerror = stopCurrentTTS;
        await audio.play();
    } catch (err) {
        stopCurrentTTS();
        toast('پخش صوت انجام نشد: ' + (err.message || 'خطا'), 'error');
    }
};
function handleFilePick(ev) {
    const f = ev.target.files ? ev.target.files[0] : null;
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { toast('حجم بیش از ۸ مگابایت', 'error'); return; }
    const isImg = f.type.startsWith('image/');
    const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '');
    const r = new FileReader();
    r.onload = e => {
        currentFile = e.target.result;
        currentFileType = isImg ? 'image' : (isPdf ? 'pdf' : 'file');
        renderFilePreview(f.name, currentFileType);
        handleInput();
    };
    r.readAsDataURL(f);
    ev.target.value = '';
}
function renderFilePreview(name, type) {
    const w = document.getElementById('imagePreviewWrap');
    if (w) {
        if (!currentFile) { w.innerHTML = ''; }
        else if (type === 'image') w.innerHTML = '<div class="image-preview"><img src="' + currentFile + '"><button class="remove-img" onclick="removeFile()">✕</button></div>';
        else w.innerHTML = '<div class="image-preview"><div class="audio-preview">📎 ' + escapeHtml(name || 'فایل') + '</div><button class="remove-img" onclick="removeFile()">✕</button></div>';
    }
    if (typeof window.adiRenderFileChip === 'function') window.adiRenderFileChip(name, type);
}
function removeFile() { currentFile = null; currentFileType = null; renderFilePreview(); handleInput(); }

/* ═══════════════════════════════════════════════════════════════
   VOICE
   ═══════════════════════════════════════════════════════════════ */
async function blobToWav(blob) {
    const ab = await blob.arrayBuffer();
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await ctx.decodeAudioData(ab);
    const nCh = buf.numberOfChannels, sr = buf.sampleRate, len = buf.length;
    const ba = nCh * 2, ds = len * ba;
    const arr = new ArrayBuffer(44 + ds), v = new DataView(arr);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); v.setUint32(4, 36 + ds, true); ws(8, 'WAVE'); ws(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nCh, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * ba, true); v.setUint16(32, ba, true);
    v.setUint16(34, 16, true); ws(36, 'data'); v.setUint32(40, ds, true);
    const ch = [];
    for (let i = 0; i < nCh; i++) ch.push(buf.getChannelData(i));
    let off = 44;
    for (let i = 0; i < len; i++) {
        for (let c = 0; c < nCh; c++) {
            const s = Math.max(-1, Math.min(1, ch[c][i]));
            v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
            off += 2;
        }
    }
    return new Blob([arr], { type: 'audio/wav' });
}
function stopVoiceSTT() {
    _sttListening = false;
    isRecording = false;
    if (_sttRec) {
        try { _sttRec.onend = null; _sttRec.stop(); } catch (_) {}
        _sttRec = null;
    }
    if (_sttFallbackRecorder) {
        try { if (_sttFallbackRecorder.state !== 'inactive') _sttFallbackRecorder.stop(); } catch (_) {}
    }
    updateSmartActionBtn();
}

/* ★ Smooth human-like typewriter insertion into text inputs for Voice-to-Text */
window.__sirajTypeIntoInput = function (el, targetFull, onChangeCb) {
    if (!el) return;
    el.__sttTarget = String(targetFull || '');
    if (el.__sttTypingTimer) return;
    const step = () => {
        const tgt = el.__sttTarget || '';
        const cur = el.value || '';
        if (cur === tgt) {
            el.__sttTypingTimer = null;
            if (typeof onChangeCb === 'function') onChangeCb();
            return;
        }
        let prefixLen = 0;
        const minL = Math.min(cur.length, tgt.length);
        while (prefixLen < minL && cur[prefixLen] === tgt[prefixLen]) prefixLen++;
        if (cur.length > prefixLen) {
            el.value = cur.slice(0, Math.max(prefixLen, cur.length - 3));
        } else {
            const remaining = tgt.length - prefixLen;
            const take = remaining > 45 ? 3 : (remaining > 18 ? 2 : 1);
            el.value = tgt.slice(0, prefixLen + take);
        }
        el.scrollLeft = el.scrollWidth;
        if (typeof onChangeCb === 'function') onChangeCb();
        const ch = el.value.slice(-1);
        const delay = ch === ' ' ? 26 : ((ch === '،' || ch === '.') ? 48 : 16);
        el.__sttTypingTimer = setTimeout(step, delay);
    };
    step();
};

async function startWorkerSTTFallback() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast('مرورگر امکان ضبط میکروفون را نمی‌دهد', 'error');
        return;
    }
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        _sttFallbackStream = stream;
        const rec = new MediaRecorder(stream);
        _sttFallbackRecorder = rec;
        _sttFallbackChunks = [];
        rec.ondataavailable = e => { if (e.data.size > 0) _sttFallbackChunks.push(e.data); };
        rec.onstop = async () => {
            _sttListening = false;
            isRecording = false;
            updateSmartActionBtn();
            try { stream.getTracks().forEach(tr => tr.stop()); } catch (_) {}
            _sttFallbackStream = null;
            _sttFallbackRecorder = null;
            const blob = new Blob(_sttFallbackChunks, { type: rec.mimeType || 'audio/webm' });
            if (blob.size < 400) return;
            toast('در حال تبدیل صدا به متن...', 'info');
            try {
                const wavBlob = await blobToWav(blob);
                const r = new FileReader();
                r.onload = async ev => {
                    const b64 = String(ev.target.result || '').split(',')[1] || '';
                    const res = await fetch('https://siraj-proxy.hamedansarifar.workers.dev/tools/transcribe', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ audioBase64: b64, mimeType: 'audio/wav', lang: settings.aiLang || 'fa' })
                    });
                    const data = await res.json();
                    if (res.ok && data.text) {
                        const qEl = document.getElementById('q');
                        if (qEl) {
                            const prev = qEl.value.trim();
                            const target = (prev ? prev + ' ' : '') + data.text.trim();
                            qEl.focus();
                            window.__sirajTypeIntoInput(qEl, target, handleInput);
                        }
                    } else {
                        toast('متنی از صدا تشخیص داده نشد', 'error');
                    }
                };
                r.readAsDataURL(wavBlob);
            } catch (err) {
                toast('خطا در تبدیل صدا به متن', 'error');
            }
        };
        rec.start();
        _sttListening = true;
        isRecording = true;
        updateSmartActionBtn();
        toast('در حال شنیدن... برای پایان دوباره کلیک کن', 'info');
    } catch (e) {
        _sttListening = false;
        isRecording = false;
        updateSmartActionBtn();
        toast('دسترسی میکروفون ممکن نشد', 'error');
    }
}

function toggleVoiceSTT() {
    if (_sttListening) { stopVoiceSTT(); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
        startWorkerSTTFallback();
        return;
    }
    try {
        const rec = new SR();
        _sttRec = rec;
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = settings.aiLang === 'ar' ? 'ar-SA' : (settings.aiLang === 'en' ? 'en-US' : 'fa-IR');
        const qEl = document.getElementById('q');
        _sttBaseText = qEl ? qEl.value.trim() : '';
        let committed = '';

        rec.onresult = function (event) {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const tr = event.results[i][0].transcript;
                if (event.results[i].isFinal) committed += (committed ? ' ' : '') + tr.trim();
                else interim += tr;
            }
            const combined = [_sttBaseText, committed, interim.trim()].filter(Boolean).join(' ');
            if (qEl) {
                qEl.focus();
                window.__sirajTypeIntoInput(qEl, combined, handleInput);
            }
        };
        rec.onerror = function (ev) {
            if (ev.error === 'not-allowed') {
                stopVoiceSTT();
                toast('اجازه دسترسی میکروفون داده نشد', 'error');
            } else if (ev.error === 'network' || ev.error === 'service-not-allowed') {
                stopVoiceSTT();
                startWorkerSTTFallback();
            }
        };
        rec.onend = function () {
            _sttListening = false;
            isRecording = false;
            _sttRec = null;
            updateSmartActionBtn();
        };
        rec.start();
        _sttListening = true;
        isRecording = true;
        updateSmartActionBtn();
        toast('بگو تا بنویسم... (رایگان و لحظه‌ای)', 'info');
    } catch (err) {
        startWorkerSTTFallback();
    }
}
async function toggleVoice() { toggleVoiceSTT(); }

/* ═══════════════════════════════════════════════════════════════
   SEND — Main Function
   ═══════════════════════════════════════════════════════════════ */
async function send(sendOpts) {
    if (_sttListening) stopVoiceSTT();
    const opts = (sendOpts && typeof sendOpts === 'object' && !sendOpts.preventDefault && !sendOpts.target) ? sendOpts : {};
    const input = document.getElementById('q');
    const q = (typeof opts.text === 'string' ? opts.text : (input ? input.value : '')).trim();
    if (!q && !currentFile) return;
    if (chatInFlight) { toast('صبر کن...', 'error'); return; }
    if (!currentChatId) createNewChat(true);
    const chatId = currentChatId;
    activeChatId = chatId;
    isStreaming = true;
    _oneShotThinkingLevel = opts.thinkingLevel || null;
    setSirajAiBusy(true);
    setPauseButton();

    const userText = q || 'این رو تحلیل کن';
    const fileData = currentFile, fileType = currentFileType;
    if (!opts.skipRenderUser) {
        renderUserMsg(userText, fileData, fileType);
        addMsgToHistory(chatId, 'user', userText, fileData, fileType);
    }
    if (typeof opts.text !== 'string' && input) input.value = '';
    currentFile = null;
    currentFileType = null;
    renderFilePreview();
    handleInput();
    if (opts && opts.fromIsland && getAiStage() === 'island') {
        /* پاسخ داخل داینامیک آیلند استریم می‌شود؛ پنل خودکار باز نمی‌شود */
    } else if (getAiStage() === 'island') {
        setAiStage('docked');
    }
    chatInFlight = true;

    const box = document.getElementById('box');
    const controller = new AbortController();
    pendingRequests[chatId] = controller;

    const timeoutId = setTimeout(function () {
        try { controller.abort('timeout'); } catch (e) {}
    }, 120000);

    /* ★ typing indicator بلافاصله بدون مکث ۵۰۰ms — فقط اگه روی همون chat هستیم */
    if (chatId === currentChatId && !controller.signal.aborted) {
        const w = document.createElement('div');
        w.className = 'msg-wrap bot siraj-thinking-wrap';
        w.id = 'typing-indicator';
        const activeLvl = getActiveThinkingLevel();
        w.innerHTML = '<div class="msg siraj-thinking-msg">' + buildThinkingLoaderHTML(activeLvl, false) + '</div>';
        box.appendChild(w);
        startThinkingStageCycler(w, activeLvl);
        box.scrollTop = box.scrollHeight;
    }
    const t0 = Date.now();
    try {
        const modelCfg = getCurrentModelConfig();
        const url = (modelCfg && modelCfg.baseURL && modelCfg.baseURL.trim())
            ? modelCfg.baseURL.trim()
            : ((APP_CONFIG.baseURL && APP_CONFIG.baseURL.trim()) ? APP_CONFIG.baseURL : '/api/chat');
        const apiModel = (modelCfg && modelCfg.apiModel) ? modelCfg.apiModel : (settings.model || 'gemini-4-hydrogen');
        const messages = buildMessagesForWorker(chatId, userText, fileData, fileType);
        const usedEffort = getActiveThinkingLevel();
        const payload = buildChatPayload(apiModel, messages, { temperature: 0.75, stream: true, reasoningEffort: usedEffort });
        _oneShotThinkingLevel = null;

        console.log('[Siraj] POST →', url, '| model:', apiModel);

        const tryFetchOnce = (targetUrl, bodyObj) => RateLimiter.run(() => fetch(targetUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json, text/event-stream, */*'
            },
            body: JSON.stringify(bodyObj),
            signal: controller.signal
        }));

        let res = null;
        try {
            res = await tryFetchOnce(url, payload);
        } catch (firstNetErr) {
            if (controller.signal.aborted) throw firstNetErr;
            const fbUrl = (APP_CONFIG.baseURL && APP_CONFIG.baseURL.trim()) ? APP_CONFIG.baseURL.trim() : url;
            await new Promise(r => setTimeout(r, 600));
            res = await tryFetchOnce(fbUrl, buildChatPayload('gemini-3.5-flash-lite', messages, { temperature: 0.75, stream: true }));
        }

        if (res && !res.ok && [400, 403, 404, 429, 500, 502, 503].includes(res.status) && !controller.signal.aborted) {
            const fbUrl = (APP_CONFIG.baseURL && APP_CONFIG.baseURL.trim()) ? APP_CONFIG.baseURL.trim() : url;
            const fbPayload = buildChatPayload('gemini-3.5-flash-lite', messages, { temperature: 0.75, stream: true });
            try {
                await new Promise(r => setTimeout(r, 700));
                const retryRes = await tryFetchOnce(fbUrl, fbPayload);
                if (retryRes && retryRes.ok) res = retryRes;
            } catch (retryErr) {
                if (controller.signal.aborted) throw retryErr;
            }
        }

        const ctypeRaw = res.headers.get('content-type') || '';
        clearTimeout(timeoutId);

        if (!res.ok) {
            stopThinkingStageCycler();
            const t = document.getElementById('typing-indicator');
            if (t) t.remove();
            let msg = '';
            let errBody = '';
            try { errBody = await res.text(); } catch (e) {}

            // ★ استخراج پیام تمیز از خطای JSON
            let cleanErr = errBody;
            let cleanHint = '';
            try {
                const parsed = JSON.parse(errBody);
                if (parsed?.error?.message) cleanErr = parsed.error.message;
                else if (parsed?.error?.status) cleanErr = parsed.error.status + ' — ' + (parsed.error.message || '');
                if (parsed?.error?.hint) cleanHint = parsed.error.hint;
            } catch (e) {}

            if (res.status === 429) {
                msg = '🫴 رسیدیم به محدودیت\n\nبه سقف درخواست‌های API رسیدی! 🫴💸\n\n۳۰ ثانیه دیگه دوباره امتحان کن.';
            } else if (res.status === 401 || res.status === 403) {
                msg = '🔑 کلید API مشکل داره یا دسترسی نداره.\n\nجزئیات: ' + cleanErr.substring(0, 250);
            } else if (res.status === 404) {
                if (errBody.indexOf('1042') >= 0) {
                    msg = '🔍 سرور پروکسی Cloudflare Worker فعال نیست (خطای ۴۰۴ - کد ۱۰۴۲).\n\nورکر «siraj-proxy» باید روی Cloudflare دیپلوی و فعال باشه.';
                } else {
                    msg = '🔍 مدل یا مسیر پیدا نشد (۴۰۴).\n\nجزئیات: ' + cleanErr.substring(0, 250);
                }
            } else if (res.status === 400) {
                msg = '⚠️ درخواست نامعتبر (۴۰۰)\n\n' + cleanErr.substring(0, 350);
            } else if (res.status === 503) {
                msg = '🔄 سرور الان شلوغه. یه ذره دیگه صبر کن.';
            } else {
                msg = 'خطا (' + res.status + '): ' + cleanErr.substring(0, 300);
            }
            if (cleanHint) msg += '\n\nراهنما: ' + cleanHint;

            if (typeof window.revealAiFromIslandIfPending === 'function') window.revealAiFromIslandIfPending();
            if (typeof window.adiPromoteToAnswerCard === 'function' && ADI && ADI.active) window.adiPromoteToAnswerCard();
            if (chatId === currentChatId) renderBotMsg(msg);
            addMsgToHistory(chatId, 'assistant', msg);
            delete pendingRequests[chatId];
            chatInFlight = false;
            isStreaming = false;
            setSirajAiBusy(false);
            setSendButton();
            return;
        }

        streamQueue = '';
        streamFinished = false;
        streamResultFull = '';
        streamWriting = false;
        let streamEl = null;
        let thoughtBuffer = '';

        function ensureStreamBubble() {
            if (streamEl) return streamEl;
            if (chatId === currentChatId && !controller.signal.aborted) {
                stopThinkingStageCycler();
                const t = document.getElementById('typing-indicator');
                if (t) t.remove();
                const w = document.createElement('div');
                w.className = 'msg-wrap bot';
                const m = document.createElement('div');
                m.className = 'msg';
                m.innerHTML = '<span class="stream-text stream-smooth-in"></span>';
                w.appendChild(m);
                box.appendChild(w);
                box.scrollTop = box.scrollHeight;
                streamEl = m.querySelector('.stream-text');
                startTypewriter(streamEl);
            }
            return streamEl;
        }

        function pushLiveThought(chunk) {
            if (!chunk || gotAnyData) return;
            thoughtBuffer += chunk;
            const cleaned = thoughtBuffer.replace(/\s+/g, ' ').trim();
            if (!cleaned) return;
            const snippet = cleaned.length > 74 ? ('…' + cleaned.slice(-74)) : cleaned;
            const ind = document.getElementById('typing-indicator');
            const stEl = ind ? ind.querySelector('.siraj-loader-stage') : null;
            if (stEl) stEl.textContent = snippet;
            const adiTxt = document.getElementById('adiThinkStageTxt');
            if (adiTxt) adiTxt.textContent = snippet;
        }

        let gotAnyData = false;
        let streamErrorMsg = '';
        let rawBody = '';
        const ctype = ctypeRaw.toLowerCase();
        const ctypeIsSSE = ctype.indexOf('text/event-stream') >= 0;

        function extractThoughtFromJSON(j) {
            if (!j || typeof j !== 'object') return '';
            if (j.choices && j.choices[0]) {
                const c = j.choices[0];
                if (c.delta && (c.delta.reasoning_content || c.delta.reasoning || c.delta.thought)) {
                    return c.delta.reasoning_content || c.delta.reasoning || c.delta.thought;
                }
            }
            if (j.candidates && j.candidates[0]) {
                const c = j.candidates[0];
                if (c.content && Array.isArray(c.content.parts)) {
                    return c.content.parts.filter(p => p.thought && p.text).map(p => p.text).join('');
                }
            }
            return '';
        }

        function extractDeltaFromJSON(j) {
            if (!j || typeof j !== 'object') return '';
            if (j.error && (j.error.message || j.error.status)) {
                streamErrorMsg = j.error.message || j.error.status;
                return '';
            }
            if (j.choices && j.choices[0]) {
                const c = j.choices[0];
                if (c.delta && c.delta.content) return c.delta.content;
                if (c.message && c.message.content) return c.message.content;
                if (c.text) return c.text;
            }
            if (j.candidates && j.candidates[0]) {
                const c = j.candidates[0];
                if (c.content && Array.isArray(c.content.parts)) {
                    return c.content.parts.filter(p => !p.thought && p.text).map(p => p.text).join('');
                }
            }
            if (j.message && typeof j.message.content === 'string') return j.message.content;
            if (j.response && typeof j.response === 'string') return j.response;
            if (j.content && typeof j.content === 'string') return j.content;
            if (j.output_text && typeof j.output_text === 'string') return j.output_text;
            return '';
        }

        function consumeSSELine(line) {
            const tr = line.trim();
            if (!tr || !tr.startsWith('data:')) return;
            const d = tr.slice(5).trim();
            if (!d || d === '[DONE]') return;
            try {
                const j = JSON.parse(d);
                const thought = extractThoughtFromJSON(j);
                if (thought) pushLiveThought(thought);
                const delta = extractDeltaFromJSON(j);
                if (delta) {
                    ensureStreamBubble();
                    if (typeof window.revealAiFromIslandIfPending === 'function') window.revealAiFromIslandIfPending();
                    streamQueue += delta; gotAnyData = true;
                }
            } catch (e) {}
        }

        function consumeSSEText(text) {
            const lines = text.split('\n');
            for (let i = 0; i < lines.length; i++) consumeSSELine(lines[i]);
        }

        if (ctypeIsSSE) {
            try {
                const reader = res.body.getReader();
                const dec = new TextDecoder();
                let buf = '';
                while (true) {
                    const readResult = await reader.read();
                    if (readResult.done) break;
                    buf += dec.decode(readResult.value, { stream: true });
                    const lines = buf.split('\n');
                    buf = lines.pop();
                    for (let i = 0; i < lines.length; i++) consumeSSELine(lines[i]);
                }
                if (buf.trim()) consumeSSEText(buf);
            } catch (e) {
                console.warn('[Siraj] SSE read error:', e);
            }
        } else {
            try { rawBody = await res.text(); } catch (e) {}
            if (rawBody.indexOf('data:') >= 0) consumeSSEText(rawBody);
            if (!gotAnyData && rawBody.trim()) {
                try {
                    const j = JSON.parse(rawBody);
                    const content = extractDeltaFromJSON(j);
                    if (content) {
                        ensureStreamBubble();
                        if (typeof window.revealAiFromIslandIfPending === 'function') window.revealAiFromIslandIfPending();
                        streamQueue += content; gotAnyData = true;
                    }
                } catch (e) {
                    if (rawBody.indexOf('<') !== 0 && rawBody.indexOf('{') !== 0) {
                        ensureStreamBubble();
                        if (typeof window.revealAiFromIslandIfPending === 'function') window.revealAiFromIslandIfPending();
                        streamQueue += rawBody;
                        gotAnyData = true;
                    }
                }
            }
        }
        ensureStreamBubble();

        streamFinished = true;
        let waitGuard = 0;
        while (streamWriting && waitGuard < 900) { await new Promise(r => setTimeout(r, 40)); waitGuard++; }

        let full = streamResultFull;
        if (!full || !full.trim()) {
            full = streamErrorMsg ? ('⚠️ خطا از سرور: ' + streamErrorMsg) : '⚠️ پاسخی از سرور نیامد.';
        }

        extractPlanFromResponse(full);
        const elapsed = ((Date.now() - t0) / 1000).toFixed(1);

        /* ★ نمایش نهایی — فقط اگه روی همون chat هستیم */
        if (chatId === currentChatId && streamEl && streamEl.parentElement) {
            const pm = streamEl.parentElement;
            pm.innerHTML = formatMd(full);
            const blink = pm.querySelector('.cursor-blink');
            if (blink) blink.remove();
            if (pm.parentElement) {
                pm.parentElement.appendChild(createBotMetaRow(full, elapsed, Date.now()));
            }
        }

        /* ★ همیشه توی history ذخیره کن */
        addMsgToHistory(chatId, 'assistant', full);
        delete pendingRequests[chatId];
    } catch (err) {
        clearTimeout(timeoutId);
        stopThinkingStageCycler();
        const t = document.getElementById('typing-indicator');
        if (t) t.remove();
        delete pendingRequests[chatId];
        console.error('[Siraj] Caught error:', err);
        if (typeof window.revealAiFromIslandIfPending === 'function') window.revealAiFromIslandIfPending();
        if (err.name === 'AbortError') {
            if (controller.signal.reason === 'timeout') {
                if (typeof window.adiPromoteToAnswerCard === 'function' && ADI && ADI.active) window.adiPromoteToAnswerCard();
                if (chatId === currentChatId) {
                    renderBotMsg('⏱️ زمان انتظار تمام شد (۱۲۰ ثانیه).');
                }
            }
            chatInFlight = false;
            isStreaming = false;
            setSirajAiBusy(false);
            setSendButton();
            return;
        }
        if (chatId === currentChatId) {
            const isNetFail = /failed to fetch|networkerror|load failed/i.test(String(err.message || ''));
            renderBotMsg(
                'خطای شبکه: ' + err.message +
                (isNetFail ? '\n\nاتصال به سرور هوش مصنوعی (Cloudflare Worker) برقرار نشد — اینترنت، CORS یا فعال‌بودن ورکر را بررسی کن.' : '')
            );
        }
    }
    chatInFlight = false;
    isStreaming = false;
    setSirajAiBusy(false);
    setSendButton();
}

function extractPlanFromResponse(text) {
    const matches = [...text.matchAll(/\[PLAN\]\s*([-\d:]+\s*)?[|]?\s*([^\[\]]+?)\s*\[\/PLAN\]/g)];
    if (!matches.length) return;
    const pl = loadPlannerNew();
    const todayKey = dateKey(new Date());
    const dd = getDayData(pl, todayKey);
    let added = 0;
    matches.forEach(m => {
        const time = (m[1] || '').trim().replace(/^-\s*/, '');
        const title = (m[2] || '').trim();
        if (title) {
            const hm = time.match(/^(\d{1,2})/);
            if (hm) {
                const hk = padHour(parseInt(hm[1]));
                if (hk) { dd.hours[hk] = (dd.hours[hk] ? dd.hours[hk] + ' | ' : '') + title; }
            }
            dd.tasks.push({ title, time, done: false });
            added++;
        }
    });
    savePlanner(pl);
    if (added > 0) {
        toast(added + ' کار به برنامه امروز اضافه شد', 'success');
        if (currentView === 'chat') renderPanelForChat();
    }
}

/* ═══════════════════════════════════════════════════════════════
   LOCK SCREEN
   ═══════════════════════════════════════════════════════════════ */
function renderLockPinBoxes(length) {
    var row = document.getElementById('lockPinRow');
    if (!row) return;
    row.innerHTML = '';
    for (var i = 0; i < length; i++) {
        var box = document.createElement('div');
        box.className = 'lock-pin-box';
        box.dataset.idx = i;
        row.appendChild(box);
    }
    var first = row.querySelector('.lock-pin-box');
    if (first) first.classList.add('active');
}

function updatePinBoxes(val) {
    var row = document.getElementById('lockPinRow');
    if (!row) return;
    var boxes = row.querySelectorAll('.lock-pin-box');
    boxes.forEach(function (b, i) {
        b.classList.remove('active', 'filled');
        if (i < val.length) {
            b.textContent = '●';
            b.classList.add('filled');
        } else {
            b.textContent = '';
        }
    });
    if (val.length < boxes.length) {
        boxes[val.length].classList.add('active');
    }
}
window.updatePinBoxes = updatePinBoxes;

function shouldBypassLockWithCloseGrace() {
    const closeMins = parseInt(settings.autoCloseLockMinutes) || 0;
    if (sessionStorage.getItem(LOCK_SESSION_KEY) === '1') {
        if (closeMins > 0) {
            const lastTs = parseInt(localStorage.getItem(LOCK_LAST_ACTIVE_KEY) || '0', 10);
            if (lastTs > 0 && (Date.now() - lastTs) >= (closeMins * 60 * 1000)) {
                sessionStorage.removeItem(LOCK_SESSION_KEY);
                try { localStorage.removeItem(LOCK_GRACE_UNLOCKED_KEY); } catch (e) {}
                return false;
            }
        }
        return true;
    }
    if (closeMins > 0) {
        try {
            const graceOk = localStorage.getItem(LOCK_GRACE_UNLOCKED_KEY) === '1';
            const lastTs = parseInt(localStorage.getItem(LOCK_LAST_ACTIVE_KEY) || '0', 10);
            if (graceOk && lastTs > 0 && (Date.now() - lastTs) < (closeMins * 60 * 1000)) {
                sessionStorage.setItem(LOCK_SESSION_KEY, '1');
                return true;
            }
            localStorage.removeItem(LOCK_GRACE_UNLOCKED_KEY);
        } catch (e) {}
    }
    return false;
}

function checkLock() {
    if (!settings.passwordEnabled || !settings.password) return;
    if (shouldBypassLockWithCloseGrace()) {
        recordLockActivity();
        registerMySession();
        return;
    }
    const ls = document.getElementById('lockScreen');
    if (!ls) return;
    const pinRow = document.getElementById('lockPinRow');
    if (pinRow) pinRow.style.display = 'none';
    injectLockTypedRow();
    var inpInit = document.getElementById('lockInput');
    if (inpInit) inpInit.value = '';
    syncLockTypedRow('');
    ls.classList.add('open');
    setTimeout(function () {
        var inp = document.getElementById('lockInput');
        if (inp) {
            inp.focus();
            if (!inp.value) syncLockTypedRow('');
        }
        if (ls && !ls.dataset.clickBound) {
            ls.dataset.clickBound = '1';
            ls.addEventListener('click', function () {
                var inp2 = document.getElementById('lockInput');
                if (inp2) inp2.focus();
            });
        }
    }, 360);
}

function injectLockTypedRow() {
    if (document.getElementById('lockTypedRow')) return;
    var box = document.querySelector('.lock-box');
    if (!box) return;
    var pinRow = document.getElementById('lockPinRow');
    var row = document.createElement('div');
    row.className = 'lock-typed-row';
    row.id = 'lockTypedRow';
    if (pinRow && pinRow.parentNode) {
        pinRow.parentNode.insertBefore(row, pinRow);
    } else {
        var inp = document.getElementById('lockInput');
        if (inp) inp.parentNode.insertBefore(row, inp);
    }
}

function syncLockTypedRow(val, mode) {
    var row = document.getElementById('lockTypedRow');
    if (!row) return;
       /* ★ پاک کردن کلاس‌های قبلی */
    row.classList.remove('lock-row-success','lock-row-error');
    var chars = String(val || '').split('');
    var existing = row.querySelectorAll('.lock-typed-char');

    /* ═══ موفقیت / خطا — کل کادرها رو رنگی کن ═══ */
    if (mode === 'success' || mode === 'error') {
        row.classList.add(mode === 'success' ? 'lock-row-success' : 'lock-row-error');
        existing.forEach(function (c) {
            c.classList.remove('success', 'error');
            c.classList.add(mode);
        });
        return;
    }

    /* ═══ خالی: cursor چشمک‌زن ═══ */
    if (chars.length === 0) {
        row.innerHTML = '<div class="lock-cursor active-end"></div>';
        return;
    }
    var cursor = row.querySelector('.lock-cursor');
    if (cursor) cursor.remove();

    /* ═══ کم شد؟ ═══ */
    if (chars.length < existing.length) {
        for (var i = existing.length - 1; i >= chars.length; i--) {
            (function (el) {
                el.classList.add('erasing');
                setTimeout(function () { if (el.parentNode) el.remove(); }, 240);
            })(existing[i]);
        }
        for (var j = 0; j < chars.length && j < existing.length; j++) {
            if (existing[j].dataset.raw !== chars[j]) {
                existing[j].dataset.raw = chars[j];
                existing[j].textContent = chars[j];
                existing[j].classList.remove('masked');
            }
        }
        var curBack = document.createElement('div');
        curBack.className = 'lock-cursor active-end';
        row.appendChild(curBack);
        return;
    }

    /* ★ همیشه star glyph نمایش بده پس از تاخیر کوتاه تا کاربر حس تایپ بگیرد */
    for (var k = 0; k < chars.length; k++) {
        if (existing[k]) {
            if (existing[k].dataset.raw !== chars[k]) {
                existing[k].dataset.raw = chars[k];
                existing[k].textContent = chars[k];
                existing[k].classList.remove('masked');
            }
        } else {
            var el = document.createElement('div');
            el.className = 'lock-typed-char';
            el.dataset.raw = chars[k];
            el.textContent = chars[k];
            row.appendChild(el);
            (function (e) {
                setTimeout(function () {
                    if (e.parentNode && !e.classList.contains('erasing')) {
                        e.classList.add('masking');
                        setTimeout(function () {
                            if (e.parentNode) {
                                e.textContent = '*';
                                e.classList.remove('masking');
                                e.classList.add('masked');
                            }
                        }, 160);
                    }
                }, 460);
            })(el);
        }
    }
    var curEnd = document.createElement('div');
    curEnd.className = 'lock-cursor active-end';
    row.appendChild(curEnd);
}
window.syncLockTypedRow = syncLockTypedRow;

function flyLogoToTarget(sourceEl, targetEl, onArrive) {
    if (!sourceEl || !targetEl) { if (onArrive) onArrive(); return; }
    var slWrap = sourceEl.closest('.splash-logo');
    if (slWrap) slWrap.style.animation = 'none';
    var r1 = sourceEl.getBoundingClientRect();
    var r2 = targetEl.getBoundingClientRect();
    if (!r1.width || !r2.width || !r1.height || !r2.height) { if (onArrive) onArrive(); return; }
    var ghost = document.createElement('img');
    ghost.src = sourceEl.getAttribute('src') || 'siraj-logo.png';
    ghost.className = 'siraj-fly-logo';
    ghost.style.left = r1.left + 'px';
    ghost.style.top = r1.top + 'px';
    ghost.style.width = r1.width + 'px';
    ghost.style.height = r1.height + 'px';
    ghost.style.opacity = '1';
    document.body.appendChild(ghost);
    sourceEl.style.opacity = '0';
    targetEl.style.opacity = '0';
    requestAnimationFrame(function () {
        var settledR2 = targetEl.getBoundingClientRect();
        var dst = (settledR2 && settledR2.width) ? settledR2 : r2;
        requestAnimationFrame(function () {
            ghost.style.left = dst.left + 'px';
            ghost.style.top = dst.top + 'px';
            ghost.style.width = dst.width + 'px';
            ghost.style.height = dst.height + 'px';
        });
    });
    setTimeout(function () {
        targetEl.style.opacity = '1';
        ghost.style.opacity = '0';
        setTimeout(function () {
            ghost.remove();
            sourceEl.style.opacity = '';
            if (slWrap) slWrap.style.animation = '';
            if (onArrive) onArrive();
        }, 180);
    }, 580);
}

function tryUnlock() {
    const inp = document.getElementById('lockInput');
    const err = document.getElementById('lockError');
    if (!inp || !err) return;
    const val = inp.value;
    if (!val) {
        err.textContent = 'رمز را وارد کنید';
        const boxEmpty = document.querySelector('.lock-box');
        if (boxEmpty) {
            boxEmpty.classList.remove('lock-shake');
            void boxEmpty.offsetWidth;
            boxEmpty.classList.add('lock-shake');
        }
        return;
    }
    if (val === settings.password) {
        sessionStorage.setItem(LOCK_SESSION_KEY, '1');
        recordLockActivity();
        syncLockTypedRow(val, 'success');
        var boxOk = document.querySelector('.lock-box');
        if (boxOk) boxOk.classList.add('lock-verified');
        inp.disabled = true;
        setTimeout(function () {
            var ls = document.getElementById('lockScreen');
            var lockLogo = document.getElementById('lockBrandImg');
            var hdrLogo = document.querySelector('#ghEmblem img');
            if (ls) ls.classList.add('closing');
            const app = document.getElementById('appContainer');
            if (app) {
                app.classList.add('app-entering-soft');
                setTimeout(function () { app.classList.remove('app-entering-soft'); }, 800);
            }
            flyLogoToTarget(lockLogo, hdrLogo, function () {
                if (ls) { ls.classList.remove('open', 'closing'); }
                if (boxOk) boxOk.classList.remove('lock-verified');
                inp.disabled = false;
                inp.value = '';
                err.textContent = '';
                syncLockTypedRow('');
                var hb = document.getElementById('headerLockBtn');
                if (hb) hb.classList.remove('locked');
                registerMySession();
                resetInactivityTimer();
            });
        }, 380);
    } else {
        err.textContent = 'رمز اشتباه است';
        syncLockTypedRow(val, 'error');
        const box = document.querySelector('.lock-box');
        if (box) {
            box.classList.remove('lock-shake');
            void box.offsetWidth;
            box.classList.add('lock-shake');
        }
        setTimeout(function () {
            if (box) box.classList.remove('lock-shake');
            inp.value = '';
            syncLockTypedRow('');
            inp.focus();
            err.textContent = '';
        }, 680);
    }
}

function lockNow() {
    if (!settings.passwordEnabled || !settings.password) {
        toast('اول از تنظیمات، رمز قفل رو تنظیم کن', 'error');
        return;
    }
    sessionStorage.removeItem(LOCK_SESSION_KEY);
    try { localStorage.removeItem(LOCK_GRACE_UNLOCKED_KEY); localStorage.removeItem(LOCK_LAST_ACTIVE_KEY); } catch (e) {}
    const ls = document.getElementById('lockScreen');
    if (!ls) return;
    const pinRow = document.getElementById('lockPinRow');
    if (pinRow) pinRow.style.display = 'none';
    injectLockTypedRow();
    ls.classList.add('open');
    const inp = document.getElementById('lockInput');
    const err = document.getElementById('lockError');
    if (inp) { inp.value = ''; setTimeout(() => inp.focus(), 350); }
    if (err) err.textContent = '';
    syncLockTypedRow('');
    var oldChk = document.querySelector('.lock-success-check');
    if (oldChk) oldChk.remove();
    if (ls && !ls.dataset.clickBound) {
        ls.dataset.clickBound = '1';
        ls.addEventListener('click', function () {
            var inp2 = document.getElementById('lockInput');
            if (inp2) inp2.focus();
        });
    }
}

/* ═══════════════════════════════════════════════════════════════
   BACKUP
   ═══════════════════════════════════════════════════════════════ */
function exportBackup() {
    const data = { version: 1, exportedAt: Date.now(), settings: settings, history: loadHistory(), planner: loadPlanner(), blog: loadBlog(), videos: loadVideos() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'siraj-backup-' + new Date().toISOString().split('T')[0] + '.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('بکاپ دانلود شد ✓', 'success');
}
function importBackup(ev) {
    const f = ev.target.files ? ev.target.files[0] : null;
    if (!f) return;
    const r = new FileReader();
    r.onload = e => {
        try {
            const data = JSON.parse(e.target.result);
            if (!data.settings && !data.history) { toast('فایل معتبر نیست', 'error'); return; }
            if (!confirm('همه اطلاعات فعلی جایگزین می‌شه. مطمئنی؟')) return;
            if (data.settings) { settings = Object.assign({}, APP_CONFIG.defaultSettings, data.settings); saveSettings(); }
            if (data.history) saveHistory(data.history);
            if (data.planner) savePlanner(data.planner);
            if (data.blog) saveBlog(data.blog);
            if (data.videos) saveVideos(data.videos);
            toast('بکاپ بازیابی شد ✓', 'success');
            setTimeout(() => location.reload(), 900);
        } catch (err) { toast('خطا در خواندن فایل', 'error'); }
    };
    r.readAsText(f);
    ev.target.value = '';
}

/* ═══════════════════════════════════════════════════════════════
   SAMAN DESKTOP CHROME — header, sidebar search/profile, save island
   ═══════════════════════════════════════════════════════════════ */
var SAMAN_CATS = {
    appearance: { title: 'سیما و چیدمان', sub: 'تم، بافت پس‌زمینه، برجستگی و خوانایی', sq: 'sq-lapis', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-.9-.5-1.3-.3-.3-.5-.8-.5-1.2 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0 0 22 10.8C22 5.9 17.5 2 12 2z"/><circle cx="7.5" cy="11.5" r=".9" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7.5" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="8" r=".9" fill="currentColor" stroke="none"/></svg>' },
    behavior: { title: 'تنظیم سراج', sub: 'سبک پاسخ‌دهی، لحن گفتگو و حافظه', sq: 'sq-teal', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2 5.2L19.2 10 14 12l-2 5.2L10 12 4.8 10 10 8.2 12 3z"/></svg>' },
    hamsokhan: { title: 'توان و هم‌سخن', sub: 'گوینده، سرعت پخش و تنظیمات میکروفون', sq: 'sq-amber', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 10v4M8 6v12M12 3v18M16 6v12M20 10v4"/></svg>' },
    models: { title: 'مدل‌ها', sub: 'پیکربندی مدل‌های هوش مصنوعی', sq: 'sq-indigo', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2 5.2L19.2 10 14 12l-2 5.2L10 12 4.8 10 10 8.2 12 3z"/></svg>' },
    profile: { title: 'شناسه من', sub: 'مشخصات حساب، پیشرفت و هدف روزانه', sq: 'sq-slate', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>' },
    privacy: { title: 'حریم خصوصی', sub: 'امنیت محلی، پشتیبان‌گیری و حافظه', sq: 'sq-rose', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' },
    about: { title: 'درباره ما', sub: 'نسخه، میانبرها و ارسال بازخورد', sq: 'sq-graphite', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><circle cx="12" cy="7.5" r=".9" fill="currentColor" stroke="none"/></svg>' }
};
function samanFa(v) { return String(v).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
function samanDirtyCount() {
    if (!settingsDraft || !settings) return 0;
    var keys = {};
    Object.keys(settings).forEach(function (k) { keys[k] = 1; });
    Object.keys(settingsDraft).forEach(function (k) { keys[k] = 1; });
    var c = 0;
    Object.keys(keys).forEach(function (k) {
        if (k === 'models') return;
        try {
            if (JSON.stringify(settingsDraft[k]) !== JSON.stringify(settings[k])) c++;
        } catch (e) {}
    });
    return c;
}
function samanPvMode(mode) {
    var panel = document.getElementById('settingsPreviewPanel');
    if (!panel) return;
    panel.querySelectorAll('.pv-mode-btn').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-pv-mode') === mode);
    });
    panel.querySelectorAll('[data-pv-pane]').forEach(function (p) {
        var on = p.getAttribute('data-pv-pane') === mode;
        if (on) p.removeAttribute('hidden');
        else p.setAttribute('hidden', '');
    });
}
window.samanPvMode = samanPvMode;
function samanMoveSegThumbs() {
    document.querySelectorAll('.saman-seg').forEach(function (seg, idx) {
        var thumb = seg.querySelector('.saman-seg-thumb');
        var act = seg.querySelector('.saman-seg-btn.active');
        if (!thumb || !act) return;
        var sr = seg.getBoundingClientRect();
        var ar = act.getBoundingClientRect();
        if (!sr.width || !ar.width) return;
        var offR = sr.right - ar.right - 3;
        thumb.style.width = ar.width + 'px';
        thumb.style.transform = 'translateX(' + (-offR) + 'px)';
        var key = seg.getAttribute('data-seg-key') || ('idx-' + idx);
        window.__samanSegCache = window.__samanSegCache || {};
        window.__samanSegCache[key] = { w: ar.width, x: -offR };
    });
}
function samanInitSegs() {
    var segs = document.querySelectorAll('.saman-seg');
    if (!segs.length) return;
    window.__samanSegCache = window.__samanSegCache || {};
    segs.forEach(function (seg, idx) {
        var thumb = seg.querySelector('.saman-seg-thumb');
        if (!thumb) {
            thumb = document.createElement('div');
            thumb.className = 'saman-seg-thumb';
            seg.insertBefore(thumb, seg.firstChild);
        }
        var key = seg.getAttribute('data-seg-key') || ('idx-' + idx);
        var prev = window.__samanSegCache[key];
        if (prev) {
            thumb.style.transition = 'none';
            thumb.style.width = prev.w + 'px';
            thumb.style.transform = 'translateX(' + prev.x + 'px)';
        } else {
            thumb.style.transition = 'none';
        }
    });
    void document.body.offsetWidth;
    segs.forEach(function (seg) {
        var th = seg.querySelector('.saman-seg-thumb');
        if (th) th.style.transition = '';
    });
    requestAnimationFrame(samanMoveSegThumbs);
}
function samanSegPick(btn, key, val) {
    if (!settingsDraft) return;
    if (key.indexOf('.') > -1) {
        var parts = key.split('.');
        settingsDraft[parts[0]] = settingsDraft[parts[0]] || {};
        settingsDraft[parts[0]][parts[1]] = val;
    } else {
        settingsDraft[key] = val;
    }
    var seg = btn.closest('.saman-seg');
    if (seg) {
        seg.querySelectorAll('.saman-seg-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var thumb = seg.querySelector('.saman-seg-thumb');
        if (thumb) {
            var sr = seg.getBoundingClientRect();
            var ar = btn.getBoundingClientRect();
            var offR = sr.right - ar.right - 3;
            thumb.style.width = ar.width + 'px';
            thumb.style.transform = 'translateX(' + (-offR) + 'px)';
        }
    }
    if (key === 'thinkingLevel') {
        settingsDraft.thinking = (val === 'high');
        settingsDraft.quick = (val === 'low');
    }
    if (key === 'navStartCollapsed') {
        var sub = document.getElementById('samanNavModeSub');
        if (sub) sub.textContent = !val ? 'همیشه باز در کنار صفحه' : 'با عبور ماوس باز می‌شود';
    }
    updatePreview();
    updateSamanChrome();
}
window.samanSegPick = samanSegPick;

window.samanMoveSegThumbs = samanMoveSegThumbs;
function updateSamanChrome() {
    var cat = SAMAN_CATS[settingsCat] || SAMAN_CATS.appearance;
    var modal = document.getElementById('settingsModal');
    if (modal) modal.classList.toggle('saman-pv-open', settingsCat === 'appearance');
    var sq = document.getElementById('samanHeaderSq');
    if (sq) { sq.className = 'saman-sq ' + cat.sq; sq.innerHTML = cat.icon; }
    var ht = document.getElementById('samanHeaderTitle');
    if (ht) ht.textContent = cat.title;
    var hs = document.getElementById('samanHeaderSub');
    if (hs) hs.textContent = cat.sub;

    var dc = samanDirtyCount();
    var pill = document.getElementById('samanStatusPill');
    var st = document.getElementById('samanStatusText');
    if (pill) pill.classList.toggle('dirty', dc > 0);
    if (st) st.textContent = dc > 0 ? (samanFa(dc) + ' تغییر ذخیره نشده') : 'همه تغییرات ذخیره است';
    var island = document.getElementById('samanSaveIsland');
    var cnt = document.getElementById('samanSaveCount');
    if (island) island.classList.toggle('show', dc > 0);
    if (cnt) cnt.textContent = samanFa(dc) + ' تغییر ذخیره نشده';

    var p = getProfile();
    var name = (p.name || '').trim() || 'کاربر';
    var pn = document.getElementById('samanProfName');
    if (pn) pn.textContent = name;
    var av = document.getElementById('samanAvatar');
    if (av) {
        var img = '';
        try { img = localStorage.getItem(PROFILE_IMG_KEY) || ''; } catch (e) {}
        if (!img && settings && settings.profileImage) img = settings.profileImage;
        if (img) av.innerHTML = '<img src="' + img + '" alt="">';
        else av.textContent = name.charAt(0);
    }

    var hints = {};
    var th = (APP_CONFIG.themes4 || []).find(function (t) {
        return settingsDraft && t.mode === settingsDraft.themeMode && t.color === settingsDraft.themeColor;
    });
    if (th) hints.appearance = th.name;
    var modelObj = (APP_CONFIG.models || []).find(function (m) {
        return settingsDraft && m.id === settingsDraft.selectedModel;
    });
    if (modelObj) hints.behavior = modelObj.name;
    var voiceNames = { Aoede: 'مهتاب', Puck: 'سهراب', Kore: 'نگار', Orus: 'دارا', Fenrir: 'کیوان', Zephyr: 'نسیم', Charon: 'آرش', Leda: 'یاس' };
    var v = (settingsDraft && settingsDraft.liveVoice) || 'Aoede';
    hints.hamsokhan = voiceNames[v] || v;
    if (settingsDraft && settingsDraft.passwordEnabled) hints.privacy = 'قفل فعال';
    document.querySelectorAll('#settingsTabs .saman-nav-hint').forEach(function (el) {
        el.textContent = hints[el.getAttribute('data-hint')] || '';
    });
}
function samanFilterNav(q) {
    q = (q || '').trim();
    var tabs = document.getElementById('settingsTabs');
    if (!tabs) return;
    var subMatch = false;
    tabs.querySelectorAll('.settings-submenu-btn').forEach(function (b) {
        var m = !q || (b.textContent || '').indexOf(q) > -1;
        b.style.display = m ? '' : 'none';
        if (q && m) subMatch = true;
    });
    tabs.querySelectorAll('.settings-tab-btn').forEach(function (b) {
        var txt = (b.textContent || '').trim();
        var m = !q || txt.indexOf(q) > -1 || (b.getAttribute('data-cat') === 'appearance' && subMatch);
        b.style.display = m ? '' : 'none';
    });
    tabs.querySelectorAll('.saman-nav-group').forEach(function (g) {
        var any = false;
        var n = g.nextElementSibling;
        while (n && !n.classList.contains('saman-nav-group')) {
            if (n.classList.contains('settings-tab-btn') && n.style.display !== 'none') any = true;
            n = n.nextElementSibling;
        }
        g.style.display = any ? '' : 'none';
    });
}
function initSamanDesktop() {
    var inp = document.getElementById('samanSearchInp');
    var clr = document.getElementById('samanSearchClear');
    if (inp && !inp.dataset.bound) {
        inp.dataset.bound = '1';
        inp.addEventListener('input', function () {
            if (clr) clr.classList.toggle('show', !!inp.value);
            samanFilterNav(inp.value);
        });
    }
    if (clr && !clr.dataset.bound) {
        clr.dataset.bound = '1';
        clr.addEventListener('click', function () {
            if (inp) { inp.value = ''; inp.focus(); }
            clr.classList.remove('show');
            samanFilterNav('');
        });
    }
    var pt = document.getElementById('samanProfileTile');
    if (pt && !pt.dataset.bound) {
        pt.dataset.bound = '1';
        pt.addEventListener('click', function () { switchSettingsCat('profile'); });
    }
    var cb = document.getElementById('samanCloseBtn');
    if (cb && !cb.dataset.bound) {
        cb.dataset.bound = '1';
        cb.addEventListener('click', function () { closeSettings(); });
    }
    var sb = document.getElementById('samanSaveBtn');
    if (sb && !sb.dataset.bound) {
        sb.dataset.bound = '1';
        sb.addEventListener('click', function () { applySettings(); });
    }
    var cn = document.getElementById('samanCancelBtn');
    if (cn && !cn.dataset.bound) {
        cn.dataset.bound = '1';
        cn.addEventListener('click', function () { closeSettings(); });
    }
    if (!window.__samanSegResizeBound) {
        window.__samanSegResizeBound = true;
        window.addEventListener('resize', function () { if (typeof samanMoveSegThumbs === 'function') samanMoveSegThumbs(); });
    }
}

/* ═══════════════════════════════════════════════════════════════
   SETTINGS MODAL
   ═══════════════════════════════════════════════════════════════ */
function openSettings(targetCat) {
    try {
        if (window.getSelection) {
            var sel = window.getSelection();
            if (sel && sel.removeAllRanges) sel.removeAllRanges();
        }
        settingsCat = (typeof targetCat === 'string' && targetCat) ? targetCat : 'appearance';
        window._settingsSub = 'general';
        window._appearanceSubHidden = (settingsCat !== 'appearance');
        /* ★★ همیشه profileImage رو از localStorage بخون قبل از کپی کردن */
        try {
            var savedProfImg = localStorage.getItem(PROFILE_IMG_KEY);
            if (savedProfImg) settings.profileImage = savedProfImg;
        } catch (e) {}
        settingsDraft = JSON.parse(JSON.stringify(settings));
        if (!settingsDraft.models) settingsDraft.models = JSON.parse(JSON.stringify(APP_CONFIG.models));
        var oldTabs = document.getElementById('settingsTabs');
        if (oldTabs) oldTabs.innerHTML = '';
        var pvReset = document.getElementById('settingsPreviewPanel') || window.__samanPvPanel;
        if (pvReset) { pvReset.classList.remove('pv-compact'); pvReset.style.display = ''; }
        renderSettingsControls();
        updatePreview();
        initSamanDesktop();
        updateSamanChrome();
        const m = document.getElementById('settingsModal');
        if (!m) return;
        m.setAttribute('data-mob-depth', (typeof targetCat === 'string' && targetCat) ? '1' : '0');
        m.classList.remove('closing');
        m.style.visibility = '';
        m.style.pointerEvents = '';
        void m.offsetWidth;
        requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('open')));
        const btn = document.getElementById('settingsNavBtn');
        if (btn) { btn.classList.add('pop'); setTimeout(() => btn.classList.remove('pop'), 450); }
    } catch (err) {
        console.error('openSettings error:', err);
        toast('خطا: ' + err.message, 'error');
    }
}

function samanMobBack() {
    var m = document.getElementById('settingsModal');
    if (m) m.setAttribute('data-mob-depth', '0');
}
window.samanMobBack = samanMobBack;

function closeSettings() {
    const m = document.getElementById('settingsModal');
    if (!m || !m.classList.contains('open')) return;
    m.classList.add('closing');
    m.classList.remove('open');
    setTimeout(function () {
        m.classList.remove('closing');
        m.style.visibility = '';
        m.style.pointerEvents = '';
        document.querySelectorAll('.bottom-nav-btn').forEach(function (b) {
            b.style.pointerEvents = 'auto';
            b.style.position = 'relative';
            b.style.zIndex = '2';
        });
        const s = document.getElementById('navSlider');
        if (s) s.style.pointerEvents = 'none';
        if (typeof window.updateNavSlider === 'function') window.updateNavSlider(true);
    }, 430);
    settingsDraft = null;
    updateSamanChrome();
}

function applySettings() {
    if (!settingsDraft) return;
    /* ★ اگر کاربر رمز را در کادر وارد کرده ولی دکمه «فعال‌سازی قفل» را نزده، خودکار ثبت کن */
    const p1 = document.getElementById('newPass1');
    const p2 = document.getElementById('newPass2');
    if (p1 && p2) {
        const pv1 = (p1.value || '').trim();
        const pv2 = (p2.value || '').trim();
        if (pv1 && pv1 === pv2 && pv1.length >= 4) {
            settingsDraft.password = pv1;
            settingsDraft.passwordEnabled = true;
        }
    }
    const oldPass = settings.password, oldEnabled = settings.passwordEnabled;
    /* ★★ قبل از کپی، profileImage رو از localStorage بخون */
    try {
        var savedProfImg3 = localStorage.getItem(PROFILE_IMG_KEY);
        if (savedProfImg3) settingsDraft.profileImage = savedProfImg3;
    } catch (e) {}
    settings = JSON.parse(JSON.stringify(settingsDraft));
    saveSettings();
    applySettingsToUI();
    if (typeof renderModelsDropdown === 'function') renderModelsDropdown();
    try { localStorage.setItem(PROFILE_IMG_KEY, settings.profileImage || ''); } catch (e) {}
    if (settings.passwordEnabled && (!oldEnabled || oldPass !== settings.password)) {
        sessionStorage.setItem(LOCK_SESSION_KEY, '1');
        registerMySession();
    }
    if (!settings.passwordEnabled) { sessionStorage.removeItem(LOCK_SESSION_KEY); }
    resetInactivityTimer();
    toast('تنظیمات با موفقیت اعمال شد ✓', 'success');
    closeSettings();
}

function switchSettingsCat(cat) {
    if (window.getSelection) {
        var sel = window.getSelection();
        if (sel && sel.removeAllRanges) sel.removeAllRanges();
    }
    if (cat === 'appearance' && settingsCat === 'appearance') {
        window._appearanceSubHidden = !window._appearanceSubHidden;
        var sub = document.querySelector('.settings-submenu');
        var tab = document.querySelector('.settings-tab-btn[data-cat="appearance"]');
        if (sub) {
            if (window._appearanceSubHidden) {
                sub.classList.remove('open');
                if (tab) { tab.classList.remove('sub-open'); tab.classList.add('active'); }
            } else {
                sub.classList.add('open');
                if (tab) { tab.classList.add('sub-open'); tab.classList.add('active'); }
            }
        }
        return;
    }
    if (cat === settingsCat) {
        var mmSame = document.getElementById('settingsModal');
        if (mmSame && window.innerWidth <= 960) mmSame.setAttribute('data-mob-depth', '1');
        return;
    }
    settingsCat = cat;
    window._appearanceSubHidden = (cat !== 'appearance');
    if (cat === 'appearance') window._settingsSub = 'general';
    var mmPush = document.getElementById('settingsModal');
    if (mmPush && window.innerWidth <= 960) mmPush.setAttribute('data-mob-depth', '1');
    renderSettingsControls();
    if (cat === 'privacy') { renderSessionsList(); }
    setTimeout(() => {
        document.querySelectorAll('#settingsContentWrap input[type=range]').forEach(inp => {
            inp.setAttribute('dir', 'ltr');
            const pct = ((inp.value - inp.min) / (inp.max - inp.min)) * 100;
            inp.style.setProperty('--slider-pct', pct + '%');
        });
    }, 50);
}

function updatePvNavPreview() {
    const pv = document.getElementById('pvNavPreview');
    const pz = document.getElementById('previewZone');
    if (!pv || !pz || !settingsDraft) return;
    const pos = 'bottom';
    const collapsed = !!settingsDraft.navStartCollapsed;
    pz.setAttribute('data-nav-position', pos);
    pz.setAttribute('data-nav-style', settingsDraft.navStyle || 'default');
    pv.classList.remove('collapsed', 'collapsed-bottom', 'collapsed-top', 'collapsed-left', 'collapsed-right');
    if (collapsed) { pv.classList.add('collapsed'); pv.classList.add('collapsed-' + pos); }
}

function selectPresetTheme(mode, color) {
    if (!settingsDraft) return;
    settingsDraft.themeMode = mode;
    settingsDraft.themeColor = color;
    settingsDraft.oledMode = (mode === 'midnight');
    if (typeof settings === 'object' && settings) {
        settings.themeMode = mode;
        settings.themeColor = color;
        settings.oledMode = (mode === 'midnight');
        if (typeof saveSettings === 'function') saveSettings();
    }
    const themeMap = {
        'dark-navy': 'lapis-dark',
        'midnight-navy': 'lapis-dark',
        'dark-siraj': 'carbon',
        'midnight-siraj': 'carbon',
        'light-navy': 'lapis-light',
        'light-siraj': 'paper'
    };
    const themeKey = themeMap[mode + '-' + color] || 'lapis-dark';
    var root = document.documentElement;
    ['--accent', '--accent-light', '--accent-dark', '--accent-deep', '--accent-soft', '--accent-grad'].forEach(function (p) { root.style.removeProperty(p); });
    var modal = document.getElementById('settingsModal');
    if (modal) { modal.style.removeProperty('--s-accent'); modal.style.removeProperty('--s-accent-soft'); }
    root.setAttribute('data-theme', themeKey);
    root.setAttribute('data-oled', mode === 'midnight' ? 'true' : 'false');
    syncThemeLogos(themeKey);
    renderSettingsControls();
    updatePreview();
    updateSamanChrome();
}
window.selectPresetTheme = selectPresetTheme;

var SAMAN_ACCENTS = [
    { hex: '#2f8cff', name: 'نیلی سراج' },
    { hex: '#00bfa5', name: 'فیروزه‌ای' },
    { hex: '#10b981', name: 'یشمی' },
    { hex: '#e07b00', name: 'عنبری' },
    { hex: '#9b6dff', name: 'ارغوانی' }
];
function selectAccentColor(hex) {
    if (!settingsDraft) return;
    settingsDraft.accentColor = hex;
    var root = document.documentElement;
    root.style.setProperty('--accent', hex);
    root.style.setProperty('--accent-light', hex);
    root.style.setProperty('--accent-dark', hex);
    root.style.setProperty('--accent-deep', hex);
    root.style.setProperty('--accent-soft', hex + '26');
    root.style.setProperty('--accent-grad', 'linear-gradient(135deg, ' + hex + ' 0%, ' + hex + 'dd 100%)');
    var modal = document.getElementById('settingsModal');
    if (modal) {
        modal.style.setProperty('--s-accent', hex);
        modal.style.setProperty('--s-accent-soft', hex + '26');
    }
    var obj = SAMAN_ACCENTS.find(function (a) { return a.hex.toLowerCase() === hex.toLowerCase(); });
    var checkSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
    document.querySelectorAll('.saman-swatch').forEach(function (sw) {
        var on = (sw.style.getPropertyValue('--sw') || '').trim().toLowerCase() === hex.toLowerCase();
        sw.classList.toggle('active', on);
        sw.innerHTML = on ? checkSvg : '';
    });
    var subLbl = document.querySelector('.saman-oled-accent-card .saman-row:last-child .saman-row-sub');
    if (subLbl && obj) subLbl.textContent = obj.name;
    updatePreview();
    updateSamanChrome();
}
window.selectAccentColor = selectAccentColor;

function samanSyncPreviewHome() {
    var root = document.getElementById('previewZone');
    if (!root) return;
    var p = (typeof getProfile === 'function') ? getProfile() : {};
    var nm = (p && p.name ? String(p.name).trim() : '') || 'دوست عزیز';
    var hi = root.querySelector('.pv-home-hi');
    if (hi) hi.textContent = 'سلام ' + nm + '، خوش برگشتی';
    var tasksCount = 0;
    try {
        var raw = localStorage.getItem('siraj-planner-v2') || localStorage.getItem('siraj_planner_tasks');
        if (raw) {
            var parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) tasksCount = parsed.length;
            else if (parsed && Array.isArray(parsed.tasks)) tasksCount = parsed.tasks.length;
        }
    } catch (e) {}
    var bVal = root.querySelector('#pvDynamicTasks');
    if (bVal) bVal.textContent = tasksCount > 0 ? (tasksCount + ' کار ثبت‌شده') : 'برنامه‌ی امروز آماده';
    var lv = root.querySelector('#pvDynamicVoice');
    if (lv) {
        var vMap = { Aoede: 'مهتاب', Puck: 'سهراب', Kore: 'نگار', Orus: 'دارا', Fenrir: 'کیوان', Zephyr: 'نسیم', Charon: 'آرش', Leda: 'یاس' };
        var vk = (settingsDraft && settingsDraft.liveVoice) || localStorage.getItem('siraj_live_voice') || 'Aoede';
        lv.textContent = 'گوینده: ' + (vMap[vk] || vk);
    }
}
window.samanSyncPreviewHome = samanSyncPreviewHome;

function setCardElevation(level) {
    if (!settingsDraft) return;
    settingsDraft.cardElevation = level;
    document.documentElement.setAttribute('data-elevation', level);
    var modal = document.getElementById('settingsModal');
    if (modal) modal.setAttribute('data-elevation', level);
    renderSettingsControls();
    updateSamanChrome();
}
window.setCardElevation = setCardElevation;

function samanSwitchPvScreen(btn, screen) {
    var panel = document.getElementById('settingsPreviewPanel');
    if (panel) panel.setAttribute('data-pv-screen', screen);
    if (btn) {
        var seg = btn.closest('.saman-seg');
        if (seg) {
            seg.querySelectorAll('.saman-seg-btn').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var thumb = seg.querySelector('.saman-seg-thumb');
            if (thumb) {
                var sr = seg.getBoundingClientRect();
                var ar = btn.getBoundingClientRect();
                thumb.style.width = ar.width + 'px';
                thumb.style.transform = 'translateX(' + (-(sr.right - ar.right - 3)) + 'px)';
            }
        }
    }
    var pz = document.getElementById('previewZone');
    if (pz) {
        pz.querySelectorAll('.pv-nav-preview-item[data-pv-go]').forEach(function (it) {
            it.classList.toggle('active', it.getAttribute('data-pv-go') === screen);
        });
    }
    if (typeof samanSyncPreviewHome === 'function') samanSyncPreviewHome();
}
function samanTogglePw(id, btn) {
    var inp = document.getElementById(id);
    if (!inp) return;
    inp.type = inp.type === 'password' ? 'text' : 'password';
}
window.samanTogglePw = samanTogglePw;
function samanCheckPwMatch() {
    var p1 = (document.getElementById('newPass1') || {}).value || '';
    var p2 = (document.getElementById('newPass2') || {}).value || '';
    var hint = document.getElementById('samanPwHint');
    if (!hint) return;
    if (!p1 && !p2) { hint.textContent = 'حداقل ۴ کاراکتر انتخاب کنید'; hint.style.color = 'var(--s-muted)'; }
    else if (p1.length < 4) { hint.textContent = 'رمز باید حداقل ۴ کاراکتر باشد'; hint.style.color = 'var(--s-muted)'; }
    else if (p1 !== p2) { hint.textContent = 'دو رمز واردشده یکسان نیستند'; hint.style.color = '#fb7185'; }
    else { hint.textContent = 'رمز آماده فعال‌سازی است'; hint.style.color = '#34d399'; }
}
window.samanCheckPwMatch = samanCheckPwMatch;
function samanCopyContact(val, btn) {
    try { navigator.clipboard.writeText(val); } catch (e) {}
    if (btn) { btn.classList.add('copied'); setTimeout(function () { btn.classList.remove('copied'); }, 1500); }
    if (typeof toast === 'function') toast('کپی شد: ' + val, 'info');
}
window.samanCopyContact = samanCopyContact;

window.samanSwitchPvScreen = samanSwitchPvScreen;

function setSurfacePreset(preset, btn) {
    if (!settingsDraft) return;
    if (preset === 'solid') {
        settingsDraft.navStyle = 'default';
        settingsDraft.headerStyle = 'solid';
        settingsDraft.inputStyle = 'solid';
        settingsDraft.elementStyle = 'solid';
    } else if (preset === 'glass') {
        settingsDraft.navStyle = 'glass';
        settingsDraft.headerStyle = 'glass';
        settingsDraft.inputStyle = 'glass';
        settingsDraft.elementStyle = 'glass';
    } else {
        settingsDraft.navStyle = 'default';
        settingsDraft.headerStyle = 'glass';
        settingsDraft.inputStyle = 'solid';
        settingsDraft.elementStyle = 'solid';
    }
    if (btn) {
        var seg = btn.closest('.saman-seg');
        if (seg) {
            seg.querySelectorAll('.saman-seg-btn').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var thumb = seg.querySelector('.saman-seg-thumb');
            if (thumb) {
                var sr = seg.getBoundingClientRect();
                var ar = btn.getBoundingClientRect();
                thumb.style.width = ar.width + 'px';
                thumb.style.transform = 'translateX(' + (-(sr.right - ar.right - 3)) + 'px)';
            }
        }
        // Also smoothly update each row switcher thumb without rebuilding DOM
        var map = {
            'row-navStyle': settingsDraft.navStyle === 'glass' ? 'شیشه‌ای' : 'ساده',
            'row-headerStyle': settingsDraft.headerStyle === 'glass' ? 'شیشه‌ای' : 'ساده',
            'row-inputStyle': settingsDraft.inputStyle === 'glass' ? 'شیشه‌ای' : 'ساده',
            'row-elementStyle': settingsDraft.elementStyle === 'glass' ? 'شیشه‌ای' : 'ساده'
        };
        Object.keys(map).forEach(function (k) {
            var rSeg = document.querySelector('.saman-seg[data-seg-key="' + k + '"]');
            if (!rSeg) return;
            var target = null;
            rSeg.querySelectorAll('.saman-seg-btn').forEach(function (rb) {
                var hit = (rb.textContent || '').trim() === map[k];
                rb.classList.toggle('active', hit);
                if (hit) target = rb;
            });
            var rt = rSeg.querySelector('.saman-seg-thumb');
            if (rt && target) {
                var rsr = rSeg.getBoundingClientRect();
                var rar = target.getBoundingClientRect();
                rt.style.width = rar.width + 'px';
                rt.style.transform = 'translateX(' + (-(rsr.right - rar.right - 3)) + 'px)';
            }
        });
    }
    updatePreview();
    updateSamanChrome();
}
window.setSurfacePreset = setSurfacePreset;

function updateDraft(key, value) {
    if (!settingsDraft) return;
    if (['patternSize', 'patternOpacity', 'patternPerCorner', 'navShadowLevel', 'bgImageOpacity', 'autoLockMinutes', 'autoCloseLockMinutes', 'notifPreMinutes', 'studyDefaultMinutes', 'bubbleRadius', 'fontSizePx'].includes(key)) value = parseInt(value, 10);
    if (key === 'bgPreset') { settingsDraft.bgImage = ''; settingsDraft.bgPreset = value; }
    else if (key === 'fontSizePx') { settingsDraft.fontSize = value + 'px'; }
    else if (key && key.indexOf('aiTools.') === 0) {
        const subK = key.split('.')[1];
        if (!settingsDraft.aiTools || typeof settingsDraft.aiTools !== 'object') settingsDraft.aiTools = { webSearch: false, urlContext: true, codeExec: false };
        settingsDraft.aiTools[subK] = value;
    }
    else settingsDraft[key] = value;
        /* ★ رفع باگ: تشخیص state دکمه‌ها با parse کردن onclick */
    var allBtns = document.querySelectorAll('#settingsContentWrap .row-btn, #settingsContentWrap .color-opt, #settingsContentWrap .pattern-opt, #settingsContentWrap .bg-opt, #settingsContentWrap .pattern-preset, #settingsContentWrap .theme-preset-card, #settingsContentWrap .saman-bg-tile, #settingsContentWrap .saman-pat-tile, #settingsContentWrap .saman-pat-dot');
    allBtns.forEach(function(b) {
        var oc = (b.getAttribute('onclick') || '') + ' ' + (b.getAttribute('oninput') || '');
        var m = oc.match(/updateDraft\(\s*['"]([^'"]+)['"]\s*,\s*([^)]+)\s*\)/);
        if (!m) return;
        if (m[1] !== key) return;
        var cleanArg = String(m[2]).replace(/^['"]|['"]$/g, '').trim();
        b.classList.toggle('active', cleanArg === String(value));
    });
    if (typeof samanMoveSegThumbs === 'function') samanMoveSegThumbs();
    if (key === 'navStartCollapsed') {
        var nsub = document.getElementById('samanNavModeSub');
        if (nsub) nsub.textContent = String(value) === 'true' ? 'با عبور ماوس باز می‌شود' : 'همیشه باز در کنار صفحه';
    }
    if (['patternSize', 'patternOpacity', 'patternPerCorner', 'navShadowLevel', 'bgImageOpacity', 'bgBlur', 'bgDim', 'autoLockMinutes', 'notifPreMinutes', 'studyDefaultMinutes', 'bubbleRadius', 'fontSizePx'].includes(key)) {
        document.querySelectorAll('#settingsContentWrap input[type=range]').forEach(inp => {
            if ((inp.getAttribute('oninput') || '').includes("'" + key + "'")) {
                const pct = ((inp.value - inp.min) / (inp.max - inp.min)) * 100;
                inp.style.setProperty('--slider-pct', pct + '%');
                const valEl = inp.parentElement.querySelector('.slider-val');
                if (valEl) {
                    if (key === 'autoLockMinutes') valEl.textContent = value === 0 ? 'خاموش' : (value + ' دقیقه');
                    else if (key === 'bubbleRadius' || key === 'fontSizePx' || key === 'bgBlur') valEl.textContent = value + 'px';
                    else valEl.textContent = value + '%';
                }
            }
        });
    }
    if (['navPosition', 'navStartCollapsed', 'navStyle'].includes(key)) { updatePvNavPreview(); }
    if (key === 'bgPreset' || key === 'bgImage' || key === 'bgImageOpacity' || key === 'bgBlur' || key === 'bgDim') {
        if (key === 'bgBlur' || key === 'bgDim') {
            value = parseInt(value, 10) || 0;
            settingsDraft[key] = value;
            if (typeof settings === 'object' && settings) {
                settings[key] = value;
                if (typeof saveSettings === 'function') saveSettings();
            }
        }
        applyBodyBackground(settingsDraft);
    }
    if (key && key.indexOf('pattern') === 0) {
        applyPattern(document.getElementById('patternLayer'), settingsDraft.pattern, settingsDraft.patternColor1, settingsDraft.patternColor2, settingsDraft.patternPerCorner, settingsDraft.patternSize, settingsDraft.patternPosition, settingsDraft.patternOpacity);
        if (key === 'pattern' || key === 'patternColor1' || key === 'patternColor2') {
            document.querySelectorAll('#settingsContentWrap .saman-pat-tile').forEach(function (tile) {
                var oc = tile.getAttribute('onclick') || '';
                var m = oc.match(/updateDraft\('pattern','([^']+)'\)/);
                if (m) {
                    var th = tile.querySelector('.saman-pat-thumb');
                    if (th) th.setAttribute('style', getPatternThumbStyle(m[1], settingsDraft.patternColor1, settingsDraft.patternColor2));
                }
            });
        }
    }
    updateSamanChrome();
    if (previewRaf) cancelAnimationFrame(previewRaf);
    previewRaf = requestAnimationFrame(() => { updatePreview(); previewRaf = null; });
}

window.updateModelConfig = function (modelId, field, value) {
    if (!settingsDraft) return;
    if (!isAdmin()) return;
    if (!settingsDraft.models) settingsDraft.models = JSON.parse(JSON.stringify(APP_CONFIG.models));
    var m = settingsDraft.models.find(function (x) { return x.id === modelId; });
    if (m) { m[field] = value; }
};

function updatePreview() {
    const pz = document.getElementById('previewZone');
    const pl = document.getElementById('previewPatternLayer');
    const bgImg = document.getElementById('pvBgImg');
    if (!pz || !settingsDraft) return;
    const safeColor = (settingsDraft.themeColor === 'siraj') ? 'siraj' : 'navy';
    const safeMode = ['dark', 'light', 'midnight'].includes(settingsDraft.themeMode) ? settingsDraft.themeMode : 'dark';
    const themeMap = {
        'dark-navy': 'lapis-dark',
        'midnight-navy': 'lapis-dark',
        'dark-siraj': 'carbon',
        'midnight-siraj': 'carbon',
        'light-navy': 'lapis-light',
        'light-siraj': 'paper'
    };
    const themeKey = themeMap[safeMode + '-' + safeColor] || 'lapis-dark';
    pz.setAttribute('data-theme', themeKey);
    syncThemeLogos(themeKey, pz);
    const bgVal = getBgValue(settingsDraft);
    if (bgImg) {
        var blurPx = parseInt(settingsDraft.bgBlur, 10) || 0;
        var dimPct = parseInt(settingsDraft.bgDim, 10) || 0;
        bgImg.style.filter = blurPx > 0 ? ('blur(' + blurPx + 'px)') : '';
        bgImg.style.transform = blurPx > 0 ? 'scale(1.06)' : '';
        if (pl) {
            pl.style.backgroundImage = 'none';
            pl.style.backgroundColor = dimPct > 0 ? ('rgba(0,0,0,' + (dimPct / 100).toFixed(2) + ')') : 'transparent';
            pl.style.opacity = dimPct > 0 ? '1' : '0';
        }
        if (bgVal !== 'none') {
            bgImg.style.background = bgVal;
            bgImg.style.backgroundAttachment = 'fixed';
            bgImg.style.backgroundPosition = 'center';
            if (settingsDraft.bgImage) {
                bgImg.style.backgroundSize = 'cover';
                bgImg.style.backgroundRepeat = 'no-repeat';
            } else if (settingsDraft.bgPreset === 'dots') {
                bgImg.style.backgroundSize = '20px 20px';
                bgImg.style.backgroundRepeat = 'repeat';
            } else {
                bgImg.style.backgroundSize = 'cover';
                bgImg.style.backgroundRepeat = 'no-repeat';
            }
            bgImg.style.opacity = (settingsDraft.bgImageOpacity || 100) / 100;
        } else {
            bgImg.style.background = 'none';
            bgImg.style.backgroundImage = 'none';
        }
    }
    if (!pl) return;
    const scale = (pz.offsetWidth > 60 ? pz.offsetWidth : 310) / 900;
    const pvSize = Math.max(20, settingsDraft.patternSize * scale);
    pl.style.position = 'absolute';
    pl.style.inset = '0';
    pl.style.zIndex = '1';
    pl.style.borderRadius = '18px';
    applyPattern(pl, settingsDraft.pattern, settingsDraft.patternColor1, settingsDraft.patternColor2, settingsDraft.patternPerCorner, pvSize, settingsDraft.patternPosition, settingsDraft.patternOpacity);
    pz.style.fontSize = parseInt(settingsDraft.fontSize) + 'px';
    pz.style.fontFamily = getFontCSS(settingsDraft.fontFamily);
    pz.setAttribute('data-header-style', settingsDraft.headerStyle || 'glass');
    pz.setAttribute('data-input-style', settingsDraft.inputStyle || 'solid');
    pz.setAttribute('data-element-style', settingsDraft.elementStyle || 'solid');
    const br = Math.max(8, Math.min(26, parseInt(settingsDraft.bubbleRadius, 10) || 20));
    const rU = br + 'px ' + br + 'px 6px ' + br + 'px';
    const rB = br + 'px ' + br + 'px ' + br + 'px 6px';
    pz.querySelectorAll('.pv-msg.user').forEach(el => { el.style.borderRadius = rU; });
    pz.querySelectorAll('.pv-msg.bot').forEach(el => { el.style.borderRadius = rB; });
    updatePvNavPreview();
    refreshBgThumbs();
}

function refreshBgThumbs() {
    const s = settingsDraft || settings;
    const isLight = s.themeMode === 'light';
    document.querySelectorAll('.bg-opt').forEach(opt => {
        const id = opt.dataset.value;
        const preset = APP_CONFIG.bgPresets.find(p => p.id === id);
        if (!preset) return;
        const inner = opt.querySelector('div:first-child');
        if (inner) {
            const v = isLight ? (preset.valueLight || preset.value || '') : (preset.value || '');
            inner.style.background = v;
        }
    });
}

function getFontCSS(id) {
    const map = {
        dastkhat: "'Dastkhat','Vazirmatn',sans-serif",
        vazirmatn: "'Vazirmatn',sans-serif",
        estedad: "'Estedad',sans-serif",
        amiri: "'Amiri',serif",
        cairo: "'Cairo',sans-serif",
        'noto-naskh': "'Noto Naskh Arabic',serif",
        inter: "'Inter',sans-serif",
        poppins: "'Poppins',sans-serif",
        'space-grotesk': "'Space Grotesk',sans-serif"
    };
    return map[id] || "'Dastkhat','Vazirmatn',sans-serif";
}

function getPatternThumbStyle(patternId, c1, c2) {
    if (patternId === 'none') {
        return "background-image:url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 120 120%27%3E%3Cg fill=%27none%27 stroke=%27%238A9AB5%27 stroke-width=%272%27 opacity=%27.5%27%3E%3Ccircle cx=%2760%27 cy=%2760%27 r=%2745%27/%3E%3Cpath d=%27M25 25 L95 95%27/%3E%3C/g%3E%3C/svg%3E');background-repeat:no-repeat;background-position:center;background-size:64%;";
    }
    var tpl = PATTERN_TEMPLATES[patternId];
    if (!tpl) return '';
    var svg = tpl(c1 || '#38bdf8', c2 || '#94a3b8').replace(/"/g, "'");
    return "background-image:url('data:image/svg+xml," + encodeURIComponent(svg) + "');background-repeat:repeat;background-position:center;background-size:36px 36px;";
}

function fontRow(f) {
    const s = settingsDraft || settings;
    return '<button class="row-btn' + (s.fontFamily === f.id ? ' active' : '') + '" data-key="fontFamily" data-value="' + f.id + '" onclick="updateDraft(\'fontFamily\',\'' + f.id + '\')" style="font-family:' + getFontCSS(f.id) + '"><svg class="rb-icon" viewBox="0 0 24 24"><path d="M4 7V4h16v3M9 20h6M12 4v16"/></svg><span class="rb-label">' + f.name + '</span></button>';
}

function handleBgUpload(ev) {
    const f = ev.target.files ? ev.target.files[0] : null;
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) { toast('حجم بیش از ۴ مگابایت', 'error'); return; }
    const r = new FileReader();
    r.onload = e => {
        settingsDraft.bgImage = e.target.result;
        settingsDraft.bgPreset = '';
        updatePreview();
        renderSettingsControls();
        toast('تصویر پس‌زمینه انتخاب شد ✓', 'success');
    };
    r.readAsDataURL(f);
    ev.target.value = '';
}

function clearBgImage() {
    if (!settingsDraft) return;
    settingsDraft.bgImage = '';
    settingsDraft.bgPreset = 'none';
    updatePreview();
    renderSettingsControls();
}

function handleProfileUpload(ev) {
    const f = ev.target.files ? ev.target.files[0] : null;
    if (!f) return;
    if (f.size > 1.5 * 1024 * 1024) {
        toast('حجم عکس زیاد است (حداکثر ۱.۵ مگابایت)', 'error');
        return;
    }
    const r = new FileReader();
    r.onload = e => {
        var dataUrl = e.target.result;

        /* ★ ۱. ذخیره در localStorage — منبع اصلی */
        try { localStorage.setItem(PROFILE_IMG_KEY, dataUrl); } catch(err) {}

        /* ★ ۲. آپدیت settings اصلی */
        settings.profileImage = dataUrl;
        saveSettings();

        /* ★ ۳. آپدیت settingsDraft (اگه تنظیمات بازه) */
        if (settingsDraft) settingsDraft.profileImage = dataUrl;

        /* ★ ۴. رفرش همه آواتارها */
        refreshAllAvatars(dataUrl);

        /* ★ ۵. آپدیت آواتار پیش‌نمایش توی تنظیمات */
        var previewEl = document.getElementById('profileAvatarPreview');
        if (previewEl) previewEl.innerHTML = '<img src="' + dataUrl + '" alt="">';

        toast('✓ عکس پروفایل ذخیره شد', 'success');
    };
    r.readAsDataURL(f);
    ev.target.value = '';
}

function refreshAllAvatars(src) {
    if (!src) {
        try { src = localStorage.getItem(PROFILE_IMG_KEY) || ''; } catch(e) { src = ''; }
    }
    if (!src) src = 'siraj-logo.png';

    /* ★ اگه هنوز آواتار توی هدر نیست، دوباره امتحان کن */
    var avatars = document.querySelectorAll('.main-top-avatar img');
    if (avatars.length === 0) {
        /* آواتار هنوز ساخته نشده، بعداً امتحان کن */
        setTimeout(function() { refreshAllAvatars(src); }, 200);
        return;
    }
    avatars.forEach(function(img){ img.src = src; });

    /* preview توی تنظیمات */
    var preview = document.getElementById('profileAvatarPreview');
    if (preview) preview.innerHTML = '<img src="' + src + '" alt="">';
}
function updatePassword() {
    const p1 = document.getElementById('newPass1');
    const p2 = document.getElementById('newPass2');
    if (!p1 || !p2) return;
    const v1 = p1.value.trim(), v2 = p2.value.trim();
    if (!v1) { toast('رمز را وارد کنید', 'error'); return; }
    if (v1 !== v2) { toast('رمزها یکسان نیستند', 'error'); return; }
    if (v1.length < 4) { toast('رمز باید حداقل ۴ کاراکتر باشد', 'error'); return; }
    settingsDraft.password = v1;
    settingsDraft.passwordEnabled = true;
    settings.password = v1;
    settings.passwordEnabled = true;
    saveSettings();
    sessionStorage.setItem(LOCK_SESSION_KEY, '1');
    try { if (typeof registerMySession === 'function') registerMySession(); } catch (e) {}
    p1.value = '';
    p2.value = '';
    toast('قفل برنامه فعال و ذخیره شد ✓', 'success');
    renderSettingsControls();
}
function removePassword() {
    if (!confirm('رمز حذف بشه؟')) return;
    settingsDraft.password = '';
    settingsDraft.passwordEnabled = false;
    settings.password = '';
    settings.passwordEnabled = false;
    saveSettings();
    sessionStorage.removeItem(LOCK_SESSION_KEY);
    toast('رمز حذف شد', 'info');
    renderSettingsControls();
}

function renderSessionsList() {
    const el = document.getElementById('sessionsListInner');
    if (!el) return;
    const sessions = loadSessions();
    const myId = getMySessionId();
    const list = Object.values(sessions).sort((a, b) => b.lastPing - a.lastPing);
    if (!list.length) {
        el.innerHTML = '<div style="font-size:11px;color:var(--text-muted);text-align:center;padding:14px 0">هنوز دستگاه فعالی ثبت نشده</div>';
        return;
    }
    el.innerHTML = list.map(s => {
        const isMe = s.id === myId;
        return '<div class="session-row' + (isMe ? ' current' : '') + '">' +
            '<div class="s-icon"><svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="14" rx="2"/></svg></div>' +
            '<div class="s-info">' +
                '<div class="s-name">' + escapeHtml(getDeviceName(s.ua, s.platform)) + ' ' + (isMe ? '<span class="s-badge">دستگاه فعلی</span>' : '') + '</div>' +
                '<div class="s-sub">' + timeAgo(s.lastPing) + '</div>' +
            '</div>' +
            (isMe ? '' : '<button class="s-del" onclick="removeSession(\'' + s.id + '\')"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button>') +
        '</div>';
    }).join('');
}

function bindContactLinks() {
    document.querySelectorAll('.contact-row[data-link]').forEach(function (row) {
        if (row.dataset.bound === '1') return;
        row.dataset.bound = '1';
        row.style.cursor = 'pointer';
        row.addEventListener('click', function (e) {
            if (e.target.closest('a')) return;
            var link = row.getAttribute('data-link');
            if (!link) return;
            e.preventDefault();
            e.stopPropagation();
            if (link.indexOf('mailto:') === 0) window.location.href = link;
            else window.open(link, '_blank', 'noopener');
        });
    });
}

/* ═══════════════════════════════════════════════════════════════
   RENDER SETTINGS CONTROLS
   ═══════════════════════════════════════════════════════════════ */
function renderSettingsControls() {
    const s = settingsDraft || settings;
    const tabs = document.getElementById('settingsTabs');
    const wrap = document.getElementById('settingsContentWrap');
    if (!tabs || !wrap) return;

    var modalEl = document.getElementById('settingsModal');
    if (modalEl) {
        modalEl.classList.toggle('settings-with-preview', settingsCat === 'appearance');
    }

    var admin = (typeof isAdmin === 'function') ? isAdmin() : false;
    var modelsDraft = settingsDraft.models || JSON.parse(JSON.stringify(APP_CONFIG.models));

    var subState = window._settingsSub || 'general';
    var samanSubs = [
        { id: 'general', label: 'تم و رنگ' },
        { id: 'background', label: 'پس‌زمینه' },
        { id: 'header', label: 'نوارها و المان‌ها' },
        { id: 'font', label: 'فونت' }
    ];
    var samanAppTabsHTML = '<div class="saman-app-tabs" role="tablist">' + samanSubs.map(function (sub) {
        return '<button type="button" class="saman-app-tab' + (subState === sub.id ? ' active' : '') + '" data-sub="' + sub.id + '" onclick="window._settingsSub=\'' + sub.id + '\';renderSettingsControls();">' + sub.label + '</button>';
    }).join('') + '</div>';
    var isAppearanceOpen = (settingsCat === 'appearance');
    var subOpen = isAppearanceOpen && !window._appearanceSubHidden;
    var existingSub = tabs.querySelector('#settingsAppearanceSub');
    var hasAdminTab = !!tabs.querySelector('[data-cat="models"]');

    if (existingSub && hasAdminTab === !!admin) {
        tabs.querySelectorAll('.settings-tab-btn').forEach(function (b) {
            var cat = b.getAttribute('data-cat');
            if (cat === 'appearance') {
                b.classList.toggle('active', isAppearanceOpen);
                b.classList.toggle('sub-open', subOpen);
                b.classList.toggle('has-sub', isAppearanceOpen);
            } else {
                b.classList.toggle('active', cat === settingsCat);
            }
        });
        existingSub.classList.toggle('open', subOpen);
        existingSub.querySelectorAll('.settings-submenu-btn').forEach(function (sb) {
            sb.classList.toggle('active', sb.getAttribute('data-sub') === subState);
        });
    } else {
        var subs = samanSubs;
        var navIcon = {
            appearance: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3 L14 9 L12 12 L10 9 Z"/></svg>',
            behavior: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
            hamsokhan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18"/><path d="M8 7v10"/><path d="M16 7v10"/><path d="M4 10v4"/><path d="M20 10v4"/></svg>',
            models: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.7V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.3A7 7 0 0 0 12 2z"/></svg>',
            profile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 12 0v2"/></svg>',
            privacy: '<svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
            about: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 12v5"/></svg>'
        };
        var navBtn = function (cat, label, extraCls, hintKey, hasArrow) {
            var active = (cat === 'appearance') ? isAppearanceOpen : (settingsCat === cat);
            return '<button class="settings-tab-btn' + (active ? ' active' : '') + (extraCls || '') + '" data-cat="' + cat + '" onclick="switchSettingsCat(\'' + cat + '\')">' +
                navIcon[cat] + label +
                (hintKey ? '<span class="saman-nav-hint" data-hint="' + hintKey + '"></span>' : '') +
                (hasArrow ? '<svg class="settings-tab-arrow" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>' : '<svg class="saman-nav-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>') +
            '</button>';
        };
        var tabsHTML = '';
        tabsHTML += '<div class="saman-nav-group">تنظیمات اصلی</div>';
        tabsHTML += '<div class="saman-nav-card">';
        tabsHTML += navBtn('appearance', 'سیما و چیدمان', (subOpen ? ' sub-open' : '') + ' settings-tab-parent' + (isAppearanceOpen ? ' has-sub' : ''), 'appearance', true);
        tabsHTML += '<div class="settings-submenu' + (subOpen ? ' open' : '') + '" id="settingsAppearanceSub"><div class="settings-submenu-inner">';
        tabsHTML += subs.map(function (sub, idx) {
            var subIcons = {
                general: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18"/></svg>',
                background: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
                header: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>',
                font: '<svg viewBox="0 0 24 24"><path d="M4 7V4h16v3M9 20h6M12 4v16"/></svg>'
            };
            return '<button class="settings-submenu-btn' + (subState === sub.id ? ' active' : '') + '" style="--sub-i:' + idx + '" data-sub="' + sub.id + '" onclick="event.stopPropagation();window._settingsSub=\'' + sub.id + '\';window.__samanSubAnimate=true;renderSettingsControls();"><span class="saman-sub-ic">' + (subIcons[sub.id] || '') + '</span><span>' + sub.label + '</span></button>';
        }).join('');
        tabsHTML += '</div></div>';
        tabsHTML += navBtn('behavior', 'تنظیم سراج', '', 'behavior', false);
        tabsHTML += navBtn('hamsokhan', 'توان و هم‌سخن', '', 'hamsokhan', false);
        if (admin) tabsHTML += navBtn('models', 'مدل‌ها', '', '', false);
        tabsHTML += '</div>';
        tabsHTML += '<div class="saman-nav-group">حساب و امنیت</div>';
        tabsHTML += '<div class="saman-nav-card">';
        tabsHTML += navBtn('profile', 'شناسه من', '', '', false);
        tabsHTML += navBtn('privacy', 'حریم خصوصی', '', 'privacy', false);
        tabsHTML += '</div>';
        tabsHTML += '<div class="saman-nav-group">اطلاعات</div>';
        tabsHTML += '<div class="saman-nav-card">';
        tabsHTML += navBtn('about', 'درباره ما', '', '', false);
        tabsHTML += '</div>';
        tabs.innerHTML = tabsHTML;
    }

    var curColor = (s.themeColor === 'siraj') ? 'siraj' : 'navy';
    var curMode = ['dark', 'light', 'midnight'].includes(s.themeMode) ? s.themeMode : 'dark';
    var brVal = Math.max(8, Math.min(26, parseInt(s.bubbleRadius, 10) || 20));
    var fsVal = Math.max(12, Math.min(22, parseInt(s.fontSize, 10) || 15));
    var curElevation = s.cardElevation || 'subtle';
    var oledAccentCardHTML = curMode !== 'light'
        ? '<section class="saman-card saman-oled-accent-card">' +
            '<div class="saman-row">' +
                '<div class="saman-row-texts">' +
                    '<span class="saman-row-title">حالت نیمه‌شب (OLED)</span>' +
                    '<span class="saman-row-sub">پس‌زمینه‌ی سیاه خالص برای نمایشگر AMOLED</span>' +
                '</div>' +
                '<div class="saman-seg">' +
                    '<button type="button" class="saman-seg-btn row-btn' + (curMode === 'dark' ? ' active' : '') + '" onclick="selectPresetTheme(\'dark\',\'' + curColor + '\')">رنگ اصلی تم</button>' +
                    '<button type="button" class="saman-seg-btn row-btn' + (curMode === 'midnight' ? ' active' : '') + '" onclick="selectPresetTheme(\'midnight\',\'' + curColor + '\')">سیاه خالص</button>' +
                '</div>' +
            '</div>' +
        '</section>'
        : '';
    var nightVariantHTML = oledAccentCardHTML;

    var samanDesktopNow = true;
    try { samanDesktopNow = window.matchMedia('(min-width: 961px)').matches; } catch (e) {}
    var samanRowIcon = {
        sidebar: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="15" y1="4" x2="15" y2="20"/></svg>',
        header: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>',
        comp: '<svg viewBox="0 0 24 24"><rect x="3" y="14" width="18" height="6" rx="3"/><line x1="7" y1="17" x2="13" y2="17"/></svg>',
        layers: '<svg viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>',
        elev: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="12" height="12" rx="2"/><path d="M8 16v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2"/></svg>',
        info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><circle cx="12" cy="7.5" r=".9" fill="currentColor" stroke="none"/></svg>'
    };
    var samanSegRow = function (key, title, sub, iconKey, list, val, subId) {
        return '<div class="saman-row">' +
            '<div class="saman-row-lead">' +
                '<span class="saman-row-ic">' + samanRowIcon[iconKey] + '</span>' +
                '<div class="saman-row-texts">' +
                    '<span class="saman-row-title">' + title + '</span>' +
                    '<span class="saman-row-sub"' + (subId ? ' id="' + subId + '"' : '') + '>' + sub + '</span>' +
                '</div>' +
            '</div>' +
            '<div class="saman-seg" data-seg-key="row-' + key + '">' +
                list.map(function (o) {
                    var arg = o.literal ? o.id : '\'' + o.id + '\'';
                    return '<button type="button" class="saman-seg-btn row-btn' + (String(val) === String(o.id) ? ' active' : '') + '" onclick="samanSegPick(this,\'' + key + '\',' + arg + ')">' + o.label + '</button>';
                }).join('') +
            '</div>' +
        '</div>';
    };
    var allGlass = (s.navStyle === 'glass' && s.headerStyle === 'glass' && s.inputStyle === 'glass' && s.elementStyle === 'glass');
    var allSolid = (s.navStyle !== 'glass' && s.headerStyle !== 'glass' && s.inputStyle !== 'glass' && s.elementStyle !== 'glass');
    var surfacePreset = allGlass ? 'glass' : (allSolid ? 'solid' : 'mixed');
    var samanHeaderDesktopHTML =
        '<section class="saman-card">' +
            '<div class="saman-card-head">رفتار نوار منو</div>' +
            samanSegRow('navStartCollapsed', 'حالت نمایش نوار منو', (!s.navStartCollapsed ? 'همیشه باز در کنار صفحه' : 'با عبور ماوس باز می‌شود'), 'sidebar', [{ id: false, label: 'ثابت', literal: true }, { id: true, label: 'جمع‌شونده', literal: true }], !!s.navStartCollapsed, 'samanNavModeSub') +
            '<div class="saman-row">' +
                '<div class="saman-row-lead">' +
                    '<span class="saman-row-ic">' + samanRowIcon.elev + '</span>' +
                    '<div class="saman-row-texts">' +
                        '<span class="saman-row-title">عمق برجستگی کارت‌ها</span>' +
                        '<span class="saman-row-sub">سایه و تفکیک سطوح در سراسر اپ</span>' +
                    '</div>' +
                '</div>' +
                '<div class="saman-seg">' +
                    [{ id: 'flat', label: 'تخت' }, { id: 'subtle', label: 'ظریف' }, { id: 'elevated', label: 'برجسته' }].map(function (o) {
                        return '<button type="button" class="saman-seg-btn row-btn' + (curElevation === o.id ? ' active' : '') + '" onclick="setCardElevation(\'' + o.id + '\')">' + o.label + '</button>';
                    }).join('') +
                '</div>' +
            '</div>' +
        '</section>' +
        '<section class="saman-card">' +
            '<div class="saman-card-head saman-card-head-row">' +
                '<span>جنس و بافت سطوح</span>' +
                '<div class="saman-seg saman-preset-seg" data-seg-key="surface-preset">' +
                    '<div class="saman-seg-thumb saman-accent-thumb"></div>' +
                    '<button type="button" class="saman-seg-btn' + (surfacePreset === 'solid' ? ' active' : '') + '" onclick="setSurfacePreset(\'solid\',this)">همه ساده</button>' +
                    '<button type="button" class="saman-seg-btn' + (surfacePreset === 'mixed' ? ' active' : '') + '" onclick="setSurfacePreset(\'mixed\',this)">ترکیبی</button>' +
                    '<button type="button" class="saman-seg-btn' + (surfacePreset === 'glass' ? ' active' : '') + '" onclick="setSurfacePreset(\'glass\',this)">همه شیشه‌ای</button>' +
                '</div>' +
            '</div>' +
            samanSegRow('navStyle', 'نوار منوی کناری', 'ستون دسته‌بندی‌ها', 'sidebar', [{ id: 'default', label: 'ساده' }, { id: 'glass', label: 'شیشه‌ای' }], s.navStyle === 'glass' ? 'glass' : 'default') +
            samanSegRow('headerStyle', 'هدر بالایی', 'نوار شناور عنوان صفحه', 'header', [{ id: 'solid', label: 'ساده' }, { id: 'glass', label: 'شیشه‌ای' }], s.headerStyle === 'glass' ? 'glass' : 'solid') +
            samanSegRow('inputStyle', 'نوار نوشتن پیام', 'کادر ارسال گفتگو', 'comp', [{ id: 'solid', label: 'ساده' }, { id: 'glass', label: 'شیشه‌ای' }], s.inputStyle === 'glass' ? 'glass' : 'solid') +
            samanSegRow('elementStyle', 'دکمه‌ها و کارت‌ها', 'کارت‌ها، چیپ‌ها و کلیدها', 'layers', [{ id: 'solid', label: 'ساده' }, { id: 'glass', label: 'شیشه‌ای' }], s.elementStyle === 'glass' ? 'glass' : 'solid') +
        '</section>';
    var appearanceContent = {
        general:
            '<div class="setting-group"><label>تم‌های برگزیده مطالعه و سراج (۴ تم)</label>' +
                '<div class="themes4-grid">' + APP_CONFIG.themes4.map(function (th) {
                    var isMatch = (curColor === th.color) && (th.mode === 'light' ? curMode === 'light' : curMode !== 'light');
                    var clickMode = th.mode === 'light' ? 'light' : (curMode === 'midnight' ? 'midnight' : 'dark');
                    return '<button type="button" class="theme-preset-card' + (isMatch ? ' active' : '') + '" onclick="selectPresetTheme(\'' + clickMode + '\',\'' + th.color + '\')">' +
                        '<div class="tpc-swatches">' + th.swatches.map(function (hx) { return '<span style="background:' + hx + '"></span>'; }).join('') + '</div>' +
                        '<div class="tpc-meta"><b>' + th.name + '</b><span>' + th.sub + '</span></div>' +
                    '</button>';
                }).join('') + '</div>' +
            '</div>' +
            nightVariantHTML +
            '<div class="setting-group"><label>گردی گوشه پیام‌ها (سبک پیام‌رسان)</label>' +
                '<div class="slider-row">' +
                    '<input type="range" min="8" max="26" step="1" value="' + brVal + '" oninput="updateDraft(\'bubbleRadius\', this.value)">' +
                    '<span class="slider-val">' + brVal + 'px</span>' +
                '</div>' +
            '</div>' +
            '<div class="setting-group"><label>اندازه متن</label>' +
                '<div class="slider-row">' +
                    '<input type="range" min="12" max="22" step="1" value="' + fsVal + '" oninput="updateDraft(\'fontSizePx\', this.value)">' +
                    '<span class="slider-val">' + fsVal + 'px</span>' +
                '</div>' +
            '</div>',
        background:
            '<section class="saman-card">' +
                '<div class="saman-card-head">پس‌زمینه‌های آماده</div>' +
                '<div class="saman-bg-grid">' +
                    APP_CONFIG.bgPresets.map(function (bp) {
                        var isActive = (s.bgPreset || 'none') === bp.id && !s.bgImage;
                        var bgCss = bp.value || 'var(--bg-base, var(--s-bg))';
                        return '<button type="button" class="saman-bg-tile' + (isActive ? ' active' : '') + '" onclick="updateDraft(\'bgPreset\',\'' + bp.id + '\');if(typeof saveSettings===\'function\'){settings.bgPreset=\'' + bp.id + '\';settings.bgImage=\'\';saveSettings();}">' +
                            '<div class="saman-bg-thumb" style="background:' + bgCss + ';">' +
                                (isActive ? '<span class="saman-tile-check"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>' : '') +
                            '</div>' +
                            '<span class="saman-bg-name">' + bp.name + '</span>' +
                        '</button>';
                    }).join('') +
                '</div>' +
            '</section>' +
            '<section class="saman-card">' +
                '<div class="saman-card-head saman-card-head-row">' +
                    '<span>تصویر و جلوه‌ی پس‌زمینه</span>' +
                    (s.bgImage ? '<button type="button" class="saman-btn-danger" style="height:26px;padding:0 10px;font-size:11px;" onclick="clearBgImage()">حذف تصویر</button>' : '') +
                '</div>' +
                '<div style="padding:14px 16px;display:flex;flex-direction:column;gap:14px;">' +
                    '<label class="saman-upload-zone">' +
                        '<input type="file" accept="image/*" onchange="handleBgUpload(event)" style="display:none">' +
                        '<span class="saman-upload-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg></span>' +
                        '<span class="saman-upload-copy"><strong>' + (s.bgImage ? 'جایگزینی تصویر پس‌زمینه' : 'انتخاب تصویر از دستگاه') + '</strong><small>فرمت‌های JPG، PNG یا WebP · ذخیره و نمایش زنده</small></span>' +
                    '</label>' +
                '</div>' +
            '</section>' +
            '<div class="setting-group"><label>تاری پس‌زمینه (Blur)</label>' +
                '<div class="slider-row">' +
                    '<input type="range" min="0" max="24" step="2" value="' + (s.bgBlur || 0) + '" oninput="updateDraft(\'bgBlur\',this.value)">' +
                    '<span class="slider-val">' + (s.bgBlur || 0) + 'px</span>' +
                '</div>' +
            '</div>' +
            '<div class="setting-group"><label>تیرگی و کنتراست متن</label>' +
                '<div class="slider-row">' +
                    '<input type="range" min="0" max="70" step="5" value="' + (s.bgDim || 0) + '" oninput="updateDraft(\'bgDim\',this.value)">' +
                    '<span class="slider-val">' + (s.bgDim || 0) + '%</span>' +
                '</div>' +
            '</div>' +
            (s.bgImage ?
                '<div class="setting-group"><label>شفافیت تصویر</label>' +
                    '<div class="slider-row">' +
                        '<input type="range" min="20" max="100" step="5" value="' + (s.bgImageOpacity || 100) + '" oninput="updateDraft(\'bgImageOpacity\',this.value)">' +
                        '<span class="slider-val">' + (s.bgImageOpacity || 100) + '%</span>' +
                    '</div>' +
                '</div>' : ''),
        header: samanDesktopNow ? samanHeaderDesktopHTML :
            '<div class="setting-group"><label>پین و نمایش نوار منو</label>' +
                '<div class="row-btns" style="grid-template-columns:1fr 1fr">' +
                    '<button class="row-btn' + (!s.navStartCollapsed ? ' active' : '') + '" onclick="updateDraft(\'navStartCollapsed\',false)"><span class="rb-label">پین شده (ثابت)</span></button>' +
                    '<button class="row-btn' + (s.navStartCollapsed ? ' active' : '') + '" onclick="updateDraft(\'navStartCollapsed\',true)"><span class="rb-label">جمع‌شونده خودکار</span></button>' +
                '</div>' +
            '</div>' +
            '<div class="setting-group"><label>جنس و پس‌زمینه نوار منو</label>' +
                '<div class="row-btns">' + APP_CONFIG.navStyles.map(st =>
                    '<button class="row-btn' + (s.navStyle === st.id ? ' active' : '') + '" onclick="updateDraft(\'navStyle\',\'' + st.id + '\')"><svg class="rb-icon" viewBox="0 0 24 24">' + st.icon + '</svg><span class="rb-label">' + st.name + '</span></button>'
                ).join('') + '</div>' +
            '</div>' +
            '<div class="setting-group"><label>پس‌زمینه هدر</label>' +
                '<div class="row-btns">' + APP_CONFIG.headerStyles.map(h =>
                    '<button class="row-btn' + (s.headerStyle === h.id ? ' active' : '') + '" onclick="updateDraft(\'headerStyle\',\'' + h.id + '\')"><svg class="rb-icon" viewBox="0 0 24 24">' + h.icon + '</svg><span class="rb-label">' + h.name + '</span></button>'
                ).join('') + '</div>' +
            '</div>' +
            '<div class="setting-group"><label>نوار نوشتن پیام</label>' +
                '<div class="row-btns">' + APP_CONFIG.inputStyles.map(i =>
                    '<button class="row-btn' + (s.inputStyle === i.id ? ' active' : '') + '" onclick="updateDraft(\'inputStyle\',\'' + i.id + '\')"><svg class="rb-icon" viewBox="0 0 24 24">' + i.icon + '</svg><span class="rb-label">' + i.name + '</span></button>'
                ).join('') + '</div>' +
            '</div>' +
            '<div class="setting-group"><label>استایل المان‌ها</label>' +
                '<div class="row-btns">' + APP_CONFIG.elementStyles.map(el =>
                    '<button class="row-btn' + (s.elementStyle === el.id ? ' active' : '') + '" onclick="updateDraft(\'elementStyle\',\'' + el.id + '\')"><svg class="rb-icon" viewBox="0 0 24 24">' + el.icon + '</svg><span class="rb-label">' + el.name + '</span></button>'
                ).join('') + '</div>' +
            '</div>',
        pattern:
            '<section class="saman-card">' +
                '<div class="saman-card-head saman-card-head-row">' +
                    '<span>نقش‌مایه‌های مینیمال پس‌زمینه</span>' +
                    '<span class="saman-badge">' + (s.pattern === 'none' ? 'بدون طرح' : ((APP_CONFIG.patterns.find(function (p) { return p.id === s.pattern; }) || {}).name || 'فعال')) + '</span>' +
                '</div>' +
                '<div class="saman-pat-grid">' + APP_CONFIG.patterns.map(function (pat) {
                    var isAct = s.pattern === pat.id;
                    return '<button type="button" class="saman-pat-tile' + (isAct ? ' active' : '') + '" onclick="updateDraft(\'pattern\',\'' + pat.id + '\')">' +
                        '<div class="saman-pat-thumb" style="' + getPatternThumbStyle(pat.id, s.patternColor1, s.patternColor2) + '">' +
                            (isAct ? '<span class="saman-tile-check"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>' : '') +
                        '</div>' +
                        '<span class="saman-bg-name">' + pat.name + '</span>' +
                    '</button>';
                }).join('') + '</div>' +
            '</section>' +
            '<section class="saman-card">' +
                '<div class="saman-card-head">رنگ و ظرافت طرح</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-texts">' +
                        '<span class="saman-row-title">پالت‌های آماده</span>' +
                        '<span class="saman-row-sub">ترکیب رنگ هماهنگ با تم‌های تیره و روشن</span>' +
                    '</div>' +
                    '<div class="saman-pat-presets">' +
                        APP_CONFIG.patternPresets.map(function (pr) {
                            var isActive = s.patternColor1 === pr.c1 && s.patternColor2 === pr.c2;
                            return '<button type="button" class="saman-pat-dot' + (isActive ? ' active' : '') + '" title="' + pr.n + '" onclick="updateDraft(\'patternColor1\',\'' + pr.c1 + '\');updateDraft(\'patternColor2\',\'' + pr.c2 + '\')" style="background:linear-gradient(135deg,' + pr.c1 + ' 0%,' + pr.c1 + ' 50%,' + pr.c2 + ' 50%,' + pr.c2 + ' 100%)"></button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-texts">' +
                        '<span class="saman-row-title">رنگ‌های دلخواه</span>' +
                        '<span class="saman-row-sub">تنظیم جداگانه‌ی دو رنگ نقش‌مایه</span>' +
                    '</div>' +
                    '<div class="saman-dual-pick">' +
                        '<label class="saman-color-chip"><input type="color" value="' + s.patternColor1 + '" oninput="updateDraft(\'patternColor1\',this.value)"><span>رنگ ۱</span></label>' +
                        '<label class="saman-color-chip"><input type="color" value="' + s.patternColor2 + '" oninput="updateDraft(\'patternColor2\',this.value)"><span>رنگ ۲</span></label>' +
                    '</div>' +
                '</div>' +
                '<div class="saman-row" style="flex-direction:column;align-items:stretch;gap:8px;">' +
                    '<div class="saman-sl-head"><span class="saman-row-title">اندازه‌ی نقش‌مایه</span><span class="saman-sl-badge">' + s.patternSize + 'px</span></div>' +
                    '<input type="range" min="60" max="350" step="10" value="' + s.patternSize + '" oninput="updateDraft(\'patternSize\',this.value);this.previousElementSibling.lastChild.textContent=this.value+\'px\'">' +
                '</div>' +
                '<div class="saman-row" style="flex-direction:column;align-items:stretch;gap:8px;">' +
                    '<div class="saman-sl-head"><span class="saman-row-title">شفافیت لطیف طرح</span><span class="saman-sl-badge">' + s.patternOpacity + '%</span></div>' +
                    '<input type="range" min="10" max="100" step="5" value="' + s.patternOpacity + '" oninput="updateDraft(\'patternOpacity\',this.value);this.previousElementSibling.lastChild.textContent=this.value+\'%\'">' +
                '</div>' +
            '</section>',
        font:
            '<div class="setting-group">' +
                '<div class="group-subtitle">فونت‌های فارسی</div>' +
                '<div class="row-btns">' + APP_CONFIG.fonts.persian.map(fontRow).join('') + '</div>' +
                '<div class="group-subtitle">فونت‌های عربی</div>' +
                '<div class="row-btns">' + APP_CONFIG.fonts.arabic.map(fontRow).join('') + '</div>' +
                '<div class="group-subtitle">فونت‌های انگلیسی</div>' +
                '<div class="row-btns">' + APP_CONFIG.fonts.english.map(fontRow).join('') + '</div>' +
            '</div>'
    };

    var modelsHTML = '';
    if (admin) {
        modelsHTML = '<div class="setting-group">' +
            '<label style="font-size:13px;font-weight:800;color:var(--accent)">🧠 مدل‌های هوش مصنوعی سراج</label>' +
            '<div style="display:flex;align-items:center;gap:8px;margin:14px 0 10px">' +
                '<span style="font-size:12px;font-weight:800;color:var(--text-muted)">مدل‌ها:</span>' +
                '<span class="admin-badge">✓ ادمین</span>' +
                '<button onclick="window.__logoutAdmin()" style="margin-right:auto;padding:5px 12px;border-radius:8px;border:1px solid rgba(239,68,68,.3);background:transparent;color:#F87171;font-family:var(--font-text);font-size:10px;font-weight:700;cursor:pointer">خروج</button>' +
            '</div>' +
            modelsDraft.map(function (m) {
                return '<div style="padding:14px;border-radius:16px;border:1px solid ' + m.color + '40;background:' + m.color + '08;margin-bottom:12px">' +
                    '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">' +
                        '<div style="width:42px;height:42px;border-radius:14px;background:' + m.color + '20;border:1px solid ' + m.color + '50;display:flex;align-items:center;justify-content:center;color:' + m.color + '">' +
                            (window.MODEL_ICONS && window.MODEL_ICONS[m.id] ? window.MODEL_ICONS[m.id] : m.emoji) +
                        '</div>' +
                        '<div>' +
                            '<div style="font-size:14px;font-weight:800;color:' + m.color + '">' + escapeHtml(m.name) + '</div>' +
                            '<div style="font-size:11px;color:var(--text-muted);margin-top:2px">' + escapeHtml(m.desc) + '</div>' +
                        '</div>' +
                    '</div>' +
                    '<label style="font-size:10.5px;color:var(--text-muted);font-weight:700;display:block;margin-bottom:4px">URL پروکسی</label>' +
                    '<input type="text" value="' + escapeHtml(m.baseURL || '') + '" oninput="window.updateModelConfig(\'' + m.id + '\',\'baseURL\',this.value)" class="model-field-editable" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid var(--border);color:var(--text-main);font-family:var(--font-text);font-size:11px;outline:none;direction:ltr;margin-bottom:8px">' +
                    '<label style="font-size:10.5px;color:var(--text-muted);font-weight:700;display:block;margin-bottom:4px">نام مدل API</label>' +
                    '<input type="text" value="' + escapeHtml(m.apiModel || '') + '" oninput="window.updateModelConfig(\'' + m.id + '\',\'apiModel\',this.value)" class="model-field-editable" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid var(--border);color:var(--text-main);font-family:var(--font-text);font-size:11px;outline:none;direction:ltr;margin-bottom:8px">' +
                    '<label style="font-size:10.5px;color:var(--text-muted);font-weight:700;display:block;margin-bottom:4px">شخصیت و پرامپت (systemExtra)</label>' +
                    '<textarea oninput="window.updateModelConfig(\'' + m.id + '\',\'systemExtra\',this.value)" placeholder="اینجا شخصیت مدل رو بنویس..." class="model-field-editable" style="width:100%;min-height:120px;padding:9px 12px;border-radius:10px;border:1px solid var(--border);color:var(--text-main);font-family:var(--font-text);font-size:11px;outline:none;resize:vertical;line-height:1.8">' + escapeHtml(m.systemExtra || '') + '</textarea>' +
                    '</div>';
            }).join('') +
            '<button onclick="window.__downloadPromptsJSON()" style="width:100%;margin-top:8px;padding:12px;border-radius:12px;border:2px dashed var(--accent);background:rgba(59,130,246,.06);color:var(--accent);font-family:var(--font-text);font-size:12px;font-weight:800;cursor:pointer">' +
                '📥 دانلود prompts.json' +
            '</button>' +
        '</div>';
    } else {
        modelsHTML = '<div class="setting-group">' +
            '<div style="padding:14px;border-radius:14px;background:linear-gradient(135deg,rgba(239,68,68,.08),rgba(239,68,68,.02));border:1px solid rgba(239,68,68,.25);text-align:center">' +
                '<div style="font-size:26px;margin-bottom:8px">🔒</div>' +
                '<div style="font-size:12.5px;font-weight:800;color:#F87171;margin-bottom:6px">ویرایش فقط برای سازنده</div>' +
                '<div style="font-size:11px;color:var(--text-muted);line-height:1.8;margin-bottom:12px">برای ویرایش پرامپت مدل‌ها، رمز ادمین رو وارد کن</div>' +
                '<input type="password" id="adminPassInput" placeholder="رمز ادمین..." style="width:100%;padding:10px 14px;border-radius:10px;border:1px solid var(--border);background:var(--primary);color:var(--text-main);font-family:var(--font-text);font-size:12.5px;outline:none;text-align:center;margin-bottom:8px;direction:ltr">' +
                '<button onclick="window.__promptAdminPassword(document.getElementById(\'adminPassInput\').value)" style="width:100%;padding:11px;border-radius:10px;border:none;background:linear-gradient(135deg,var(--accent-light),var(--accent-dark));color:#fff;font-family:var(--font-text);font-size:12.5px;font-weight:800;cursor:pointer">🔓 فعال‌سازی حالت ادمین</button>' +
            '</div>' +
        '</div>';
    }

        /* ★ profileImage رو از localStorage بگیر */
    try {
        var savedProf = localStorage.getItem(PROFILE_IMG_KEY);
        if (savedProf) {
            s.profileImage = savedProf;
            if (settingsDraft) settingsDraft.profileImage = savedProf;
        }
    } catch (e) {}
    var p = getProfile();
    var src = s.profileImage || 'siraj-logo.png';
    var lvl = getUserLevel();
    var dv = getDefaultView();
    var lo = ['beginner', 'intermediate', 'advanced'];
    var lh = lo.map(function (k) { return '<button class="level-opt' + (k === lvl ? ' active' : '') + '" data-level="' + k + '">' + LEVEL_LABELS[k] + '</button>'; }).join('');
    var vo = ['chat', 'live', 'planner', 'blog', 'videos'];
    var vh = vo.map(function (k) { return '<button class="default-view-opt' + (k === dv ? ' active' : '') + '" data-view="' + k + '">' + VIEW_LABELS[k] + '</button>'; }).join('');
        try {
        var savedProfImg2 = localStorage.getItem(PROFILE_IMG_KEY);
        if (savedProfImg2) {
            s.profileImage = savedProfImg2;
            if (settingsDraft) settingsDraft.profileImage = savedProfImg2;
        }
    } catch (e) {}
    var profileHTML =
        '<div class="setting-group profile-section">' +
            '<label style="font-size:13px;font-weight:800;color:var(--accent)"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-left:5px"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>شناسه و مشخصات من</label>' +
        '<div class="saman-avatar-wrap" style="position:relative;width:fit-content;margin:14px auto">' +
                '<div class="about-avatar" id="profileAvatarPreview" style="margin:0;cursor:pointer"><img src="' + src + '" alt=""></div>' +
                '<label class="profile-upload-badge" for="profileUploadInput" title="تغییر عکس پروفایل">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>' +
                    '<input type="file" id="profileUploadInput" accept="image/*" onchange="handleProfileUpload(event)" style="display:none">' +
                '</label>' +
            '</div>' +
            '<div class="saman-ph-name" id="samanHeroName">' + (p.name ? escapeHtml(p.name) : 'کاربر') + '</div>' +
            '<span class="saman-level-pill" id="samanHeroLevel">سطح ' + (LEVEL_LABELS[lvl] || lvl) + '</span>' +
            '<div class="profile-access-note"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><circle cx="12" cy="7.5" r=".9" fill="currentColor" stroke="none"/></svg><span>دستیار هوشمند سراج به این اطلاعات دسترسی داره.</span></div>' +
            '<input type="text" id="profileName" placeholder="اسمت چیه؟" value="' + (p.name ? escapeHtml(p.name) : '') + '" style="width:100%;padding:11px 14px;border-radius:12px;border:1px solid var(--border);background:var(--primary);color:var(--text-main);font-family:var(--font-text);font-size:12.5px;outline:none;margin-bottom:8px;margin-top:8px">' +
            '<textarea id="profileBio" placeholder="یه توضیح کوتاه..." style="width:100%;min-height:90px;padding:11px 14px;border-radius:12px;border:1px solid var(--border);background:var(--primary);color:var(--text-main);font-family:var(--font-text);font-size:12.5px;outline:none;resize:vertical;line-height:1.8;margin-bottom:8px">' + (p.bio ? escapeHtml(p.bio) : '') + '</textarea>' +
            '<span class="saman-form-hint">با تغییر اطلاعات، ذخیره را بزن</span>' +
            '<button class="btn-primary" id="profileSaveBtn" style="width:100%;justify-content:center;margin-top:6px"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>ذخیره</button>' +
        '</div>' +
        '<div class="level-selector"><div class="level-selector-title"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></svg>سطح زبان عربیت</div>' +
            '<div class="level-options">' + lh + '</div>' +
            '<button class="level-determine-btn" id="determineLevelBtn">سطحمو نمی‌دونم، با هوش مصنوعی تعیین کن</button>' +
        '</div>' +
        '<div class="default-view-selector"><div class="default-view-title"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>تب دیفالت هنگام ورود</div>' +
            '<div class="default-view-options">' + vh + '</div>' +
            '<p class="saman-bento-helper" id="samanDefaultViewHelper">با باز کردن سراج، تب «' + (VIEW_LABELS[dv] || dv) + '» نمایش داده می‌شود.</p>' +
        '</div>';

    var samanPvKeep = document.getElementById('settingsPreviewPanel') || window.__samanPvPanel || null;
    wrap.innerHTML =
        '<div class="settings-content' + (settingsCat === 'appearance' ? ' active' : '') + '" data-cat="appearance">' +
            '<div class="saman-app-tabs-wrap">' + samanAppTabsHTML + '</div>' +
            '<div class="saman-app-body">' + (appearanceContent[subState] || appearanceContent.general) + '</div>' +
        '</div>' +

        '<div class="settings-content' + (settingsCat === 'behavior' ? ' active' : '') + '" data-cat="behavior">' +
            '<section class="saman-card">' +
                '<div class="saman-card-head">هوش و مدل پاسخ‌دهی</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><path d="M12 3l2 5.2L19.2 10 14 12l-2 5.2L10 12 4.8 10 10 8.2 12 3z"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">مدل پیش‌فرض</span>' +
                            '<span class="saman-row-sub">موتور اصلی تحلیل و گفتگو</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="bh-model">' +
                        APP_CONFIG.models.map(function (m) {
                            var isActive = (s.selectedModel || 'hakim') === m.id;
                            return '<button type="button" class="saman-seg-btn row-btn' + (isActive ? ' active' : '') + '" onclick="samanSegPick(this,\'selectedModel\',\'' + m.id + '\')">' + escapeHtml(m.name) + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">شدت تفکر سراج</span>' +
                            '<span class="saman-row-sub">عمق استدلال پیش از پاسخ‌دهی</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="bh-think">' +
                        [{ id: 'auto', name: 'خودکار' }, { id: 'low', name: 'کم' }, { id: 'medium', name: 'متوسط' }, { id: 'high', name: 'زیاد' }].map(function (tk) {
                            var curTk = s.thinkingLevel || (s.thinking ? 'high' : 'auto');
                            return '<button type="button" class="saman-seg-btn row-btn' + (curTk === tk.id ? ' active' : '') + '" onclick="samanSegPick(this,\'thinkingLevel\',\'' + tk.id + '\')">' + tk.name + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><path d="M4 19h16M7 16V9M12 16V5M17 16v-4"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">سطح پاسخ‌دهی</span>' +
                            '<span class="saman-row-sub">میزان تخصص و جزئیات ادبی</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="bh-level">' +
                        [{ id: 'beginner', name: 'ساده' }, { id: 'intermediate', name: 'متوسط' }, { id: 'advanced', name: 'تخصصی' }].map(function (lv) {
                            return '<button type="button" class="saman-seg-btn row-btn' + ((s.aiLevel || 'intermediate') === lv.id ? ' active' : '') + '" onclick="samanSegPick(this,\'aiLevel\',\'' + lv.id + '\')">' + lv.name + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
            '</section>' +
            '<section class="saman-card">' +
                '<div class="saman-card-head">زبان و لهجه</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">زبان پاسخ</span>' +
                            '<span class="saman-row-sub">زبان اصلی توضیحات سراج</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="bh-lang">' +
                        [{ id: 'fa', name: 'فارسی' }, { id: 'ar', name: 'عربی' }, { id: 'en', name: 'English' }].map(function (lg) {
                            return '<button type="button" class="saman-seg-btn row-btn' + ((s.aiLang || 'fa') === lg.id ? ' active' : '') + '" onclick="samanSegPick(this,\'aiLang\',\'' + lg.id + '\')">' + lg.name + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><path d="M4 10v4M8 6v12M12 3v18M16 6v12M20 10v4"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">لهجه گفتار و پاسخ عربی</span>' +
                            '<span class="saman-row-sub">لهجه‌ی پیش‌فرض برای ترجمه و محاوره</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="bh-dialect">' +
                        APP_CONFIG.dialects.map(function (dl) {
                            var curDl = s.dialect || 'fusha';
                            return '<button type="button" class="saman-seg-btn row-btn' + (curDl === dl.id ? ' active' : '') + '" onclick="samanSegPick(this,\'dialect\',\'' + dl.id + '\')">' + escapeHtml(dl.name) + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
            '</section>' +
            '<section class="saman-card">' +
                '<div class="saman-card-head">ابزارها و تعامل هوشمند</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">مطالعه خودکار لینک‌ها</span>' +
                            '<span class="saman-row-sub">اگر نشانی اینترنتی در پیام بفرستی سراج آن را می‌خواند</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="bh-url">' +
                        '<button type="button" class="saman-seg-btn row-btn' + ((!(s.aiTools) || s.aiTools.urlContext !== false) ? ' active' : '') + '" onclick="samanSegPick(this,\'aiTools.urlContext\',true)">فعال</button>' +
                        '<button type="button" class="saman-seg-btn row-btn' + ((s.aiTools && s.aiTools.urlContext === false) ? ' active' : '') + '" onclick="samanSegPick(this,\'aiTools.urlContext\',false)">خاموش</button>' +
                    '</div>' +
                '</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">پاپ‌آپ هوش مصنوعی در دیگر صفحات</span>' +
                            '<span class="saman-row-sub">نمایش شناور سراج بیرون از صفحه گفتگو</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="bh-popup">' +
                        [{ id: 'off', name: 'خاموش' }, { id: 'always', name: 'همیشه' }, { id: 'active', name: 'فقط فعال' }].map(function (pp) {
                            return '<button type="button" class="saman-seg-btn row-btn' + ((s.aiPopup || 'off') === pp.id ? ' active' : '') + '" onclick="samanSegPick(this,\'aiPopup\',\'' + pp.id + '\')">' + pp.name + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">اعلان‌ها و یادآورها</span>' +
                            '<span class="saman-row-sub">یادآوری تمرین‌ها و مرور روزانه</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="bh-notif">' +
                        '<button type="button" class="saman-seg-btn row-btn' + (s.notifEnabled !== false ? ' active' : '') + '" onclick="samanSegPick(this,\'notifEnabled\',true)">فعال</button>' +
                        '<button type="button" class="saman-seg-btn row-btn' + (s.notifEnabled === false ? ' active' : '') + '" onclick="samanSegPick(this,\'notifEnabled\',false)">خاموش</button>' +
                    '</div>' +
                '</div>' +
            '</section>' +
        '</div>' +
        '<div class="settings-content' + (settingsCat === 'hamsokhan' ? ' active' : '') + '" data-cat="hamsokhan">' +
            '<section class="saman-card">' +
                '<div class="saman-card-head">ورودی و کنترل میکروفون</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">نحوه فعال‌سازی میکروفون</span>' +
                            '<span class="saman-row-sub">در حالت Hold با نگه‌داشتن دکمه صحبت گوش می‌دهد</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="hs-mode">' +
                        '<button type="button" class="saman-seg-btn row-btn' + ((s.liveTalkMode || localStorage.getItem('siraj_live_talk_mode') || 'tap') === 'tap' ? ' active' : '') + '" onclick="samanSegPick(this,\'liveTalkMode\',\'tap\');if(window.__setLiveTalkModePref)window.__setLiveTalkModePref(\'tap\')">کلیکی</button>' +
                        '<button type="button" class="saman-seg-btn row-btn' + ((s.liveTalkMode || localStorage.getItem('siraj_live_talk_mode') || 'tap') === 'hold' ? ' active' : '') + '" onclick="samanSegPick(this,\'liveTalkMode\',\'hold\');if(window.__setLiveTalkModePref)window.__setLiveTalkModePref(\'hold\')">نگه‌داشتن</button>' +
                    '</div>' +
                '</div>' +
            '</section>' +
            '<section class="saman-card">' +
                '<div class="saman-card-head saman-card-head-row">' +
                    '<span>گوینده صوتی هم‌سخن</span>' +
                    '<button type="button" class="saman-btn" onclick="if(window.testLiveVoice)window.testLiveVoice((settingsDraft&&settingsDraft.liveVoice)||localStorage.getItem(\'siraj_live_voice\')||\'Aoede\')">تست صدا</button>' +
                '</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><path d="M4 10v4M8 6v12M12 3v18M16 6v12M20 10v4"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">انتخاب صدا</span>' +
                            '<span class="saman-row-sub">گوینده‌ی پیش‌فرض مکالمه زنده</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="hs-voice">' +
                        (window.__LIVE_VOICE_OPTIONS || [
                            { id: 'Aoede', name: 'مهتاب' },
                            { id: 'Puck', name: 'سهراب' },
                            { id: 'Kore', name: 'نگار' },
                            { id: 'Orus', name: 'دارا' },
                            { id: 'Fenrir', name: 'کیوان' },
                            { id: 'Zephyr', name: 'نسیم' },
                            { id: 'Charon', name: 'آرش' },
                            { id: 'Leda', name: 'یاس' }
                        ]).slice(0, 4).map(function (v) {
                            var curV = s.liveVoice || localStorage.getItem('siraj_live_voice') || 'Aoede';
                            return '<button type="button" class="saman-seg-btn row-btn' + (curV === v.id ? ' active' : '') + '" onclick="samanSegPick(this,\'liveVoice\',\'' + v.id + '\');if(window.__setLiveVoicePref)window.__setLiveVoicePref(\'' + v.id + '\');if(window.samanSyncPreviewHome)window.samanSyncPreviewHome()">' + v.name + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">صداهای تکمیلی</span>' +
                            '<span class="saman-row-sub">انتخاب از بین گویندگان دیگر</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="hs-voice2">' +
                        (window.__LIVE_VOICE_OPTIONS || [
                            { id: 'Aoede', name: 'مهتاب' },
                            { id: 'Puck', name: 'سهراب' },
                            { id: 'Kore', name: 'نگار' },
                            { id: 'Orus', name: 'دارا' },
                            { id: 'Fenrir', name: 'کیوان' },
                            { id: 'Zephyr', name: 'نسیم' },
                            { id: 'Charon', name: 'آرش' },
                            { id: 'Leda', name: 'یاس' }
                        ]).slice(4, 8).map(function (v) {
                            var curV = s.liveVoice || localStorage.getItem('siraj_live_voice') || 'Aoede';
                            return '<button type="button" class="saman-seg-btn row-btn' + (curV === v.id ? ' active' : '') + '" onclick="samanSegPick(this,\'liveVoice\',\'' + v.id + '\');if(window.__setLiveVoicePref)window.__setLiveVoicePref(\'' + v.id + '\');if(window.samanSyncPreviewHome)window.samanSyncPreviewHome()">' + v.name + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
            '</section>' +
            '<section class="saman-card">' +
                '<div class="saman-card-head">پردازش و هوش مکالمه</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-lead">' +
                        '<span class="saman-row-ic"><svg viewBox="0 0 24 24"><path d="M12 3l2 5.2L19.2 10 14 12l-2 5.2L10 12 4.8 10 10 8.2 12 3z"/></svg></span>' +
                        '<div class="saman-row-texts">' +
                            '<span class="saman-row-title">هوش مکالمه زنده</span>' +
                            '<span class="saman-row-sub">سرعت و عمق پردازش صوتی</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="hs-model">' +
                        (function () {
                            var curLm = s.liveModel || localStorage.getItem('siraj_live_model') || 'gemini-3.8-live';
                            if (curLm === 'gemini-3.1-flash-live-preview') curLm = 'gemini-3.8-live';
                            return [
                                { id: 'gemini-3.8-live', lbl: 'پایدار' },
                                { id: 'gemini-3.8-live-extended-thinking', lbl: 'تأمل عمیق' },
                                { id: 'gemini-2.5-flash-native-audio-preview-12-2025', lbl: 'کلاسیک' }
                            ].map(function (m) {
                                return '<button type="button" class="saman-seg-btn row-btn' + (curLm === m.id ? ' active' : '') + '" onclick="samanSegPick(this,\'liveModel\',\'' + m.id + '\');if(window.__setLiveModelPref)window.__setLiveModelPref(\'' + m.id + '\')">' + m.lbl + '</button>';
                            }).join('');
                        })() +
                    '</div>' +
                '</div>' +
            '</section>' +
        '</div>' +
        (admin ? '<div class="settings-content' + (settingsCat === 'models' ? ' active' : '') + '" data-cat="models">' + modelsHTML + '</div>' : '') +

        '<div class="settings-content' + (settingsCat === 'profile' ? ' active' : '') + '" data-cat="profile">' +
            profileHTML +
        '</div>' +

        '<div class="settings-content' + (settingsCat === 'privacy' ? ' active' : '') + '" data-cat="privacy">' +
            '<section class="saman-card">' +
                '<div class="saman-card-head saman-card-head-row">' +
                    '<div style="display:flex;flex-direction:column;gap:2px;">' +
                        '<span style="font-size:13.5px;font-weight:700;color:var(--s-text)">امنیت و قفل برنامه</span>' +
                        '<span style="font-size:11.5px;font-weight:400;color:var(--s-muted)">قفل ورود با رمز روی این مرورگر</span>' +
                    '</div>' +
                    '<span class="saman-badge' + (s.passwordEnabled && s.password ? ' emerald' : '') + '">' + (s.passwordEnabled && s.password ? 'فعال' : 'غیرفعال') + '</span>' +
                '</div>' +
                (s.passwordEnabled && s.password
                    ? '<div class="saman-row">' +
                        '<div class="saman-row-texts"><span class="saman-row-title">رمز قفل برنامه فعال است</span><span class="saman-row-sub">برای تغییر یا حذف رمز از دکمه‌های روبه‌رو استفاده کنید.</span></div>' +
                        '<div style="display:inline-flex;gap:7px;flex-wrap:wrap;">' +
                            '<button type="button" class="saman-btn" onclick="removePassword()">تغییر رمز</button>' +
                            '<button type="button" class="saman-btn-danger" onclick="removePassword()">برداشتن قفل</button>' +
                        '</div>' +
                    '</div>'
                    : '<div style="padding:16px 18px;display:flex;flex-direction:column;gap:14px;">' +
                        '<div class="saman-pass-grid">' +
                            '<div class="saman-field">' +
                                '<label for="newPass1" class="saman-field-lbl">رمز جدید</label>' +
                                '<div class="saman-pw-wrap">' +
                                    '<input type="password" class="password-input" id="newPass1" placeholder="••••" maxlength="32" oninput="samanCheckPwMatch()">' +
                                    '<button type="button" class="saman-pw-eye" onclick="samanTogglePw(\'newPass1\',this)" aria-label="نمایش رمز"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>' +
                                '</div>' +
                            '</div>' +
                            '<div class="saman-field">' +
                                '<label for="newPass2" class="saman-field-lbl">تکرار رمز</label>' +
                                '<div class="saman-pw-wrap">' +
                                    '<input type="password" class="password-input" id="newPass2" placeholder="••••" maxlength="32" oninput="samanCheckPwMatch()">' +
                                    '<button type="button" class="saman-pw-eye" onclick="samanTogglePw(\'newPass2\',this)" aria-label="نمایش رمز"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>' +
                                '</div>' +
                            '</div>' +
                        '</div>' +
                        '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">' +
                            '<span id="samanPwHint" style="font-size:11.5px;color:var(--s-muted)">حداقل ۴ کاراکتر انتخاب کنید</span>' +
                            '<button type="button" class="btn-primary" id="samanEnablePwBtn" onclick="updatePassword()">فعال‌سازی قفل</button>' +
                        '</div>' +
                    '</div>'
                ) +
                '<div class="saman-row" style="border-top:0.5px solid var(--s-sep);">' +
                    '<div class="saman-row-texts">' +
                        '<span class="saman-row-title">قفل خودکار پس از بسته شدن</span>' +
                        '<span class="saman-row-sub">' + ((s.passwordEnabled && s.password) ? 'پس از گذشت زمان انتخابی، دوباره رمز می‌خواهد.' : 'برای کارکرد این بخش، ابتدا رمز قفل برنامه را فعال کن.') + '</span>' +
                    '</div>' +
                    '<div class="saman-seg" data-seg-key="priv-autolock">' +
                        [{ v: 0, n: 'فوری' }, { v: 5, n: '۵ دقیقه' }, { v: 10, n: '۱۰ دقیقه' }, { v: 20, n: '۲۰ دقیقه' }, { v: 30, n: '۳۰ دقیقه' }].map(function (opt) {
                            var curCl = parseInt(s.autoCloseLockMinutes) || 0;
                            return '<button type="button" class="saman-seg-btn row-btn' + (curCl === opt.v ? ' active' : '') + '" onclick="samanSegPick(this,\'autoCloseLockMinutes\',' + opt.v + ')">' + opt.n + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' +
            '</section>' +
            '<section class="saman-card">' +
                '<div class="saman-card-head saman-card-head-row"><span>دستگاه‌های فعال</span><span class="saman-badge">نشست محلی</span></div>' +
                '<div style="padding:12px 18px;" id="sessionsListInner"></div>' +
            '</section>' +
            '<section class="saman-card">' +
                '<div class="saman-card-head">پشتیبان‌گیری و بازیابی</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-texts"><span class="saman-row-title">دانلود پشتیبان</span><span class="saman-row-sub">دریافت فایل JSON از تنظیمات و شناسه کاربری</span></div>' +
                    '<button type="button" class="saman-btn" onclick="exportBackup()">دانلود</button>' +
                '</div>' +
                '<div class="saman-row">' +
                    '<div class="saman-row-texts"><span class="saman-row-title">بازیابی اطلاعات</span><span class="saman-row-sub">بازگرداندن تنظیمات از فایل پشتیبان قبلی</span></div>' +
                    '<label class="saman-btn" style="cursor:pointer"><input type="file" accept=".json" onchange="importBackup(event)" style="display:none">بازیابی</label>' +
                '</div>' +
            '</section>' +
            '<section class="saman-danger-card">' +
                '<div class="saman-row">' +
                    '<div class="saman-row-texts"><span class="saman-row-title" style="color:#fb7185">پاک کردن همه گفتگوها</span><span class="saman-row-sub">تاریخچه گفتگوها و داده‌های موقت این مرورگر حذف می‌شوند.</span></div>' +
                    '<button type="button" class="saman-btn-danger" onclick="if(confirm(\'همه گفتگوهای ذخیره‌شده پاک شوند؟\')){localStorage.removeItem(\'siraj-history\');createNewChat(true);renderHistory();toast(\'همه گفتگوها پاک شد\',\'info\');}">پاک کردن</button>' +
                '</div>' +
            '</section>' +
        '</div>' +

        '<div class="settings-content' + (settingsCat === 'about' ? ' active' : '') + '" data-cat="about">' +
            '<section class="saman-card saman-about-hero">' +
                '<div class="about-dahpat-top-band" style="margin:0;padding:0;border:none;background:transparent;">' +
                    '<div class="about-dahpat-logo-wrap" aria-label="لوگوی رسمی استودیو داهپَت">' +
                        '<img src="assets/dahpat-full-dark.svg" alt="Studio Dahpat" class="dahpat-logo-img dahpat-logo-dark">' +
                        '<img src="assets/dahpat-full-light.svg" alt="Studio Dahpat" class="dahpat-logo-img dahpat-logo-light">' +
                    '</div>' +
                    '<div class="about-dahpat-brand-text">' +
                        '<div class="about-dahpat-tag">استودیو داهپَت · Studio Dahpat</div>' +
                        '<div class="about-dahpat-subtag">اکوسیستم آموزش هوشمند، نرم‌افزار و هوش مصنوعی · نسخه ' + (s.appVersion || '1.0') + '</div>' +
                    '</div>' +
                '</div>' +
            '</section>' +
            '<section class="saman-card" style="padding:18px 20px;">' +
                '<div class="about-story-flat" style="margin:0;padding:0;">' +
                    '<div class="about-greeting">هر مسیر بزرگی در یادگیری، با یک چراغ روشن آغاز می‌شود؛ چراغی که نه فقط راه را نشان دهد، بلکه شوقِ رفتن را هم در دل زنده کند. به دنیای «سراج» خوش آمدید. 🌱</div>' +
                    '<p class="about-para">' +
                        'هوشواره‌ی «سراج» در استودیو داهپَت طراحی و توسعه یافته است؛ که حامد انصاری‌فر و محمدمهدی راهزانی پایه‌گذار استودیو داهپَت می‌باشند. ایده‌ی سراج از یک دغدغه‌ی واقعی و ملموس در فضای دانشگاهی شکل گرفت: اینکه چرا یادگیری زبان و ادبیات عربی باید همچنان در قالب‌های خشک و حفظ‌محور بماند، در حالی که فناوری‌های نوین می‌توانند آن را به تجربه‌ای زنده، عمیق و کاربردی تبدیل کنند؟' +
                    '</p>' +
                    '<div class="about-callout">' +
                        '<div class="about-callout-title">سراج چیست؟</div>' +
                        '<p class="about-para">' +
                            'سراج (به معنای چراغ و فروغ دانش) تنها یک ربات گفتگوی ساده نیست؛ بلکه یک همراه آموزشی هوشمند و مهارت‌محور برای دانشجویان، اساتید و علاقه‌مندان زبان و ادبیات عربی است. در سراج تلاش شده است به‌جای ارائه پاسخ‌های خام، بر تقویت مهارت‌های اصیل زبان — از صرف و نحو و بلاغت گرفته تا مکالمه زنده در بخش «هم‌سخن» — تمرکز شود تا مسیر یادگیری از حالت طوطی‌وار خارج شده و به تسلط واقعی بینجامد.' +
                        '</p>' +
                    '</div>' +
                    '<p class="about-para">' +
                        'استودیو داهپَت در آغاز این مسیر روشن ایستاده است؛ مسیری که با پژوهش، خلاقیت و دغدغه‌ی تحول در شیوه‌های یادگیری پیش می‌رود و با همراهی و بازخورد شما روزبه‌روز پخته‌تر و کامل‌تر خواهد شد.' +
                    '</p>' +
                    '<div class="about-closing">خوشحالیم که در این مسیر هم‌سفر ما هستید. ✨</div>' +
                '</div>' +
            '</section>' +
            '<div class="saman-sec-head">بنیان‌گذاران استودیو داهپت</div>' +
            '<div class="saman-founders-grid">' +
                '<article class="saman-card saman-founder-card">' +
                    '<div class="saman-founder-head">' +
                        '<div class="saman-monogram mono-blue">ح ا</div>' +
                        '<div style="display:flex;flex-direction:column;gap:4px;">' +
                            '<strong style="font-size:14.5px;color:var(--s-text)">حامد انصاری‌فر</strong>' +
                            '<span class="saman-badge" style="width:fit-content">هم‌بنیان‌گذار</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-role-tags">' +
                        '<span class="saman-role-tag">معمار و مدیر محصول</span>' +
                        '<span class="saman-role-tag">طراح UI/UX</span>' +
                        '<span class="saman-role-tag">طراح هویت بصری و گرافیک</span>' +
                        '<span class="saman-role-tag">توسعه‌دهنده فرانت‌اند و وب</span>' +
                        '<span class="saman-role-tag">طراح آموزشی (EdTech)</span>' +
                        '<span class="saman-role-tag">مهندسی پرامپت و تغذیه مدل (RAG)</span>' +
                    '</div>' +
                '</article>' +
                '<article class="saman-card saman-founder-card">' +
                    '<div class="saman-founder-head">' +
                        '<div class="saman-monogram mono-ochre">م ر</div>' +
                        '<div style="display:flex;flex-direction:column;gap:4px;">' +
                            '<strong style="font-size:14.5px;color:var(--s-text)">محمد مهدی راهزانی</strong>' +
                            '<span class="saman-badge" style="width:fit-content">هم‌بنیان‌گذار</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="saman-role-tags">' +
                        '<span class="saman-role-tag">توسعه‌دهنده بک‌اند و پایتون</span>' +
                        '<span class="saman-role-tag">طراح منطق محصول</span>' +
                        '<span class="saman-role-tag">معمار داده و زیرساخت آفلاین</span>' +
                        '<span class="saman-role-tag">متخصص فنی و مهندسی</span>' +
                    '</div>' +
                '</article>' +
            '</div>' +
            '<div class="saman-sec-head">راه‌های ارتباطی</div>' +
            '<div class="saman-contact-grid">' +
                [
                    { title: 'ایمیل', val: 'ranshamed.fr@gmail.com', sq: 'sq-lapis', ic: '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/>' },
                    { title: 'تلگرام', val: '@Ra_Nsss', sq: 'sq-sky', ic: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>' },
                    { title: 'اینستاگرام', val: 'Hamed_Rans', sq: 'sq-rose', ic: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor"/>' },
                    { title: 'ایکس', val: 'Hamed_Rans', sq: 'sq-slate', ic: '<path d="M4 4l16 16M20 4L4 20"/>' }
                ].map(function (c) {
                    return '<button type="button" class="saman-contact-tile" onclick="samanCopyContact(\'' + c.val + '\',this)">' +
                        '<span class="saman-ct-lead">' +
                            '<span class="saman-sq ' + c.sq + '" style="width:32px;height:32px;border-radius:10px;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + c.ic + '</svg></span>' +
                            '<span style="display:flex;flex-direction:column;min-width:0;text-align:right;">' +
                                '<span class="saman-ct-title">' + c.title + '</span>' +
                                '<span class="saman-ct-val" dir="ltr">' + c.val + '</span>' +
                            '</span>' +
                        '</span>' +
                        '<span class="saman-copy-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></span>' +
                    '</button>';
                }).join('') +
            '</div>' +
            '<div style="text-align:center;font-size:11.5px;color:var(--s-muted);padding:6px 0;" dir="ltr">Studio Dahpat · v' + (s.appVersion || '1.0') + '</div>' +
        '</div>';

    /* Keep preview panel mounted in .settings-body so bottom-center slide animation works cleanly */
    if (samanPvKeep) {
        window.__samanPvPanel = samanPvKeep;
        var sBodyEl = document.querySelector('#settingsModal .settings-body');
        if (sBodyEl && samanPvKeep.parentElement !== sBodyEl) {
            sBodyEl.appendChild(samanPvKeep);
        }
    }
    /* Subtle staggered entrance animation when switching tabs OR sub-tabs */
    if (window.__samanLastCat !== settingsCat || window.__samanSubAnimate) {
        window.__samanLastCat = settingsCat;
        window.__samanSubAnimate = false;
        var activePane = wrap.querySelector('.settings-content[data-cat="' + settingsCat + '"]');
        if (activePane) {
            var animTarget = (settingsCat === 'appearance' && activePane.querySelector('.saman-app-body')) || activePane;
            animTarget.classList.remove('saman-tab-enter');
            void animTarget.offsetWidth;
            animTarget.classList.add('saman-tab-enter');
        }
    }

    setTimeout(function () {
        samanInitSegs();
        document.querySelectorAll('#settingsContentWrap input[type=range]').forEach(function (inp) {
            inp.setAttribute('dir', 'ltr');
            inp.style.direction = 'ltr';
            var pct = ((inp.value - inp.min) / (inp.max - inp.min)) * 100;
            inp.style.setProperty('--slider-pct', pct + '%');
        });
        if (settingsCat === 'privacy') renderSessionsList();
        // bindContactLinks();

        var profilePaneEl = document.querySelector('.settings-content[data-cat="profile"]');
        if (profilePaneEl) {
            var lvl2 = getUserLevel();
            profilePaneEl.querySelectorAll('.level-opt').forEach(function (b) {
                b.classList.toggle('active', b.getAttribute('data-level') === lvl2);
                b.onclick = function () {
                    var l = b.getAttribute('data-level');
                    setUserLevel(l);
                    profilePaneEl.querySelectorAll('.level-opt').forEach(function (x) { x.classList.remove('active'); });
                    b.classList.add('active');
                    var pl = profilePaneEl.querySelector('#samanHeroLevel');
                    if (pl) pl.textContent = 'سطح ' + LEVEL_LABELS[l];
                    if (window.toast) window.toast('سطح ' + LEVEL_LABELS[l] + ' انتخاب شد ✓', 'success');
                };
            });
            var dv2 = getDefaultView();
            profilePaneEl.querySelectorAll('.default-view-opt').forEach(function (b) {
                b.classList.toggle('active', b.getAttribute('data-view') === dv2);
                b.onclick = function () {
                    var v = b.getAttribute('data-view');
                    setDefaultView(v);
                    profilePaneEl.querySelectorAll('.default-view-opt').forEach(function (x) { x.classList.remove('active'); });
                    b.classList.add('active');
                    var hv = profilePaneEl.querySelector('#samanDefaultViewHelper');
                    if (hv) hv.textContent = 'با باز کردن سراج، تب «' + VIEW_LABELS[v] + '» نمایش داده می‌شود.';
                    if (window.toast) window.toast('تب دیفالت: ' + VIEW_LABELS[v], 'success');
                };
            });
            var dlvl = profilePaneEl.querySelector('#determineLevelBtn');
            if (dlvl) {
                dlvl.onclick = function () {
                    closeSettings();
                    if (typeof window.setAiStage === 'function') window.setAiStage('docked');
                    setTimeout(function () {
                        var q = document.getElementById('q');
                        if (q) {
                            q.value = 'میخوام سطح عربیم رو تعیین کنی. چند سوال از آسون به سخت ازم بپرس و آخرش سطحم رو مشخص کن.';
                            if (typeof window.handleInput === 'function') window.handleInput();
                            q.focus();
                        }
                    }, 350);
                };
            }
            var pn = profilePaneEl.querySelector('#profileName');
            if (pn) {
                pn.addEventListener('input', function () {
                    var hn = profilePaneEl.querySelector('#samanHeroName');
                    if (hn) hn.textContent = (pn.value || '').trim() || 'کاربر';
                });
            }
            var sp = profilePaneEl.querySelector('#profileSaveBtn');
            if (sp) {
                sp.onclick = function () {
                    var p2 = getProfile();
                    var nameEl = profilePaneEl.querySelector('#profileName');
                    var bioEl = profilePaneEl.querySelector('#profileBio');
                    p2.name = nameEl ? nameEl.value : '';
                    p2.bio = bioEl ? bioEl.value : '';
                    saveProfile(p2);
                    if (window.toast) window.toast('ذخیره شد ✓', 'success');
                    if (typeof window.renderPanelForPlanner === 'function') window.renderPanelForPlanner();
                };
            }
        }
    }, 30);
    updateSamanChrome();
}

/* ═══════════════════════════════════════════════════════════════
   CLICKABLE
   ═══════════════════════════════════════════════════════════════ */
function ensureClickable() {
    const s = document.getElementById('navSlider');
    if (s) { s.style.pointerEvents = 'none'; s.style.zIndex = '0'; }
    document.querySelectorAll('.bottom-nav-btn, .nav-collapse-tab').forEach(b => {
        b.style.pointerEvents = 'auto';
        b.style.position = 'relative';
        b.style.zIndex = '2';
    });
}

document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        setTimeout(() => {
            ensureClickable();
            if (typeof window.updateNavSlider === 'function') window.updateNavSlider(false);
            const root = document.documentElement;
            const cur = root.style.getPropertyValue('--siraj-bg');
            if (cur) {
                root.style.setProperty('--siraj-bg', '');
                void root.offsetWidth;
                root.style.setProperty('--siraj-bg', cur);
            }
        }, 100);
        if (settings.passwordEnabled && settings.password) {
            const closeMins = parseInt(settings.autoCloseLockMinutes) || 0;
            const lastTs = parseInt(localStorage.getItem(LOCK_LAST_ACTIVE_KEY) || '0', 10);
            const expiredCloseLock = (closeMins > 0 && lastTs > 0 && (Date.now() - lastTs) >= (closeMins * 60 * 1000));
            if (settings.lockOnTabSwitch || expiredCloseLock) {
                sessionStorage.removeItem(LOCK_SESSION_KEY);
                try { localStorage.removeItem(LOCK_GRACE_UNLOCKED_KEY); } catch (e) {}
                const ls = document.getElementById('lockScreen');
                if (ls) ls.classList.add('open');
            }
        }
        if (settings.passwordEnabled && settings.password && sessionStorage.getItem(LOCK_SESSION_KEY) === '1') {
            recordLockActivity();
            pingMySession();
        }
    } else {
        recordLockActivity();
    }
});
window.addEventListener('scroll', ensureClickable, { passive: true });
window.addEventListener('resize', () => { if (typeof window.updateNavSlider === 'function') window.updateNavSlider(false); });
window.addEventListener('beforeunload', () => { try { recordLockActivity(); unregisterMySession(); } catch (e) {} });

/* ═══════════════════════════════════════════════════════════════
   DEV NOTIFICATIONS
   ═══════════════════════════════════════════════════════════════ */
function loadDevNotifSeen() { try { return JSON.parse(localStorage.getItem(DEV_NOTIF_SEEN_KEY) || '[]'); } catch (e) { return []; } }
function saveDevNotifSeen(arr) { try { localStorage.setItem(DEV_NOTIF_SEEN_KEY, JSON.stringify(arr.slice(-200))); } catch (e) {} }
function loadDevNotifCache() { try { return JSON.parse(localStorage.getItem(DEV_NOTIF_CACHE_KEY) || '[]'); } catch (e) { return []; } }
function saveDevNotifCache(arr) { try { localStorage.setItem(DEV_NOTIF_CACHE_KEY, JSON.stringify(arr.slice(-50))); } catch (e) {} }

function getMyUserId() {
    var uid = localStorage.getItem('siraj_uid');
    if (!uid) {
        uid = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        localStorage.setItem('siraj_uid', uid);
    }
    return uid;
}

async function fetchDevNotifications() {
    if (!APP_CONFIG.devNotifUrl || !APP_CONFIG.devNotifUrl.trim()) return;
    try {
        var url = APP_CONFIG.devNotifUrl.trim();
        var sep = url.indexOf('?') > -1 ? '&' : '?';
        var res = await fetch(url + sep + '_t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) return;
        var data = await res.json();
        if (!Array.isArray(data)) return;
        saveDevNotifCache(data);
        processDevNotifications(data);
    } catch (e) {
        try {
            var cached = loadDevNotifCache();
            if (cached.length) processDevNotifications(cached);
        } catch (err) {}
    }
}

function processDevNotifications(arr) {
    var seen = loadDevNotifSeen();
    var uid = getMyUserId();
    var now = Date.now();
    arr.forEach(function (n) {
        if (!n || !n.id) return;
        if (seen.indexOf(n.id) > -1) return;
        if (n.expiresAt && now > n.expiresAt) { seen.push(n.id); return; }
        if (n.targetUsers && Array.isArray(n.targetUsers) && n.targetUsers.length > 0) {
            if (n.targetUsers.indexOf(uid) < 0) return;
        }
        showDevNotification(n);
        seen.push(n.id);
    });
    saveDevNotifSeen(seen);
}

function showDevNotification(n) {
    var emoji = n.emoji || (n.type === 'warning' ? '⚠️' : n.type === 'success' ? '✅' : '❌');
    var title = n.title || 'اعلان از سراج';
    var body = n.body || '';
    if (typeof window.__pushDevNotificationToPanel === 'function') {
        try {
            window.__pushDevNotificationToPanel({ id: 'dev_' + n.id, type: 'dev', title: title, body: body, emoji: emoji, devType: n.type || 'info', ts: Date.now(), answered: true });
        } catch (e) {}
    }
    if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
        try {
            var sys = new Notification(emoji + ' ' + title, { body: body, icon: 'siraj-logo.png', tag: 'siraj_dev_' + n.id });
            sys.onclick = function () { window.focus(); sys.close(); };
        } catch (e) {}
    }
    showDevNotifPopup(emoji, title, body);
}

function showDevNotifPopup(emoji, title, body) {
    if (window.__aiUiSpringEngine && typeof window.showIslandNotif === 'function') {
        window.showIslandNotif((emoji ? emoji + ' ' : '') + title, 'info', 4400);
    }
    var old = document.getElementById('devNotifPopup');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'devNotifPopup';
    el.className = 'task-notif-popup';
    el.innerHTML =
        '<button class="task-notif-close" id="devNotifClose">✕</button>' +
        '<div class="task-notif-head"><div class="task-notif-icon">' + emoji + '</div><div class="task-notif-title">اعلان از سراج</div></div>' +
        '<div class="task-notif-task"><b>' + escapeHtml(title) + '</b></div>' +
        (body ? '<div style="font-size:12px;color:var(--text-muted);line-height:1.8;margin-bottom:12px">' + escapeHtml(body) + '</div>' : '') +
        '<div class="task-notif-actions"><button class="yes-btn" id="devNotifOk">متوجه شدم</button></div>';
    document.body.appendChild(el);
    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            el.classList.add('show');
        });
    });
    var close = function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 550); };
    el.querySelector('#devNotifClose').onclick = close;
    el.querySelector('#devNotifOk').onclick = close;
    setTimeout(function () { if (el.parentNode && el.classList.contains('show')) close(); }, 20000);
}

window.__checkDevNotifsNow = function () {
    if (!APP_CONFIG.devNotifUrl || !APP_CONFIG.devNotifUrl.trim()) { toast('آدرس اعلان‌های سازنده تنظیم نشده', 'error'); return; }
    fetchDevNotifications().then(function () { toast('بررسی انجام شد ✓', 'success'); });
};

setTimeout(fetchDevNotifications, 8000);
setInterval(fetchDevNotifications, 5 * 60 * 1000);

/* ═══════════════════════════════════════════════════════════════
   PWA
   ═══════════════════════════════════════════════════════════════ */
window._deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    window._deferredInstallPrompt = e;
    setTimeout(showInstallButton, 5000);
});
function showInstallButton() {
    if (!window._deferredInstallPrompt) return;
    if (document.getElementById('pwaInstallBtn')) return;
    if (localStorage.getItem('siraj_install_dismissed') === '1') return;
    var btn = document.createElement('button');
    btn.id = 'pwaInstallBtn';
    btn.className = 'pwa-install-btn';
    btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3v13M7 12l5 5 5-5"/><path d="M5 21h14"/></svg>نصب اپلیکیشن سراج';
    btn.onclick = async function () {
        if (!window._deferredInstallPrompt) return;
        window._deferredInstallPrompt.prompt();
        var result = await window._deferredInstallPrompt.userChoice;
        if (result.outcome === 'accepted') { toast('سراج نصب شد! 🎉', 'success'); btn.remove(); }
        else { localStorage.setItem('siraj_install_dismissed', '1'); btn.remove(); }
        window._deferredInstallPrompt = null;
    };
    document.body.appendChild(btn);
    setTimeout(function () { if (btn.parentNode) btn.remove(); }, 30000);
}
window.addEventListener('appinstalled', function () {
    var b = document.getElementById('pwaInstallBtn');
    if (b) b.remove();
    toast('سراج با موفقیت نصب شد! 🎉', 'success');
});

/* ═══════════════════════════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════════════════════════ */
window.addEventListener('load', () => {
    var splashStart = Date.now();
    var splashMinTime = 1100;
    var needLock = !!(settings.passwordEnabled && settings.password && !shouldBypassLockWithCloseGrace());
    var tryHideSplash = function () {
        var elapsed = Date.now() - splashStart;
        var wait = Math.max(0, splashMinTime - elapsed);
        setTimeout(function () {
            var sl = document.getElementById('splashLoader');
            var slImg = sl ? sl.querySelector('.splash-logo img') : null;
            var hdrImg = document.querySelector('#ghEmblem img');
            var lockImg = document.getElementById('lockBrandImg');
            if (needLock) {
                if (sl) sl.classList.add('zoom-to-lock');
                flyLogoToTarget(slImg, lockImg, function () {
                    if (sl) { sl.classList.add('hidden'); sl.classList.remove('zoom-to-lock'); }
                    var inp = document.getElementById('lockInput');
                    if (inp) inp.focus();
                });
            } else {
                var app = document.getElementById('appContainer');
                if (app) {
                    app.classList.add('app-entering-soft');
                    setTimeout(function () { app.classList.remove('app-entering-soft'); }, 800);
                }
                if (sl) sl.classList.add('fading-out');
                flyLogoToTarget(slImg, hdrImg, function () {
                    if (sl) { sl.classList.add('hidden'); sl.classList.remove('fading-out'); }
                });
                setTimeout(function () {
                    if (sl) { sl.classList.add('hidden'); sl.classList.remove('fading-out'); }
                    var vc = document.getElementById('view-chat');
                    if (vc) { vc.classList.add('active'); vc.style.display = ''; }
                    if (document.body) document.body.classList.add('negah-view-active');
                    if (typeof window.renderNegahBento === 'function') window.renderNegahBento(true);
                }, 900);
            }
        }, wait);
    };
    tryHideSplash();

    try {
        const savedImg = localStorage.getItem(PROFILE_IMG_KEY);
        if (savedImg && !settings.profileImage) settings.profileImage = savedImg;
    } catch (e) {}

       /* ═══════════════════════════════════════════════════════════════
       SERVICE WORKER + AUTO UPDATE
       ═══════════════════════════════════════════════════════════════ */
        /* ═══════════════════════════════════════════════════════════════
       SERVICE WORKER — غیرفعال موقت
       دلیل: SW باعث می‌شد fetch های API کش بشن و خطای «Failed to fetch» بده
       برای فعال‌سازی مجدد: ENABLE_SW را true کن (فقط بعد از اصلاح sw.js)
       ═══════════════════════════════════════════════════════════════ */
    const ENABLE_SW = false;
    if (ENABLE_SW && 'serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
            .catch(function (err) { console.warn('[SW]', err); });
    }
    initNavState();
    applySettingsToUI();
    ensureCurrentFontLoaded();
    fetchPromptsFromGitHub();

    if (!currentChatId) createNewChat(true);
    toggleWelcome();
    renderPanelForChat();
    renderPlanner();
    renderBlog();
    renderCommunity();
    renderTools();
    ensureClickable();

    setTimeout(() => { if (typeof window.updateNavSlider === 'function') window.updateNavSlider(false); }, 700);

    cleanupSessions();
    checkLock();
    if (typeof window.__initSmartHoldStt === 'function') window.__initSmartHoldStt();

        sessionPingInterval = setInterval(() => {
        if (settings.passwordEnabled && settings.password && sessionStorage.getItem(LOCK_SESSION_KEY) === '1') {
            pingMySession();
            cleanupSessions();
            if (settingsCat === 'privacy') renderSessionsList();
        }
    }, 30000);

    resetInactivityTimer();

    /* ★ رفرش آواتارهای هدر بعد از لود کامل */
    setTimeout(refreshAllAvatars, 500);
    setTimeout(refreshAllAvatars, 1500);
    setTimeout(refreshAllAvatars, 3000);
});

/* ═══════════════════════════════════════════════════════════════
   FORCE UPDATE (کش‌شکن دستی از کنسول)
   ═══════════════════════════════════════════════════════════════ */
window.__forceUpdate = function () {
    if (!confirm('کش پاک بشه و صفحه رفرش بشه؟')) return;
    if ('caches' in window) {
        caches.keys().then(function (names) {
            return Promise.all(names.map(function (n) { return caches.delete(n); }));
        }).then(function () {
            if ('serviceWorker' in navigator) {
                return navigator.serviceWorker.getRegistrations().then(function (regs) {
                    return Promise.all(regs.map(function (r) { return r.unregister(); }));
                });
            }
        }).then(function () {
            location.reload(true);
        });
    } else {
        location.reload(true);
    }
};

/* ═══════════════════════════════════════════════════════════════
   AI POPUP — پاپ‌آپ هوش مصنوعی وقتی از تب گفتگو خارج می‌شیم
   ═══════════════════════════════════════════════════════════════ */
var _aiPopupEl = null;

function showAiPopup() {
    if (_aiPopupEl) return;
    if (!settings.aiPopup || settings.aiPopup === 'off') return;
    if (settings.aiPopup === 'active' && !chatInFlight && !isStreaming) return;
    /* ★ اگه توی chat هستیم، نیازی نیست */
    var activeView = document.querySelector('.view.active');
    if (activeView && activeView.id === 'view-chat') return;
    /* ★ پاپ‌آپ بساز */
    var el = document.createElement('div');
    el.id = 'aiPopupFloat';
    el.className = 'ai-popup-float';
    el.innerHTML =
        '<div class="ai-popup-header">' +
            '<div class="ai-popup-title">' +
                '<span class="ai-popup-dot"></span>' +
                '<span>سراج — در حال پاسخ</span>' +
            '</div>' +
            '<button class="ai-popup-close" id="aiPopupClose">✕</button>' +
        '</div>' +
        '<div class="ai-popup-body" id="aiPopupBody"></div>' +
        '<div class="ai-popup-footer">' +
            '<button class="ai-popup-goto" id="aiPopupGoto">برگرد به گفتگو ←</button>' +
        '</div>';
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    _aiPopupEl = el;

    el.querySelector('#aiPopupClose').onclick = function () {
        el.classList.remove('show');
        setTimeout(function () { el.remove(); _aiPopupEl = null; }, 350);
    };
    el.querySelector('#aiPopupGoto').onclick = function () {
        if (typeof switchView === 'function') switchView('chat');
        el.classList.remove('show');
        setTimeout(function () { el.remove(); _aiPopupEl = null; }, 350);
    };
}

function updateAiPopupContent(text) {
    if (!_aiPopupEl) return;
    var body = _aiPopupEl.querySelector('#aiPopupBody');
    if (body) body.innerHTML = formatMd(text || '...');
    body.scrollTop = body.scrollHeight;
}

function hideAiPopup() {
    if (!_aiPopupEl) return;
    _aiPopupEl.classList.remove('show');
    setTimeout(function () { if (_aiPopupEl) { _aiPopupEl.remove(); _aiPopupEl = null; } }, 350);
}

document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
        if (typeof currentView === 'undefined' || !currentView) currentView = 'chat';
        if (document.body && currentView === 'chat') document.body.classList.add('negah-view-active');
        var vc = document.getElementById('view-' + currentView);
        if (vc && !vc.classList.contains('active') && typeof switchView === 'function') {
            switchView(currentView);
        }
        if (typeof window.renderNegahBento === 'function') window.renderNegahBento(false);
    }, 60);
});

window.__showAiPopup = showAiPopup;
window.__updateAiPopupContent = updateAiPopupContent;
window.__hideAiPopup = hideAiPopup;

/* ═══════════════════════════════════════════════════════════════
   CONTEXT MENU (راست‌کلیک پیام کاربر) & DISLIKE FEEDBACK MODAL & RESEARCH API
   ═══════════════════════════════════════════════════════════════ */
(function () {
    let ctxMenuEl = null;
    function closeCtxMenu() {
        if (ctxMenuEl) { ctxMenuEl.remove(); ctxMenuEl = null; }
    }
    document.addEventListener('click', closeCtxMenu);
    document.addEventListener('scroll', closeCtxMenu, true);

    window.__showUserMsgContextMenu = function (e, wrap) {
        closeCtxMenu();
        if (!wrap) return;
        const rawText = wrap.dataset.rawText || (wrap.querySelector('.msg') ? wrap.querySelector('.msg').innerText : '');
        const nextEl = wrap.nextElementSibling;
        const hasBotReply = !!(nextEl && nextEl.classList.contains('bot'));
        const botText = hasBotReply && nextEl.querySelector('.msg') ? nextEl.querySelector('.msg').innerText : '';
        const isErrorState = !hasBotReply || (typeof isSirajErrorMsg === 'function' && isSirajErrorMsg(botText));

        const menu = document.createElement('div');
        menu.id = 'sirajMsgCtxMenu';
        menu.className = 'siraj-ctx-menu';

        const addItem = function (label, iconSvg, cls, fn) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'siraj-ctx-item' + (cls ? ' ' + cls : '');
            b.innerHTML = iconSvg + '<span>' + label + '</span>';
            b.onclick = function (ev) { ev.stopPropagation(); closeCtxMenu(); fn(); };
            menu.appendChild(b);
        };

        const icCopy = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
        const icEdit = '<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
        const icRetry = '<svg viewBox="0 0 24 24"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"/><path d="M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>';
        const icDeep = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>';
        const icDel = '<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';

        if (isErrorState) {
            addItem('ویرایش پیام', icEdit, '', function () {
                var q = document.getElementById('q');
                if (q) { q.value = rawText; q.focus(); handleInput(); }
            });
            addItem('ارسال مجدد', icRetry, '', function () {
                send({ text: rawText });
            });
            addItem('کپی متن', icCopy, '', function () {
                if (navigator.clipboard) navigator.clipboard.writeText(rawText).catch(function () {});
                toast('کپی شد', 'success');
            });
            addItem('حذف پیام', icDel, 'danger', function () {
                deleteMsg({ stopPropagation: function () {} }, { closest: function () { return wrap; } });
            });
        } else {
            addItem('ارسال مجدد (سریع)', icRetry, '', function () {
                send({ text: rawText, thinkingLevel: 'low' });
            });
            addItem('ارسال مجدد (تفکر متوسط)', icDeep, '', function () {
                send({ text: rawText, thinkingLevel: 'medium' });
            });
            addItem('ارسال مجدد (تفکر عمیق)', icDeep, '', function () {
                send({ text: rawText, thinkingLevel: 'high' });
            });
            addItem('کپی متن', icCopy, '', function () {
                if (navigator.clipboard) navigator.clipboard.writeText(rawText).catch(function () {});
                toast('کپی شد', 'success');
            });
            addItem('ویرایش پیام', icEdit, '', function () {
                var q = document.getElementById('q');
                if (q) { q.value = rawText; q.focus(); handleInput(); }
            });
        }

        document.body.appendChild(menu);
        ctxMenuEl = menu;
        const mw = menu.offsetWidth || 210;
        const mh = menu.offsetHeight || 180;
        const x = Math.min(window.innerWidth - mw - 12, Math.max(12, e.clientX));
        const y = Math.min(window.innerHeight - mh - 12, Math.max(12, e.clientY));
        menu.style.left = x + 'px';
        menu.style.top = y + 'px';
        requestAnimationFrame(function () { menu.classList.add('open'); });
    };

    window.__submitSirajFeedback = async function (payload) {
        try {
            var base = (typeof getWorkerRootURL === 'function')
                ? getWorkerRootURL()
                : 'https://siraj-proxy.hamedansarifar.workers.dev';
            await fetch(base + '/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    rating: payload.rating || 'like',
                    reason: payload.reason || '',
                    comment: payload.comment || '',
                    model: (settings && settings.selectedModel) || 'hakim',
                    prompt: (payload.prompt || '').slice(0, 600),
                    replyExcerpt: (payload.replyExcerpt || '').slice(0, 800)
                })
            });
        } catch (_) {}
    };

    window.__openDislikeFeedbackModal = function (opts) {
        opts = opts || {};
        var old = document.getElementById('sirajFeedbackOverlay');
        if (old) old.remove();
        var ov = document.createElement('div');
        ov.id = 'sirajFeedbackOverlay';
        ov.className = 'siraj-feedback-overlay';
        var selectedReason = '';
        ov.innerHTML =
            '<div class="siraj-feedback-card">' +
                '<div class="sfb-head">' +
                    '<h4>ثبت نظر و بازخورد</h4>' +
                    '<button type="button" class="study-drawer-close" id="sfbClose">✕</button>' +
                '</div>' +
                '<p class="sfb-desc">لطفاً نارضایتی خودتون رو برای ما بنویسید تا دفعه بعدی تجربه کاربری بهتری داشته باشید.</p>' +
                '<div class="sfb-chips">' +
                    ['پاسخ نادرست بود', 'اعراب یا قواعد غلط بود', 'خیلی طولانی یا مبهم بود', 'پاسخ ناقص ماند'].map(function (r) {
                        return '<button type="button" class="sfb-chip">' + r + '</button>';
                    }).join('') +
                '</div>' +
                '<textarea class="sfb-textarea" id="sfbComment" placeholder="توضیح کامل‌تان را اینجا بنویسید..."></textarea>' +
                '<div class="sfb-actions">' +
                    '<button type="button" class="btn-secondary" id="sfbCancel">انصراف</button>' +
                    '<button type="button" class="btn-primary" id="sfbSubmit">ارسال بازخورد</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(ov);
        requestAnimationFrame(function () { ov.classList.add('open'); });
        var closeModal = function () {
            ov.classList.remove('open');
            setTimeout(function () { ov.remove(); }, 280);
        };
        ov.querySelector('#sfbClose').onclick = closeModal;
        ov.querySelector('#sfbCancel').onclick = closeModal;
        ov.onclick = function (ev) { if (ev.target === ov) closeModal(); };
        ov.querySelectorAll('.sfb-chip').forEach(function (ch) {
            ch.onclick = function () {
                ov.querySelectorAll('.sfb-chip').forEach(function (x) { x.classList.remove('active'); });
                ch.classList.add('active');
                selectedReason = ch.textContent;
            };
        });
        ov.querySelector('#sfbSubmit').onclick = async function () {
            var comment = (ov.querySelector('#sfbComment').value || '').trim();
            if (!comment && !selectedReason) {
                toast('لطفاً علت یا توضیح کوتاهی بنویس', 'info');
                return;
            }
            await window.__submitSirajFeedback({
                rating: 'dislike',
                reason: selectedReason,
                comment: comment,
                prompt: opts.prompt || '',
                replyExcerpt: opts.replyExcerpt || ''
            });
            if (typeof opts.onSubmitted === 'function') opts.onSubmitted();
            closeModal();
            toast('بازخورد شما ثبت شد؛ سپاس از کمک‌تان!', 'success');
        };
    };
})();

window.openGoogleSidePopup = function (qOverride) {
    var q = (qOverride || '').trim();
    var target = q
        ? ('https://www.google.com/search?q=' + encodeURIComponent(q))
        : 'https://www.google.com/';
    var w = Math.min(540, Math.max(380, Math.round(window.screen.availWidth * 0.36)));
    var h = Math.max(540, Math.round(window.screen.availHeight * 0.84));
    var left = Math.max(16, (window.screenX || 0) + 24);
    var top = Math.max(24, (window.screenY || 0) + 60);
    var pop = window.open(target, 'SirajGooglePopup', 'popup=yes,width=' + w + ',height=' + h + ',left=' + left + ',top=' + top + ',resizable=yes,scrollbars=yes');
    if (!pop) window.open(target, '_blank', 'noopener,noreferrer');
};

window.__fetchGoogleSuggest = async function (q, hl) {
    if (!q || !q.trim()) return [];
    try {
        var base = (typeof getWorkerRootURL === 'function')
            ? getWorkerRootURL()
            : 'https://siraj-proxy.hamedansarifar.workers.dev';
        var r = await fetch(base + '/tools/suggest?q=' + encodeURIComponent(q.trim()) + '&hl=' + encodeURIComponent(hl || 'fa'));
        var d = await r.json();
        return Array.isArray(d.suggestions) ? d.suggestions : [];
    } catch (_) { return []; }
};

window.__fetchSirajWebSearch = async function (query, lang) {
    var base = (typeof getWorkerRootURL === 'function')
        ? getWorkerRootURL()
        : 'https://siraj-proxy.hamedansarifar.workers.dev';
    var res = await fetch(base + '/tools/search?q=' + encodeURIComponent(query) + '&lang=' + encodeURIComponent(lang || 'auto'), {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
    });
    var data = await res.json();
    if (!res.ok || data.error) throw new Error((data.error && data.error.message) || ('HTTP ' + res.status));
    return data;
};
