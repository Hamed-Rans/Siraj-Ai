/* ═══════════════════════════════════════════════════════════════
   SIRAJ FIRST-TIME ONBOARDING (SIRAJ v2.6) — MODULAR ENGINE
   • Shows ONLY on the user's first visit (completed !== true)
   • 4-step learner path + 3-step collaborative teacher path
   • Tier 1 Quick Adaptive Test (launched directly from Step 4)
   • Syncs live to: siraj_user_profile_v3, siraj-profile,
     siraj-user-level, settings.dialect, siraj-planner & nama-home.js
   • Public hook for future wiring into «شناسه من»:
       window.SirajOnboarding.open()
       window.SirajOnboarding.open({ step: 1 })
       window.SirajOnboarding.reset()
       window.SirajOnboarding.isCompleted()
       window.SirajOnboarding.getProfile()
   ═══════════════════════════════════════════════════════════════ */
(function initSirajOnboarding() {
    'use strict';

    const STORE_KEY = 'siraj_user_profile_v3';
    const PROFILE_KEY = 'siraj-profile';
    const LEVEL_KEY = 'siraj-user-level';

    const $ = (id) => document.getElementById(id);
    const toFa = (v) => String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

    const IC = {
        lantern: '<svg class="sob-ic" style="width:19px;height:19px;" viewBox="0 0 24 24"><path d="M12 2v2"/><path d="M7.5 7.5L12 4.5l4.5 3v7.5L12 19.5 7.5 15V7.5z"/><circle cx="12" cy="11.5" r="1.6" fill="currentColor" stroke="none"/><path d="M9.5 21h5"/></svg>',
        close:   '<svg class="sob-ic" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        arrowL:  '<svg class="sob-ic" viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="11 6 5 12 11 18"/></svg>',
        arrowR:  '<svg class="sob-ic" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg>',
        check:   '<svg viewBox="0 0 16 16"><path d="M3.5 8.5L6.5 11.5L12.5 4.8"/></svg>',
        grad:    '<svg class="sob-ic" viewBox="0 0 24 24"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>',
        teacher: '<svg class="sob-ic" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="M7 9h6M7 12h4"/></svg>',
        pencil:  '<svg class="sob-ic" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
        scroll:  '<svg class="sob-ic" viewBox="0 0 24 24"><path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/></svg>',
        brief:   '<svg class="sob-ic" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
        compass: '<svg class="sob-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/></svg>',
        headph:  '<svg class="sob-ic" viewBox="0 0 24 24"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
        spark:   '<svg class="sob-ic" viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/></svg>',
        ear:     '<svg class="sob-ic" viewBox="0 0 24 24"><path d="M6 10a6 6 0 1 1 12 0c0 4-3 5-3 9a2 2 0 0 1-4 0"/></svg>',
        book:    '<svg class="sob-ic" viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2V5z"/><line x1="8" y1="8" x2="14" y2="8"/></svg>',
        layers:  '<svg class="sob-ic" viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>',
        globe:   '<svg class="sob-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a13 13 0 0 0 0 18M12 3a13 13 0 0 1 0 18"/></svg>',
        chat:    '<svg class="sob-ic" viewBox="0 0 24 24"><path d="M21 12a8.5 8.5 0 0 1-8.5 8.5H5l2-3.5A8.5 8.5 0 1 1 21 12z"/></svg>',
        feather: '<svg class="sob-ic" viewBox="0 0 24 24"><path d="M20.2 4.2a5.5 5.5 0 0 0-7.8 0L4 12.6V20h7.4l8.8-8.8a5.5 5.5 0 0 0 0-7z"/><line x1="16" y1="8" x2="4" y2="20"/></svg>',
        alert:   '<svg class="sob-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12.5"/><circle cx="12" cy="16" r=".8" fill="currentColor" stroke="none"/></svg>',
        checkC:  '<svg class="sob-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="8.5 12.5 11 15 15.8 9.5"/></svg>',
        play:    '<svg class="sob-ic" viewBox="0 0 24 24"><polygon points="7 5 19 12 7 19 7 5" fill="currentColor" stroke="none"/></svg>'
    };

    const BASE_LANGS = [
        { id: 'fa', label: 'فارسی',   note: 'توضیحات صرف‌ونحو و تله‌های واژگانی (دوست‌های دروغین فارسی-عربی) بر پایه‌ی فارسی تنظیم می‌شوند.' },
        { id: 'en', label: 'English', note: 'Grammar explanations, idioms, and contrastive examples will be tailored for English speakers.' },
        { id: 'tr', label: 'Türkçe',  note: 'Dilbilgisi açıklamaları ve Arapça-Türkçe ortak kelime farkları Türkçe temelli sunulur.' }
    ];

    const ROLES = [
        { id: 'lit_student', title: 'دانشجوی زبان و ادبیات عربی', sub: 'درسی، ترجمه، تحلیل متن',          ic: 'grad',    bias: { listen: 38, read: 54, grammar: 56, vocab: 48, write: 42 } },
        { id: 'teacher',     title: 'مدرس و استاد عربی',          sub: 'تدریس، طراحی تمرین و ابزار کلاس', ic: 'teacher', bias: { listen: 82, read: 88, grammar: 90, vocab: 86, write: 84 } },
        { id: 'exam',        title: 'دانش‌آموز / کنکوری',          sub: 'تست، قواعد و درک مطلب',           ic: 'pencil',  bias: { listen: 28, read: 52, grammar: 58, vocab: 46, write: 34 } },
        { id: 'researcher',  title: 'پژوهشگر و متون کلاسیک',       sub: 'فهم عمیق متون کهن و بی‌اعراب',     ic: 'scroll',  bias: { listen: 32, read: 62, grammar: 60, vocab: 56, write: 40 } },
        { id: 'business',    title: 'کار، تجارت و مهاجرت',         sub: 'مذاکره، مکاتبه و زندگی روزمره',    ic: 'brief',   bias: { listen: 52, read: 42, grammar: 36, vocab: 48, write: 44 } },
        { id: 'travel',      title: 'سفر و زیارت',                sub: 'مکالمه‌ی سریع، مسیر و خرید',       ic: 'compass', bias: { listen: 48, read: 32, grammar: 28, vocab: 42, write: 30 } },
        { id: 'media',       title: 'فیلم، پادکست و فرهنگ عرب',   sub: 'لذت بردن بدون زیرنویس',            ic: 'headph',  bias: { listen: 56, read: 42, grammar: 34, vocab: 48, write: 32 } },
        { id: 'free',        title: 'علاقه‌مند آزاد',              sub: 'یادگیری برای دل خودم',            ic: 'spark',   bias: { listen: 36, read: 42, grammar: 38, vocab: 42, write: 34 } }
    ];

    const TEACHER_SPACES = [
        { id: 'مدرسه و کنکور',   sub: 'قواعد، تست و آماده‌سازی امتحان', ic: 'pencil' },
        { id: 'دانشگاه و ادبیات', sub: 'تحلیل متن، بلاغت و پژوهش',      ic: 'grad' },
        { id: 'مؤسسه و مکالمه',   sub: 'شنیدار، گفتار و لهجه‌های زنده',  ic: 'chat' },
        { id: 'حوزه و متون کهن',  sub: 'صرف‌ونحو دقیق و متون بی‌اعراب',   ic: 'scroll' }
    ];

    const TEACHER_PRIORITIES = [
        { id: 'ساخت تمرین و آزمون',         sub: 'تولید سؤال‌های سطح‌بندی‌شده',     ic: 'pencil' },
        { id: 'صوت اصیل برای کلاس (پژواک)', sub: 'فایل‌های شنیداری با لهجه‌های زنده', ic: 'ear' },
        { id: 'تحلیل سریع صرف‌ونحو',         sub: 'اعراب‌گذاری و نقش‌یابی فوری',      ic: 'layers' },
        { id: 'متن‌های سطح‌بندی‌شده',        sub: 'متون آماده از آشنا تا چیره',      ic: 'book' }
    ];

    const DIALECT_CARDS = [
        { id: 'فصیح معاصر',   ar: 'طابَ يومُك',     ic: 'globe' },
        { id: 'عراقی',         ar: 'شلونك عيني',     ic: 'chat' },
        { id: 'شامی',          ar: 'كيفك شو أخبارك', ic: 'compass' },
        { id: 'خلیجی',         ar: 'شخبارك يالطيب',  ic: 'spark' },
        { id: 'کلاسیک و ادبی', ar: 'سلامٌ عليكم',    ic: 'scroll' },
        { id: 'تلفیقی',        ar: 'فصیح + لهجه',    ic: 'layers' }
    ];

    const FOCUS_TILES = [
        { id: 'شنیدن و فهم کلام تند', sub: 'پژواک · پادکست و اخبار',  ic: 'ear' },
        { id: 'مکالمه‌ی بی‌استرس',     sub: 'هم‌سخن · گفتگوی زنده',    ic: 'chat' },
        { id: 'خواندن متن بی‌اعراب',   sub: 'درک سریع بدون حرکت',       ic: 'book' },
        { id: 'صرف و نحو کاربردی',     sub: 'ریشه، باب و نقش جمله',    ic: 'layers' },
        { id: 'گسترش دایره‌ی واژگان',  sub: 'مرور هوشمند در بافت',      ic: 'spark' },
        { id: 'ترجمه و نگارش حرفه‌ای', sub: 'ساختار دقیق و روان',       ic: 'pencil' },
        { id: 'شعر و ظرایف ادبی',      sub: 'بلاغت، کنایه و متون کهن', ic: 'feather' }
    ];

    const HORIZON_CARDS = [
        { id: '۳ ماهه',        tag: 'فشرده',  svg: '<svg class="sob-hz-dial" viewBox="0 0 28 28"><circle cx="14" cy="14" r="10" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".22"/><path class="arc-prog" d="M14 4 A10 10 0 0 1 24 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' },
        { id: '۶ ماهه',        tag: 'متعادل', svg: '<svg class="sob-hz-dial" viewBox="0 0 28 28"><circle cx="14" cy="14" r="10" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".22"/><path class="arc-prog" d="M14 4 A10 10 0 1 1 14 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' },
        { id: '۱ ساله',        tag: 'عمیق',   svg: '<svg class="sob-hz-dial" viewBox="0 0 28 28"><circle cx="14" cy="14" r="10" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".22"/><circle class="arc-prog" cx="14" cy="14" r="10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' },
        { id: 'آرام و پیوسته', tag: 'بی‌فشار', svg: '<svg class="sob-hz-dial" viewBox="0 0 28 28"><path d="M5 14c0-3 2.5-5 5-5 3 0 5 10 8 10 2.5 0 5-2 5-5s-2.5-5-5-5c-3 0-5 10-8 10-2.5 0-5-2-5-5z" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".25"/><path class="arc-prog" d="M5 14c0-3 2.5-5 5-5 3 0 5 10 8 10 2.5 0 5-2 5-5s-2.5-5-5-5c-3 0-5 10-8 10-2.5 0-5-2-5-5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' }
    ];

    const BUDGET_OPTIONS = [
        { min: 10, lbl: 'سبک',      svg: '<svg class="sob-bs-ic" viewBox="0 0 24 24"><path d="M20.2 4.2a5.5 5.5 0 0 0-7.8 0L4 12.6V20h7.4l8.8-8.8a5.5 5.5 0 0 0 0-7z"/><line x1="16" y1="8" x2="4" y2="20"/></svg>' },
        { min: 20, lbl: 'استاندارد', svg: '<svg class="sob-bs-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M2.5 12h2.2M19.3 12h2.2M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>' },
        { min: 30, lbl: 'جدی',      svg: '<svg class="sob-bs-ic" viewBox="0 0 24 24"><path d="M12 2.8c.5 3.6-3.5 5.6-3.5 9.4a4.5 4.5 0 0 0 9 0c0-2.5-1.4-4.7-2.8-6.4-.2 1.6-1.2 2.4-2.1 2.4.4-1.8.4-3.6-.6-5.4z"/></svg>' },
        { min: 45, lbl: 'جهشی',     svg: '<svg class="sob-bs-ic" viewBox="0 0 24 24"><polygon points="13 2 4 14 11.5 14 10.5 22 20 10 12.5 10 13 2"/></svg>' }
    ];

    const LEVEL_ORDER = ['آشنا', 'مستقل', 'روان', 'مسلّط', 'چیره'];
    const SUBLEVELS = ['آغاز', 'میانه', 'بالا'];

    const LEVEL_META = {
        'آشنا|آغاز':  { badge: 'آشنا ۱', actfl: 'Novice Low',        now: 'با حروف، آواها و چند واژه‌ی پایه‌ی عربی آشنایی و آماده‌ی ساختن نخستین عبارات هستی.', next: 'تسلط بر جملات کوتاه روزمره و تشخیص ضمایر پایه برای ورود به آشنا · میانه.' },
        'آشنا|میانه': { badge: 'آشنا ۲', actfl: 'Novice Mid',        now: 'عبارات آشنای روزمره و پرسش‌های کوتاه با اعراب کامل را می‌فهمی و به کار می‌بری.', next: 'پیوند دادن جملات ساده و فهم زمان ماضی و مضارع برای ورود به آشنا · بالا.' },
        'آشنا|بالا':  { badge: 'آشنا ۳', actfl: 'Novice High',       now: 'در موقعیت‌های آشنای روزمره منظورت را می‌رسانی و متون کوتاه معرب را می‌خوانی.', next: 'رهایی از جملات حفظی و ساختن جملات مستقل برای ورود به سطح مستقل.' },
        'مستقل|آغاز': { badge: 'مستقل ۱', actfl: 'Intermediate Low',  now: 'دیگه وابسته به عبارات حفظی نیستی؛ خودت جملات ساده می‌سازی و پرسش‌وپاسخ می‌کنی.', next: 'دقت در تطابق مذکر/مؤنث و درک گفتگوی پیوسته‌تر برای ورود به مستقل · میانه.' },
        'مستقل|میانه':{ badge: 'مستقل ۲', actfl: 'Intermediate Mid',  now: 'در موقعیت‌های روزمره و متون نیمه‌معرب به‌راحتی ارتباط می‌گیری و ایده‌ی اصلی را می‌فهمی.', next: 'ورود به متون بی‌اعراب و تشخیص دقیق باب‌های مزید برای رسیدن به مستقل · بالا.' },
        'مستقل|بالا': { badge: 'مستقل ۳', actfl: 'Intermediate High', now: 'با اعتمادبه‌نفس گفتگوی پیوسته داری و ساختار جملات مرکب را درست تشخیص می‌دهی.', next: 'فهم سرعت طبیعی شنیدار و تحلیل روان متون بی‌اعراب برای ورود به سطح روان.' },
        'روان|آغاز':  { badge: 'روان ۱', actfl: 'Advanced Low',      now: 'متون خبری و روزمره‌ی بی‌اعراب را روان می‌خوانی و در زمان‌های مختلف روایت می‌کنی.', next: 'شکار ظرایف صرفی و پیوندهای سریع گفتاری در شنیدار برای ورود به روان · میانه.' },
        'روان|میانه': { badge: 'روان ۲', actfl: 'Advanced Mid',      now: 'با سرعت طبیعی می‌شنوی، استدلال روشن می‌نویسی و ساختارهای نحوی پیچیده را تحلیل می‌کنی.', next: 'دقت بالا در کنایه‌ها، اصطلاحات تخصصی و سبک‌های رسمی برای ورود به روان · بالا.' },
        'روان|بالا':  { badge: 'روان ۳', actfl: 'Advanced High',     now: 'در بحث‌های جدی و متون تحلیلی بی‌اعراب تسلط پیوسته و بسیار نزدیکی به سطح حرفه‌ای داری.', next: 'برای قفل‌گشایی سطح «مسلّط» و «چیره»، آزمون جامع ۵ ایستگاهی را کامل کن.' },
        'مسلّط|':     { badge: 'مسلّط', actfl: 'Superior',          now: 'از عهده‌ی بحث‌های انتزاعی، متون تخصصی بی‌اعراب و ساختارهای دقیق صرف‌ونحوی برمی‌ای.', next: 'ورود به ظرایف بلاغی، کنایه‌های فرهنگی و متون کلاسیک برای رسیدن به قله‌ی چیره.' },
        'چیره|':      { badge: 'چیره', actfl: 'Distinguished',     now: 'تسلط عمیق بر بلاغت، متون کلاسیک و معاصر و درک ظرایف فرهنگی در تراز اهل زبان داری.', next: 'پویایی مستمر، نقد ادبی و همراهی هوشمند سراج در پروژه‌های تخصصی.' }
    };

    const LEVEL_SHORT_DESC = {
        'آشنا':  'آشنایی با آواها، واژگان پایه و عبارات کوتاه روزمره',
        'مستقل': 'ساختن جملات مستقل و برقراری ارتباط در موقعیت‌های روزمره',
        'روان':  'فهم شنیداری روان و خوانش مطمئن متون بی‌اعراب خبری و روزمره',
        'مسلّط': 'تسلط بر بحث‌های جدی، صرف‌ونحو دقیق و متون تخصصی بی‌اعراب',
        'چیره':  'درک عمیق بلاغت، کنایه‌ها و ظرایف فرهنگی در تراز اهل زبان'
    };

    const QUICK_BANK = {
        1: [
            { cat: 'واژگان در بافت', skill: 'vocab', ar: 'أَيْنَ أَقْرَبُ مَحَطَّةِ قِطَارٍ مِنْ هُنَا؟', q: 'معنای دقیق این جمله‌ی روزمره کدام است؟', opts: ['نزدیک‌ترین ایستگاه قطار از اینجا کجاست؟', 'قطار بعدی چه ساعتی می‌رسد؟', 'بلیط قطار چقدر است؟'], ans: 0 },
            { cat: 'شنیدار کوتاه · پژواک', skill: 'listen', audioText: 'صباح الخير، أريد فنجان قهوة من فضلك', q: 'گوینده در این پیام کوتاه چه می‌خواهد؟', opts: ['یک فنجان قهوه سفارش می‌دهد', 'آدرس کتابخانه را می‌پرسد', 'درباره‌ی آب‌وهوا صحبت می‌کند'], ans: 0 },
            { cat: 'صرف و نحو کارکردی', skill: 'grammar', ar: 'هَذِهِ الكُتُبُ ..... جِدّاً.', q: 'کدام صفت از نظر تطابق نحوی با «الكُتُبُ» درست است؟', opts: ['مُفِيدَةٌ', 'مُفِيدُونَ', 'مُفِيدٌ'], ans: 0 }
        ],
        2: [
            { cat: 'صرف و نحو کارکردی', skill: 'grammar', ar: 'عَلَّمَ الأُسْتَاذُ الطُّلَّابَ دَرْساً جَدِيداً.', q: 'تفاوت «عَلَّمَ» با «تَعَلَّمَ» در این جمله چیست؟', opts: ['استاد آموزش داد (متعدی)؛ در حالی که «تَعَلَّمَ» یعنی یاد گرفت', 'هر دو دقیقاً یک معنا دارند', '«عَلَّمَ» برای زمان آینده به کار می‌رود'], ans: 0 },
            { cat: 'خواندن نیمه‌معرب', skill: 'read', ar: 'سافر صديقي إلى بغداد ليعمل في مشروع هندسي جديد.', q: 'هدف سفر دوست گوینده به بغداد چیست؟', opts: ['کار در یک پروژه‌ی مهندسی جدید', 'تحصیل در رشته‌ی ادبیات', 'دیدار کوتاه خانوادگی'], ans: 0 },
            { cat: 'شنیدار کوتاه · پژواک', skill: 'listen', audioText: 'للاسف تأخرت عن الاجتماع بسبب الزحام الشديد في الطريق', q: 'علت دیر رسیدن گوینده به جلسه چه بوده است؟', opts: ['ترافیک سنگین در مسیر', 'فراموش کردن ساعت جلسه', 'لغو شدن پرواز'], ans: 0 }
        ],
        3: [
            { cat: 'صرف و نحو کارکردی', skill: 'grammar', ar: 'استقبل المديرَ الموظفون عند بوابة الشركة.', q: 'در این جمله‌ی بی‌اعراب، چه کسی عملِ «استقبال» را انجام داده است؟', opts: ['کارمندان (الموظفون) از مدیر استقبال کردند', 'مدیر از کارمندان استقبال کرد', 'هر دو هم‌زمان وارد شدند'], ans: 0 },
            { cat: 'خواندن بی‌اعراب', skill: 'read', ar: 'أكرم الضيفَ صاحبُ البيت بحفاوة بالغة.', q: 'چه کسی میزبان بوده و پذیرایی کرده است؟', opts: ['صاحب خانه (صاحبُ البيت)', 'مهمان (الضيفَ)', 'در جمله مشخص نیست'], ans: 0 },
            { cat: 'واژگان در بافت', skill: 'vocab', ar: 'شهدت المدينة تحولاً جذرياً في البنية التحتية.', q: 'معنای دقیق «تحولاً جذرياً» در این خبر چیست؟', opts: ['دگرگونی بنیادین و ریشه‌ای', 'تغییر جزئی و موقت', 'توقف کامل پروژه‌ها'], ans: 0 }
        ],
        4: [
            { cat: 'صرف و نحو کارکردی', skill: 'grammar', ar: 'لم يرَ القاضي دليلاً يدين المتهم.', q: 'چرا فعل «يرَ» بدون «ی» در پایان آمده است؟', opts: ['به‌دلیل جزم فعل معتل ناقص پس از «لم»', 'به‌دلیل جمع بودن فاعل', 'به‌دلیل مجهول بودن فعل'], ans: 0 },
            { cat: 'شنیدار کوتاه · پژواک', skill: 'listen', audioText: 'على الرغم من التحديات الاقتصادية، حققت المبادرة نجاحا لافتا هذا العام', q: 'پیام اصلی این گزارش خبری چیست؟', opts: ['با وجود چالش‌های اقتصادی، طرح امسال موفقیت چشمگیری داشت', 'طرح به دلیل مشکلات اقتصادی متوقف شد', 'نتایج طرح به سال آینده موکول شد'], ans: 0 }
        ]
    };

    const DEFAULTS = {
        onboardingOpen: false,
        obStep: 1,
        stepDir: 'fwd',
        manualPickerOpen: false,
        name: '',
        baseLanguage: 'fa',
        role: 'lit_student',
        dialect: 'فصیح معاصر',
        focusAreas: ['شنیدن و فهم کلام تند', 'صرف و نحو کاربردی'],
        teacherSpace: 'دانشگاه و ادبیات',
        teacherPriorities: ['ساخت تمرین و آزمون', 'صوت اصیل برای کلاس (پژواک)'],
        teacherLearnNewDialect: false,
        teacherLearningDialect: 'عراقی',
        targetLevel: 'روان',
        timeframe: '۶ ماهه',
        dailyMinutes: 20,
        level: 'آشنا',
        sublevel: 'آغاز',
        assessmentMethod: 'starter',
        radar: { listen: 38, read: 54, grammar: 56, vocab: 48, write: 42 },
        completedStations: {}
    };

    let state = { ...DEFAULTS };
    let mounted = false;

    function isTeacher() { return state.role === 'teacher'; }
    function totalSteps() { return isTeacher() ? 3 : 4; }

    function readStoredPayload() {
        try {
            const raw = localStorage.getItem(STORE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function loadState() {
        const p = readStoredPayload();
        if (p && p.user) {
            state.name = p.user.name || '';
            state.baseLanguage = p.user.baseLanguage || 'fa';
            state.role = p.user.role || 'lit_student';
            state.dialect = p.user.dialect || 'فصیح معاصر';
            if (Array.isArray(p.user.focusAreas) && p.user.focusAreas.length) state.focusAreas = p.user.focusAreas;
            if (p.teacher) {
                state.teacherSpace = p.teacher.space || DEFAULTS.teacherSpace;
                state.teacherPriorities = p.teacher.priorities || DEFAULTS.teacherPriorities;
                state.teacherLearnNewDialect = Boolean(p.teacher.learnNewDialect);
                state.teacherLearningDialect = p.teacher.learningDialect || 'عراقی';
            }
            state.targetLevel = (p.horizon && p.horizon.targetLevel) || 'روان';
            state.timeframe = (p.horizon && p.horizon.timeframe) || '۶ ماهه';
            state.dailyMinutes = (p.horizon && p.horizon.dailyMinutes) || 20;
            state.level = (p.assessment && p.assessment.level) || 'آشنا';
            state.sublevel = (p.assessment && p.assessment.sublevel !== undefined) ? p.assessment.sublevel : 'آغاز';
            state.assessmentMethod = (p.assessment && p.assessment.method) || 'starter';
            state.radar = { ...DEFAULTS.radar, ...(p.radar || {}) };
            state.completedStations = (p.assessment && p.assessment.completedStations) || {};
            // ONLY show automatically on first visit (not completed yet)
            state.onboardingOpen = !p.completed;
        } else {
            // Brand new user (no stored profile yet)
            state.onboardingOpen = true;
            // Prefill name from legacy siraj-profile if already present
            try {
                const legacy = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}');
                if (legacy && legacy.name) state.name = String(legacy.name);
            } catch (_) {}
        }
    }

    function getMeta(lvl = state.level, sub = state.sublevel) {
        const key = (lvl === 'مسلّط' || lvl === 'چیره') ? `${lvl}|` : `${lvl}|${sub || 'آغاز'}`;
        return LEVEL_META[key] || LEVEL_META['آشنا|آغاز'];
    }

    function fullLevelLabel(lvl = state.level, sub = state.sublevel) {
        return (lvl === 'مسلّط' || lvl === 'چیره') ? lvl : `${lvl} · ${sub || 'آغاز'}`;
    }

    function inferSkillId(title) {
        const t = String(title || '');
        if (/شنید|پژواک|صوت|پادکست/.test(t)) return 'listening';
        if (/مکالمه|هم‌سخن|گفتگو|لهجه/.test(t)) return 'speaking';
        if (/واژه|اصطلاح/.test(t)) return 'vocabulary';
        if (/صرف|نحو|تست|نگارش|مکاتبه|اعراب|تمرین/.test(t)) return 'writing';
        return 'reading';
    }

    function computeTailoredQueue() {
        if (isTeacher()) {
            return state.teacherPriorities.slice(0, 3).map((p, idx) => ({
                title: p,
                sub: `آماده‌سازی کلاس ${state.teacherSpace} · گویش ${state.dialect}`,
                mins: [10, 8, 6][idx] || 5,
                skillId: inferSkillId(p)
            }));
        }

        const total = state.dailyMinutes;
        const m1 = Math.ceil(total * 0.42);
        const m2 = Math.floor(total * 0.34);
        const m3 = Math.max(2, total - m1 - m2);

        const roleMissions = {
            lit_student: { t: `تحلیل متن بی‌اعراب و صرف‌ونحو (${state.dialect})`, s: 'تمرین تخصصی دانشجوی ادبیات عربی' },
            exam:        { t: 'تست‌زنی هدفمند قواعد و درک مطلب', s: 'شبیه‌سازی ساختارهای پرتکرار کنکوری' },
            researcher:  { t: 'خوانش و تحلیل ساختار متون کهن', s: 'تشخیص نقش‌ها و معنای باب‌های مزید' },
            business:    { t: `مذاکره و مکاتبه‌ی حرفه‌ای (${state.dialect})`, s: 'اصطلاحات کاربردی بازار و محیط کار' },
            travel:      { t: `مکالمه‌ی فوری سفر و مسیر (${state.dialect})`, s: 'عبارات کلیدی هتل، خرید و حمل‌ونقل' },
            media:       { t: `شنیدار بدون زیرنویس در پژواک (${state.dialect})`, s: 'شکار کلام تند در پادکست و فیلم' },
            free:        { t: `شنیدار و خوانش دلخواه (${state.dialect})`, s: 'گام آرام و پیوسته برای لذت یادگیری' }
        };

        const first = roleMissions[state.role] || roleMissions.free;
        const focus1 = state.focusAreas[0] || 'شنیدن و فهم کلام تند';
        const focus2 = state.focusAreas[1] || 'گسترش دایره‌ی واژگان';

        return [
            { title: first.t, sub: first.s, mins: m1, skillId: inferSkillId(first.t) },
            { title: `تمرین هدفمند: ${focus1}`, sub: `متناسب با سطح ${getMeta().badge}`, mins: m2, skillId: inferSkillId(focus1) },
            { title: `مرور سریع: ${focus2}`, sub: 'تثبیت در حافظه‌ی بلندمدت', mins: m3, skillId: inferSkillId(focus2) }
        ];
    }

    function buildPayload(completed = !state.onboardingOpen) {
        const meta = getMeta();
        const roleObj = ROLES.find((r) => r.id === state.role) || ROLES[0];
        const baseObj = BASE_LANGS.find((b) => b.id === state.baseLanguage) || BASE_LANGS[0];
        return {
            schema: 'siraj_v2.6_actfl_v3',
            completed,
            completedAt: completed ? new Date().toISOString() : null,
            mode: isTeacher() ? 'collaborative_teacher' : 'learner',
            user: {
                name: (state.name || '').trim() || (isTeacher() ? 'استاد گرامی' : 'کاربر سراج'),
                uiLanguage: 'fa',
                baseLanguage: state.baseLanguage,
                baseLanguageLabel: baseObj.label,
                role: state.role,
                roleLabel: roleObj.title,
                dialect: state.dialect,
                focusAreas: state.focusAreas
            },
            teacher: isTeacher() ? {
                space: state.teacherSpace,
                priorities: state.teacherPriorities,
                learnNewDialect: state.teacherLearnNewDialect,
                learningDialect: state.teacherLearnNewDialect ? state.teacherLearningDialect : null
            } : null,
            horizon: isTeacher() ? null : {
                targetLevel: state.targetLevel,
                timeframe: state.timeframe,
                dailyMinutes: state.dailyMinutes
            },
            assessment: isTeacher() ? {
                mode: 'collaborative_expert',
                badge: 'دستیار مدرس',
                method: 'teacher_mode'
            } : {
                level: state.level,
                sublevel: (state.level === 'مسلّط' || state.level === 'چیره') ? '' : state.sublevel,
                fullLabel: fullLevelLabel(),
                compactBadge: meta.badge,
                actflEquivalent: meta.actfl,
                method: state.assessmentMethod,
                completedStations: state.completedStations
            },
            radar: { ...state.radar },
            dailyQueue: computeTailoredQueue()
        };
    }

    function mapDialectToAppKey(dialectFa) {
        if (dialectFa === 'عراقی') return 'iraqi';
        if (dialectFa === 'شامی') return 'levantine';
        return 'fusha';
    }

    function mapLevelToAppKey(lvl) {
        if (lvl === 'آشنا') return 'beginner';
        if (lvl === 'مستقل') return 'intermediate';
        return 'advanced';
    }

    function dateKeyToday() {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function syncPayloadToApp(payload, seedPlannerIfEmpty) {
        // 1. Legacy siraj-profile (kept ready for «شناسه من»)
        try {
            const prev = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}');
            const nextProfile = {
                ...prev,
                name: payload.user.name,
                role: payload.user.role,
                roleLabel: payload.user.roleLabel,
                dialect: payload.user.dialect,
                baseLanguage: payload.user.baseLanguage,
                levelBadge: payload.assessment ? payload.assessment.badge || payload.assessment.compactBadge : 'آشنا ۱'
            };
            localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
        } catch (_) {}

        // 2. siraj-user-level
        try {
            const appLvl = payload.mode === 'collaborative_teacher'
                ? 'advanced'
                : mapLevelToAppKey(payload.assessment && payload.assessment.level);
            localStorage.setItem(LEVEL_KEY, appLvl);
        } catch (_) {}

        // 3. Settings dialect
        try {
            const appDialect = mapDialectToAppKey(payload.user.dialect);
            if (typeof settings !== 'undefined' && settings) {
                settings.dialect = appDialect;
                if (typeof saveSettings === 'function') saveSettings();
                if (typeof applySettingsToUI === 'function') applySettingsToUI(settings);
            }
        } catch (_) {}

        // 4. Seed today's planner queue ONLY if empty (never overwrite user's real tasks)
        if (seedPlannerIfEmpty && Array.isArray(payload.dailyQueue) && payload.dailyQueue.length) {
            try {
                if (typeof loadPlannerNew === 'function' && typeof savePlanner === 'function' && typeof getDayData === 'function') {
                    const pl = loadPlannerNew();
                    const dd = getDayData(pl, dateKeyToday());
                    if (!Array.isArray(dd.tasks) || dd.tasks.length === 0) {
                        dd.tasks = payload.dailyQueue.map((q, idx) => ({
                            id: 'ob_' + Date.now() + '_' + idx,
                            title: q.title,
                            skillId: q.skillId || inferSkillId(q.title),
                            mins: q.mins || 10,
                            time: '',
                            priority: idx === 0 ? 'high' : 'normal',
                            done: false,
                            fromOnboarding: true
                        }));
                        savePlanner(pl);
                    }
                }
            } catch (_) {}
        }

        // 5. Refresh «نما» bento home immediately
        try {
            if (typeof window.renderNegahBento === 'function') {
                window.renderNegahBento(true);
            }
        } catch (_) {}

        // 6. Emit event so «شناسه من» or any other module can subscribe
        try {
            window.dispatchEvent(new CustomEvent('siraj:onboarding-updated', { detail: payload }));
        } catch (_) {}
    }

    function saveState(completed = !state.onboardingOpen, seedPlanner = false) {
        const payload = buildPayload(completed);
        try { localStorage.setItem(STORE_KEY, JSON.stringify(payload)); } catch (_) {}
        if (completed) {
            syncPayloadToApp(payload, seedPlanner);
        }
        return payload;
    }

    let toastTimer = null;
    function showToast(msg) {
        const el = $('sobToast');
        if (!el) return;
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
    }

    let audioAnim = null;
    function playArabicSample(text, barContainerId, rate = 1) {
        const box = $(barContainerId);
        const bars = box ? Array.from(box.querySelectorAll('.sob-ma-bar')) : [];
        clearInterval(audioAnim);
        bars.forEach((b) => b.classList.remove('lit'));

        let idx = 0;
        audioAnim = setInterval(() => {
            if (idx < bars.length) { bars[idx].classList.add('lit'); idx++; }
            else clearInterval(audioAnim);
        }, Math.round(125 / rate));

        try {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(text);
                u.lang = 'ar-SA';
                u.rate = rate;
                const voices = window.speechSynthesis.getVoices();
                const arV = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar'));
                if (arV) u.voice = arV;
                u.onend = () => { clearInterval(audioAnim); bars.forEach((b) => b.classList.add('lit')); };
                window.speechSynthesis.speak(u);
            }
        } catch (_) {}
    }

    function evaluateRealism() {
        const tIdx = LEVEL_ORDER.indexOf(state.targetLevel);
        const tfMonths = state.timeframe === '۳ ماهه' ? 3 : state.timeframe === '۶ ماهه' ? 6 : state.timeframe === '۱ ساله' ? 12 : 10;
        const totalHours = (tfMonths * 30 * state.dailyMinutes) / 60;
        const neededHours = [20, 55, 110, 185, 260][tIdx];

        if (totalHours < neededHours * 0.65) {
            const recTime = tIdx >= 3 ? '۱ ساله' : '۶ ماهه';
            const recMin = tIdx >= 3 ? 45 : 30;
            return {
                ok: false,
                text: `برای سطح «${state.targetLevel}» در ${state.timeframe}، روزی ${toFa(state.dailyMinutes)} دقیقه کمی فشرده است؛ پیشنهاد سراج: ${recTime} با روزی ${toFa(recMin)} دقیقه.`,
                recTime,
                recMin
            };
        }
        return {
            ok: true,
            text: `عالی و واقع‌بینانه است! با روزی ${toFa(state.dailyMinutes)} دقیقه در بازه‌ی ${state.timeframe}، دقیقاً طبق نقشه‌ی سراج به «${state.targetLevel}» می‌رسی.`
        };
    }

    function buildRadarSvg(r = state.radar) {
        const cx = 92, cy = 88, R = 56;
        const axes = [
            { key: 'listen',  lbl: 'شنیدن',          ang: -90 },
            { key: 'read',    lbl: 'خواندن',         ang: -18 },
            { key: 'grammar', lbl: 'صرف و نحو',      ang: 54 },
            { key: 'vocab',   lbl: 'واژگان',         ang: 126 },
            { key: 'write',   lbl: 'نوشتن و مکالمه', ang: 198 }
        ];
        const pt = (ang, ratio) => {
            const rad = (ang * Math.PI) / 180;
            return [cx + Math.cos(rad) * R * ratio, cy + Math.sin(rad) * R * ratio];
        };
        const rings = [0.33, 0.66, 1].map((s) => {
            const pts = axes.map((a) => pt(a.ang, s).map((n) => n.toFixed(1)).join(',')).join(' ');
            return `<polygon points="${pts}" fill="none" stroke="var(--sob-border)" stroke-width="1"/>`;
        }).join('');
        const spokes = axes.map((a) => {
            const [x, y] = pt(a.ang, 1);
            return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--sob-border)" stroke-width="0.9"/>`;
        }).join('');
        const polyPts = axes.map((a) => pt(a.ang, Math.max(0.18, (r[a.key] || 30) / 100)).map((n) => n.toFixed(1)).join(',')).join(' ');
        const dots = axes.map((a) => {
            const [x, y] = pt(a.ang, Math.max(0.18, (r[a.key] || 30) / 100));
            return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="var(--sob-accent-light)"/>`;
        }).join('');
        const labels = axes.map((a) => {
            const [x, y] = pt(a.ang, 1.30);
            return `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" fill="var(--sob-muted)" font-size="9.2" font-weight="700" font-family="Vazirmatn,sans-serif">${a.lbl}</text>`;
        }).join('');
        return `<svg class="sob-radar-svg" viewBox="0 0 184 174">${rings}${spokes}<polygon class="sob-radar-poly" points="${polyPts}"/>${dots}${labels}</svg>`;
    }

    function syncViewportHeight() {
        const vp = $('sobStepViewport');
        const pane = $('sobStepPane');
        if (!vp || !pane) return;
        requestAnimationFrame(() => {
            const h = pane.scrollHeight;
            if (h > 0) vp.style.height = `${h}px`;
        });
    }

    function positionBudgetSlider() {
        const dock = $('sobBudgetDock');
        const slider = $('sobBudgetSlider');
        if (!dock || !slider) return;
        const activeBtn = dock.querySelector('.sob-budget-seg.active');
        if (!activeBtn) return;
        slider.style.width = `${activeBtn.offsetWidth}px`;
        slider.style.transform = `translateX(${activeBtn.offsetLeft - 5}px)`;
    }

    function syncBodyLock() {
        const quickOpen = $('sirajQuickOverlay') && $('sirajQuickOverlay').classList.contains('open');
        document.body.classList.toggle('sob-open', !!(state.onboardingOpen || quickOpen));
    }

    function renderOnboarding(animateSlide = false) {
        if (!mounted) return;
        const total = totalSteps();
        if (state.obStep > total) state.obStep = total;

        $('sirajObBackdrop').classList.toggle('open', state.onboardingOpen);
        syncBodyLock();

        const hints = isTeacher()
            ? ['', 'هویت و زبان مبدأ', 'فضای تدریس و گویش', 'اولویت‌های دستیار']
            : ['', 'هویت و زبان مبدأ', 'گویش و تمرکز', 'افق یادگیری', 'نقطه‌ی شروع'];

        $('sobStepLbl').textContent = `گام ${toFa(state.obStep)} از ${toFa(total)}`;
        $('sobStepHint').textContent = hints[state.obStep];
        $('sobLiquidFill').style.width = `${(state.obStep / total) * 100}%`;

        const vp = $('sobStepViewport');
        const oldHeight = vp.offsetHeight;
        if (oldHeight > 0) vp.style.height = `${oldHeight}px`;

        const pane = $('sobStepPane');
        pane.classList.remove('anim-fwd', 'anim-bwd');
        if (animateSlide) {
            void pane.offsetWidth;
            pane.classList.add(state.stepDir === 'bwd' ? 'anim-bwd' : 'anim-fwd');
        }

        if (state.obStep === 1) {
            const curBase = BASE_LANGS.find((b) => b.id === state.baseLanguage) || BASE_LANGS[0];
            pane.innerHTML = `
                <div>
                    <h1 class="sob-title">آشنایی کوتاه با تو</h1>
                    <p class="sob-sub">اسمت، زبان مبدأ آموزش و نقشت رو انتخاب کن تا سراج دقیقاً هم‌مسیر تو کوک بشه.</p>
                </div>

                <div>
                    <div class="sob-lbl-row"><label class="sob-lbl-sm" for="sobName">نام یا نام دلخواهت</label></div>
                    <input class="sob-inp" id="sobName" type="text" placeholder="مثلاً حامد" value="${state.name.replace(/"/g, '&quot;')}" />
                </div>

                <div class="sob-base-lang-box">
                    <div class="sob-base-lang-top">
                        <span class="sob-lbl-sm" style="margin:0;">زبان مبدأ آموزش</span>
                        <div class="sob-base-lang-seg">
                            ${BASE_LANGS.map((b) => `<button type="button" class="sob-bl-btn${state.baseLanguage === b.id ? ' active' : ''}" data-sob-blang="${b.id}">${b.label}</button>`).join('')}
                        </div>
                    </div>
                    <div class="sob-base-lang-note">${curBase.note}</div>
                </div>

                <div>
                    <div class="sob-lbl-row"><span class="sob-lbl-sm">تو بیشتر کدوم یکی هستی؟</span></div>
                    <div class="sob-roles-grid">
                        ${ROLES.map((r, i) => `
                            <button type="button" class="sob-role-card sob-stagger${state.role === r.id ? ' active' : ''}" style="--i:${i};" data-sob-role="${r.id}">
                                <span class="sob-rc-ic">${IC[r.ic]}</span>
                                <div class="sob-rc-info">
                                    <div class="sob-rc-t">${r.title}</div>
                                    <div class="sob-rc-s">${r.sub}</div>
                                </div>
                                <span class="sob-check-badge">${IC.check}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
            const nameInp = $('sobName');
            if (nameInp) nameInp.oninput = (e) => { state.name = e.target.value; };
        } else if (isTeacher() && state.obStep === 2) {
            pane.innerHTML = `
                <div>
                    <h1 class="sob-title">فضای تدریس و گویش کلاس</h1>
                    <p class="sob-sub">بگو در چه مقطعی تدریس می‌کنی تا ابزارها و متن‌های سراج در تراز کلاست آماده شوند.</p>
                </div>
                <div>
                    <div class="sob-lbl-row"><span class="sob-lbl-sm">مقطع و فضای تدریس</span></div>
                    <div class="sob-roles-grid">
                        ${TEACHER_SPACES.map((s, i) => `
                            <button type="button" class="sob-role-card sob-stagger${state.teacherSpace === s.id ? ' active' : ''}" style="--i:${i};" data-sob-tspace="${s.id}">
                                <span class="sob-rc-ic">${IC[s.ic]}</span>
                                <div class="sob-rc-info">
                                    <div class="sob-rc-t">${s.id}</div>
                                    <div class="sob-rc-s">${s.sub}</div>
                                </div>
                                <span class="sob-check-badge">${IC.check}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div>
                    <div class="sob-lbl-row"><span class="sob-lbl-sm">گویش اصلی کلاس‌ها</span></div>
                    <div class="sob-dialect-grid">
                        ${DIALECT_CARDS.map((d, i) => `
                            <button type="button" class="sob-dialect-card sob-stagger${state.dialect === d.id ? ' active' : ''}" style="--i:${i + 2};" data-sob-dialect="${d.id}">
                                <div class="sob-dc-top">
                                    <span class="sob-dc-ic">${IC[d.ic]}</span>
                                    <span class="sob-check-badge">${IC.check}</span>
                                </div>
                                <div class="sob-dc-name">${d.id}</div>
                                <div class="sob-dc-ar">${d.ar}</div>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
        } else if (isTeacher() && state.obStep === 3) {
            pane.innerHTML = `
                <div>
                    <h1 class="sob-title">سراج چطوری دستیار تو باشه؟</h1>
                    <p class="sob-sub">اولویت‌های کلاسی‌ات رو انتخاب کن تا بدون آزمون ورودی مستقیم وارد میز کار همکارانه بشی.</p>
                </div>
                <div class="sob-skills-bento">
                    ${TEACHER_PRIORITIES.map((p, i) => {
                        const active = state.teacherPriorities.includes(p.id);
                        return `
                            <button type="button" class="sob-skill-tile sob-stagger${active ? ' active' : ''}" style="--i:${i};" data-sob-tprio="${p.id}">
                                <span class="sob-st-ic">${IC[p.ic]}</span>
                                <div class="sob-st-txt">
                                    <div class="sob-st-t">${p.id}</div>
                                    <div class="sob-st-s">${p.sub}</div>
                                </div>
                                <span class="sob-prio-badge">${active ? '✓' : '+'}</span>
                            </button>
                        `;
                    }).join('')}
                </div>

                <div class="sob-toggle-row" id="sobBtnToggleTeacherLearn" role="switch" aria-checked="${state.teacherLearnNewDialect}" tabindex="0">
                    <div>
                        <div style="font-size:12.5px;font-weight:800;">خودم هم در حال یادگیری یه لهجه‌ی جدیدم</div>
                        <div style="font-size:11px;color:var(--sob-muted);">مسیر تمرین لهجه کنار میز کار تدریست فعال می‌شه</div>
                    </div>
                    <span class="sob-switch-pill${state.teacherLearnNewDialect ? ' on' : ''}"></span>
                </div>

                ${state.teacherLearnNewDialect ? `
                    <div class="sob-pill-wrap" style="animation:sobFadeCross .24s var(--sob-ease-smooth);">
                        ${['عراقی', 'شامی', 'خلیجی', 'فصیح معاصر'].map((dl) => `
                            <button type="button" class="sob-choice-pill${state.teacherLearningDialect === dl ? ' active' : ''}" data-sob-tlearn="${dl}">${dl}</button>
                        `).join('')}
                    </div>
                ` : ''}
            `;
        } else if (state.obStep === 2) {
            pane.innerHTML = `
                <div>
                    <h1 class="sob-title">گویش و تمرکز دلخواه</h1>
                    <p class="sob-sub">گویش اصلی و تا ۳ حوزه‌ای که می‌خوای در آن‌ها قوی‌تر بشی انتخاب کن.</p>
                </div>
                <div>
                    <div class="sob-lbl-row"><span class="sob-lbl-sm">گویش اصلی تو</span></div>
                    <div class="sob-dialect-grid">
                        ${DIALECT_CARDS.map((d, i) => `
                            <button type="button" class="sob-dialect-card sob-stagger${state.dialect === d.id ? ' active' : ''}" style="--i:${i};" data-sob-dialect="${d.id}">
                                <div class="sob-dc-top">
                                    <span class="sob-dc-ic">${IC[d.ic]}</span>
                                    <span class="sob-check-badge">${IC.check}</span>
                                </div>
                                <div class="sob-dc-name">${d.id}</div>
                                <div class="sob-dc-ar">${d.ar}</div>
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div>
                    <div class="sob-lbl-row">
                        <span class="sob-lbl-sm">دقیقاً کجاها می‌خوای قوی شی؟</span>
                        <span class="sob-focus-counter sob-num">
                            <span>انتخاب‌شده: ${toFa(state.focusAreas.length)} از ۳</span>
                            <span class="sob-fc-segs">
                                <span class="sob-fc-seg${state.focusAreas.length >= 1 ? ' lit' : ''}"></span>
                                <span class="sob-fc-seg${state.focusAreas.length >= 2 ? ' lit' : ''}"></span>
                                <span class="sob-fc-seg${state.focusAreas.length >= 3 ? ' lit' : ''}"></span>
                            </span>
                        </span>
                    </div>
                    <div class="sob-skills-bento">
                        ${FOCUS_TILES.map((f, i) => {
                            const pIdx = state.focusAreas.indexOf(f.id);
                            const active = pIdx >= 0;
                            return `
                                <button type="button" class="sob-skill-tile sob-stagger${active ? ' active' : ''}${i === FOCUS_TILES.length - 1 ? ' span-2' : ''}" style="--i:${i + 2};" data-sob-focus="${f.id}">
                                    <span class="sob-st-ic">${IC[f.ic]}</span>
                                    <div class="sob-st-txt">
                                        <div class="sob-st-t">${f.id}</div>
                                        <div class="sob-st-s">${f.sub}</div>
                                    </div>
                                    <span class="sob-prio-badge sob-num">${active ? toFa(pIdx + 1) : '+'}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        } else if (state.obStep === 3) {
            const real = evaluateRealism();
            const tIdx = LEVEL_ORDER.indexOf(state.targetLevel);
            const railPct = ((tIdx + 1) / LEVEL_ORDER.length) * 100;
            const weeklyHrs = ((state.dailyMinutes * 7) / 60).toFixed(1);
            pane.innerHTML = `
                <div>
                    <h1 class="sob-title">افق یادگیری تو</h1>
                    <p class="sob-sub">سطح هدف، بازه‌ی زمانی و بودجه‌ی روزانه‌ات رو بچین تا سراج واقع‌بینی مسیر رو بسنجد.</p>
                </div>

                <div>
                    <div class="sob-lbl-row"><span class="sob-lbl-sm">سطحِ هدف در مقیاس سراج</span></div>
                    <div class="sob-stair-grid">
                        ${LEVEL_ORDER.map((lv, i) => {
                            const active = i === tIdx;
                            const reached = i < tIdx;
                            return `
                                <button type="button" class="sob-stair-card sob-stagger${active ? ' active' : reached ? ' reached' : ''}" style="--i:${i};" data-sob-target="${lv}">
                                    <div class="sob-stair-bars">
                                        ${[1, 2, 3, 4, 5].map((b) => `<span style="height:${4 + b * 3}px;" class="${b <= i + 1 ? 'lit' : ''}"></span>`).join('')}
                                    </div>
                                    <span class="sob-stair-name">${lv}</span>
                                    <span class="sob-stair-rank sob-num">${toFa(i + 1)}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                    <div class="sob-journey-rail"><div class="sob-journey-fill" style="width:${railPct}%;"></div></div>
                    <div class="sob-target-preview">
                        <strong style="color:var(--sob-accent-light);">هدف «${state.targetLevel}»:</strong> ${LEVEL_SHORT_DESC[state.targetLevel]}
                    </div>
                </div>

                <div>
                    <div class="sob-lbl-row"><span class="sob-lbl-sm">بازه‌ی زمانی</span></div>
                    <div class="sob-horizon-grid">
                        ${HORIZON_CARDS.map((h, i) => `
                            <button type="button" class="sob-horizon-card sob-stagger${state.timeframe === h.id ? ' active' : ''}" style="--i:${i + 2};" data-sob-tf="${h.id}">
                                ${h.svg}
                                <span class="sob-hz-title">${h.id}</span>
                                <span class="sob-hz-tag">${h.tag}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div>
                    <div class="sob-lbl-row">
                        <span class="sob-lbl-sm">بودجه‌ی روزانه</span>
                        <span class="sob-weekly-pill sob-num">≈ ${toFa(weeklyHrs)} ساعت در هفته</span>
                    </div>
                    <div class="sob-budget-dock" id="sobBudgetDock">
                        <div class="sob-budget-slider" id="sobBudgetSlider"></div>
                        ${BUDGET_OPTIONS.map((b) => `
                            <button type="button" class="sob-budget-seg${state.dailyMinutes === b.min ? ' active' : ''}" data-sob-min="${b.min}">
                                ${b.svg}
                                <span class="sob-bs-min sob-num">${toFa(b.min)} دق</span>
                                <span class="sob-bs-lbl">${b.lbl}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="sob-realism-box ${real.ok ? 'ok' : 'warn'}">
                    <div style="display:flex;align-items:flex-start;gap:9px;">
                        <span style="color:${real.ok ? 'var(--sob-emerald)' : 'var(--sob-amber-light)'};margin-top:2px;">${real.ok ? IC.checkC : IC.alert}</span>
                        <span>${real.text}</span>
                    </div>
                    ${!real.ok ? `<button type="button" class="sob-realism-fix-btn" id="sobBtnApplyRealism" data-rec-t="${real.recTime}" data-rec-m="${real.recMin}">تنظیم خودکار</button>` : ''}
                </div>
            `;
            requestAnimationFrame(positionBudgetSlider);
        } else {
            const curM = getMeta();
            pane.innerHTML = `
                <div>
                    <h1 class="sob-title">نقطه‌ی شروع تو</h1>
                    <p class="sob-sub">سنجش سریع می‌دی تا سراج سطحت رو دقیق دربیاره، یا مستقیم وارد فضای اپ می‌شی؟</p>
                </div>

                <button type="button" class="sob-start-opt featured sob-stagger" style="--i:0;" id="sobBtnStartQuick">
                    <div>
                        <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;flex-wrap:wrap;">
                            <strong style="font-size:14px;">سنجش سریع و دقیق سراج (۱۰ سؤال · ۵ دقیقه)</strong>
                            <span class="sob-badge accent" style="height:21px;font-size:10px;">پیشنهادی</span>
                        </div>
                        <div style="font-size:12px;color:var(--sob-muted);">شامل صرف‌ونحو کارکردی، خواندن بی‌اعراب، واژگان و شنیدار کوتاه</div>
                    </div>
                    ${IC.arrowL}
                </button>

                <button type="button" class="sob-start-opt sob-stagger" style="--i:1;" id="sobBtnStartZero">
                    <div>
                        <strong style="font-size:13.5px;">از صفرِ صفر شروع می‌کنم</strong>
                        <div style="font-size:12px;color:var(--sob-muted);margin-top:2px;">ثبت فوری روی «آشنا · آغاز» و ورود مستقیم به سراج</div>
                    </div>
                    ${IC.arrowL}
                </button>

                <button type="button" class="sob-start-opt sob-stagger" style="--i:2;" id="sobBtnToggleManual">
                    <div>
                        <strong style="font-size:13.5px;">سطح خودم رو تقریبی می‌دونم</strong>
                        <div style="font-size:12px;color:var(--sob-muted);margin-top:2px;">انتخاب دستی از مقیاس ۵ سطحی سراج</div>
                    </div>
                    ${IC.arrowL}
                </button>

                ${state.manualPickerOpen ? `
                    <div class="sob-inline-picker">
                        <div class="sob-level-pills">
                            ${LEVEL_ORDER.map((lv) => `<button type="button" class="sob-lvl-pill${state.level === lv ? ' active' : ''}" data-sob-mlvl="${lv}">${lv}</button>`).join('')}
                        </div>
                        ${(state.level !== 'مسلّط' && state.level !== 'چیره') ? `
                            <div class="sob-pill-wrap">
                                ${SUBLEVELS.map((sb) => `<button type="button" class="sob-choice-pill${state.sublevel === sb ? ' active' : ''}" data-sob-msub="${sb}">${state.level} · ${sb}</button>`).join('')}
                            </div>
                        ` : ''}
                        <div style="font-size:12px;color:var(--sob-muted);line-height:1.6;">${curM.now}</div>
                        <button type="button" class="sob-btn-primary" id="sobBtnConfirmManual" style="width:100%;">
                            <span>ورود با سطح «${fullLevelLabel()}»</span>${IC.arrowL}
                        </button>
                    </div>
                ` : ''}
            `;
        }

        const isLastTeacher = isTeacher() && state.obStep === 3;
        const isLastLearner = !isTeacher() && state.obStep === 4;

        $('sobFoot').innerHTML = `
            <button type="button" class="sob-btn-soft" id="sobBtnPrev" ${state.obStep === 1 ? 'disabled' : ''}>
                ${IC.arrowR}<span>قبلی</span>
            </button>
            ${isLastTeacher
                ? `<button type="button" class="sob-btn-primary" id="sobBtnEnterTeacher"><span>ورود به میز کار مدرس</span>${IC.arrowL}</button>`
                : !isLastLearner
                    ? `<button type="button" class="sob-btn-primary" id="sobBtnNext"><span>ادامه</span>${IC.arrowL}</button>`
                    : `<span style="font-size:11.5px;color:var(--sob-muted);">آزمون جامع ۵ ایستگاهی همیشه در شناسه من فعال است</span>`
            }
        `;

        syncViewportHeight();
    }

    /* ═══════════════════════════════════════════════════════════════
       Tier 1: Quick Adaptive Placement Test (Launched from Step 4)
       ═══════════════════════════════════════════════════════════════ */
    const quick = {
        qNum: 0, total: 10, tier: 2, score: 0,
        usedIds: new Set(),
        skillHits: { listen: [0, 0], read: [0, 0], grammar: [0, 0], vocab: [0, 0] },
        curQ: null, done: false, hitCap: false, replays: 0
    };

    function pickQuickQuestion() {
        for (let offset = 0; offset <= 3; offset++) {
            for (const dir of [0, 1, -1]) {
                const t = Math.max(1, Math.min(4, quick.tier + offset * dir));
                const pool = QUICK_BANK[t] || [];
                for (let i = 0; i < pool.length; i++) {
                    const key = `${t}-${i}`;
                    if (!quick.usedIds.has(key)) {
                        quick.usedIds.add(key);
                        return { ...pool[i], _tier: t };
                    }
                }
            }
        }
        return { ...QUICK_BANK[2][0], _tier: 2 };
    }

    function openQuickTest() {
        state.onboardingOpen = false;
        renderOnboarding(false);
        quick.qNum = 1; quick.tier = 2; quick.score = 0; quick.done = false; quick.hitCap = false; quick.replays = 0;
        quick.usedIds = new Set();
        quick.skillHits = { listen: [0, 0], read: [0, 0], grammar: [0, 0], vocab: [0, 0] };
        quick.curQ = pickQuickQuestion();
        $('sirajQuickOverlay').classList.add('open');
        syncBodyLock();
        renderQuick();
    }

    function finishQuickTest() {
        quick.done = true;
        const pct = quick.score / 24;
        if (pct < 0.22) { state.level = 'آشنا'; state.sublevel = 'آغاز'; }
        else if (pct < 0.35) { state.level = 'آشنا'; state.sublevel = 'میانه'; }
        else if (pct < 0.46) { state.level = 'آشنا'; state.sublevel = 'بالا'; }
        else if (pct < 0.57) { state.level = 'مستقل'; state.sublevel = 'آغاز'; }
        else if (pct < 0.68) { state.level = 'مستقل'; state.sublevel = 'میانه'; }
        else if (pct < 0.78) { state.level = 'مستقل'; state.sublevel = 'بالا'; }
        else if (pct < 0.88) { state.level = 'روان'; state.sublevel = 'میانه'; }
        else { state.level = 'روان'; state.sublevel = 'بالا'; quick.hitCap = true; }

        const base = Math.round(25 + Math.min(1, pct) * 58);
        const calcAxis = (k) => {
            const [ok, tot] = quick.skillHits[k];
            return tot ? Math.max(22, Math.min(90, Math.round(base * 0.55 + (ok / tot) * 45))) : base;
        };
        state.radar = {
            listen: calcAxis('listen'),
            read: calcAxis('read'),
            grammar: calcAxis('grammar'),
            vocab: calcAxis('vocab'),
            write: Math.max(22, Math.min(86, base - 6))
        };
        state.assessmentMethod = 'quick_adaptive';
        saveState(true, true);
        renderQuick();
    }

    function renderQuick() {
        const el = $('sirajQuickOverlay');
        if (!el) return;
        if (!quick.done) {
            const q = quick.curQ;
            const pct = Math.round(((quick.qNum - 1) / quick.total) * 100);
            el.innerHTML = `
                <div class="sob-studio-head">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <div class="sob-lantern-ic" style="width:32px;height:32px;border-radius:10px;">${IC.lantern}</div>
                        <strong style="font-size:14px;">سنجش سریع و تطبیقی سراج</strong>
                    </div>
                    <div style="display:flex;align-items:center;gap:10px;">
                        <span class="sob-badge accent sob-num">سوال ${toFa(quick.qNum)} از ${toFa(quick.total)}</span>
                        <button type="button" class="sob-close" id="sobBtnExitQuick" aria-label="انصراف">${IC.close}</button>
                    </div>
                </div>
                <div style="height:3px;background:var(--sob-well);"><div style="height:100%;width:${pct}%;background:var(--sob-cta-grad);transition:width .35s var(--sob-ease-smooth);"></div></div>
                <div class="sob-studio-scroll">
                    <div class="sob-studio-inner">
                        <div class="sob-q-card">
                            <span class="sob-badge" style="align-self:flex-start;">${q.cat}</span>
                            ${q.audioText ? `
                                <div class="sob-mini-audio">
                                    <button type="button" class="sob-ma-play" id="sobBtnPlayQuickAudio" aria-label="پخش صوت">${IC.play}</button>
                                    <div class="sob-ma-bars" id="sobQuickBars">${Array.from({ length: 24 }, (_, i) => `<div class="sob-ma-bar" style="height:${10 + ((i * 7) % 20)}px;"></div>`).join('')}</div>
                                    <span class="sob-badge sob-num" id="sobQuickReplayBadge">پخش: ${toFa(quick.replays)}</span>
                                </div>
                            ` : `<div class="sob-q-ar-box">${q.ar}</div>`}
                            <div style="font-size:14px;font-weight:700;color:var(--sob-text);">${q.q}</div>
                            <div class="sob-q-opts">
                                ${q.opts.map((o, i) => `<button type="button" class="sob-q-opt" data-sob-qans="${i}"><span>${o}</span>${IC.arrowL}</button>`).join('')}
                            </div>
                            <button type="button" class="sob-unsure-btn" id="sobBtnQuickUnsure">مطمئن نیستم / رد شو</button>
                        </div>
                    </div>
                </div>
            `;
        } else {
            const meta = getMeta();
            el.innerHTML = `
                <div class="sob-studio-head">
                    <strong style="font-size:14.5px;">کارنامه‌ی سنجش سریع سراج</strong>
                    <span class="sob-badge emerald">ذخیره شد</span>
                </div>
                <div class="sob-studio-scroll">
                    <div class="sob-studio-inner">
                        <div class="sob-q-card">
                            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                                <div>
                                    <div style="font-size:12px;color:var(--sob-muted);">جایگاه رسمی تو در مقیاس سراج</div>
                                    <h2 style="font-size:26px;font-weight:900;color:var(--sob-accent-light);margin:2px 0 0;">${fullLevelLabel()}</h2>
                                </div>
                                <span class="sob-badge accent">${meta.badge}</span>
                            </div>

                            ${quick.hitCap ? `<div class="sob-realism-box ok"><span>عملکردت عالی بود! سقف سنجش سریع <strong>«روان · بالا»</strong> است؛ برای قفل‌گشایی سطح <strong>مسلّط</strong> و <strong>چیره</strong>، آزمون جامع ۵ ایستگاهی در شناسه من فعال است.</span></div>` : ''}

                            <div class="sob-radar-wrap">
                                ${buildRadarSvg()}
                                <div style="display:flex;flex-direction:column;gap:10px;font-size:13px;line-height:1.7;">
                                    <div><strong style="color:var(--sob-accent-light);">توانایی فعلی تو:</strong> ${meta.now}</div>
                                    <div><strong style="color:var(--sob-amber-light);">قفلِ پله‌ی بعدی:</strong> ${meta.next}</div>
                                </div>
                            </div>

                            <div style="display:flex;gap:10px;flex-wrap:wrap;">
                                <button type="button" class="sob-btn-primary" id="sobBtnEnterFromQuick" style="flex:1;min-width:210px;">
                                    <span>ورود به هوشواره سراج</span>${IC.arrowL}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    /* ═══════════════════════════════════════════════════════════════
       DOM Mounting & Event Binding
       ═══════════════════════════════════════════════════════════════ */
    function mountDom() {
        if (mounted || !document.body) return;
        const wrap = document.createElement('div');
        wrap.innerHTML = `
            <div class="sob-backdrop" id="sirajObBackdrop" role="dialog" aria-modal="true" aria-label="راه‌اندازی هوشمند سراج">
                <div class="sob-modal">
                    <div class="sob-head">
                        <div class="sob-lantern-ic" id="sobLantern"></div>
                        <div class="sob-prog-wrap">
                            <div class="sob-prog-meta">
                                <span id="sobStepLbl">گام ۱ از ۴</span>
                                <span id="sobStepHint">آشنایی کوتاه</span>
                            </div>
                            <div class="sob-liquid-track">
                                <div class="sob-liquid-fill" id="sobLiquidFill"></div>
                            </div>
                        </div>
                        <div class="sob-ui-lang-wrap">
                            <button type="button" class="sob-ui-lang-pill" id="sobBtnUiLang">
                                <span>زبان منو:</span>
                                <strong>فا</strong>
                                <span style="opacity:.5;">| EN به‌زودی</span>
                            </button>
                            <div class="sob-ui-lang-tip">تغییر زبان منوهای اپ کاملاً مستقل است و «زبان مبدأ آموزش» و روش تدریس عربی را عوض نمی‌کند.</div>
                        </div>
                        <button type="button" class="sob-close" id="sobBtnClose" title="بستن و ورود به نما" aria-label="بستن"></button>
                    </div>
                    <div class="sob-step-viewport" id="sobStepViewport">
                        <div class="sob-step-pane" id="sobStepPane"></div>
                    </div>
                    <div class="sob-foot" id="sobFoot"></div>
                </div>
            </div>
            <section class="sob-studio-overlay" id="sirajQuickOverlay" aria-label="سنجش سریع و تطبیقی سراج"></section>
            <div class="sob-toast" id="sobToast" role="status" aria-live="polite"></div>
        `;
        while (wrap.firstChild) document.body.appendChild(wrap.firstChild);

        $('sobLantern').innerHTML = IC.lantern;
        $('sobBtnClose').innerHTML = IC.close;
        mounted = true;

        $('sobBtnClose').onclick = () => {
            state.onboardingOpen = false;
            saveState(true, true);
            renderOnboarding(false);
            showToast('تنظیمات اولیه در «نما» ذخیره شد');
        };

        document.addEventListener('click', handleClick);
        window.addEventListener('resize', () => {
            if (state.onboardingOpen) {
                syncViewportHeight();
                positionBudgetSlider();
            }
        });
    }

    function handleClick(e) {
        const t = e.target;
        if (!t || (!t.closest('#sirajObBackdrop') && !t.closest('#sirajQuickOverlay'))) return;

        const bl = t.closest('[data-sob-blang]');
        if (bl) { state.baseLanguage = bl.dataset.sobBlang; renderOnboarding(false); return; }

        const role = t.closest('[data-sob-role]');
        if (role) {
            state.role = role.dataset.sobRole;
            const rObj = ROLES.find((r) => r.id === state.role);
            if (rObj) state.radar = { ...rObj.bias };
            renderOnboarding(false);
            return;
        }

        const ts = t.closest('[data-sob-tspace]');
        if (ts) { state.teacherSpace = ts.dataset.sobTspace; renderOnboarding(false); return; }

        const tp = t.closest('[data-sob-tprio]');
        if (tp) {
            const p = tp.dataset.sobTprio;
            if (state.teacherPriorities.includes(p)) {
                if (state.teacherPriorities.length > 1) state.teacherPriorities = state.teacherPriorities.filter((x) => x !== p);
            } else {
                state.teacherPriorities.push(p);
            }
            renderOnboarding(false);
            return;
        }

        if (t.closest('#sobBtnToggleTeacherLearn')) {
            state.teacherLearnNewDialect = !state.teacherLearnNewDialect;
            renderOnboarding(false);
            return;
        }

        const tl = t.closest('[data-sob-tlearn]');
        if (tl) { state.teacherLearningDialect = tl.dataset.sobTlearn; renderOnboarding(false); return; }

        if (t.closest('#sobBtnEnterTeacher')) {
            state.onboardingOpen = false;
            saveState(true, true);
            renderOnboarding(false);
            showToast('میز کار همکارانه‌ی مدرس آماده شد');
            return;
        }

        const dia = t.closest('[data-sob-dialect]');
        if (dia) { state.dialect = dia.dataset.sobDialect; renderOnboarding(false); return; }

        const foc = t.closest('[data-sob-focus]');
        if (foc) {
            const f = foc.dataset.sobFocus;
            if (state.focusAreas.includes(f)) {
                if (state.focusAreas.length > 1) state.focusAreas = state.focusAreas.filter((x) => x !== f);
            } else if (state.focusAreas.length < 3) {
                state.focusAreas.push(f);
            } else {
                foc.classList.remove('shake');
                void foc.offsetWidth;
                foc.classList.add('shake');
                showToast('حداکثر ۳ حوزه‌ی تمرکز می‌توانی انتخاب کنی');
                return;
            }
            renderOnboarding(false);
            return;
        }

        const tgt = t.closest('[data-sob-target]');
        if (tgt) { state.targetLevel = tgt.dataset.sobTarget; renderOnboarding(false); return; }

        const tf = t.closest('[data-sob-tf]');
        if (tf) { state.timeframe = tf.dataset.sobTf; renderOnboarding(false); return; }

        const mn = t.closest('[data-sob-min]');
        if (mn) { state.dailyMinutes = Number(mn.dataset.sobMin); renderOnboarding(false); return; }

        if (t.closest('#sobBtnApplyRealism')) {
            const b = t.closest('#sobBtnApplyRealism');
            state.timeframe = b.dataset.recT;
            state.dailyMinutes = Number(b.dataset.recM);
            renderOnboarding(false);
            showToast('تنظیم هوشمند سراج اعمال شد');
            return;
        }

        if (t.closest('#sobBtnPrev') && state.obStep > 1) {
            state.stepDir = 'bwd';
            state.obStep--;
            renderOnboarding(true);
            return;
        }

        if (t.closest('#sobBtnNext') && state.obStep < totalSteps()) {
            state.stepDir = 'fwd';
            state.obStep++;
            saveState(false, false);
            renderOnboarding(true);
            return;
        }

        if (t.closest('#sobBtnStartQuick')) { openQuickTest(); return; }

        if (t.closest('#sobBtnStartZero')) {
            state.level = 'آشنا';
            state.sublevel = 'آغاز';
            state.assessmentMethod = 'zero_start';
            state.radar = { listen: 24, read: 26, grammar: 22, vocab: 28, write: 20 };
            state.onboardingOpen = false;
            saveState(true, true);
            renderOnboarding(false);
            showToast('مسیر شروع از صفر در «نما» آماده شد');
            return;
        }

        if (t.closest('#sobBtnToggleManual')) {
            state.manualPickerOpen = !state.manualPickerOpen;
            renderOnboarding(false);
            return;
        }

        const ml = t.closest('[data-sob-mlvl]');
        if (ml) {
            state.level = ml.dataset.sobMlvl;
            if (state.level === 'مسلّط' || state.level === 'چیره') state.sublevel = '';
            else if (!state.sublevel) state.sublevel = 'آغاز';
            renderOnboarding(false);
            return;
        }

        const ms = t.closest('[data-sob-msub]');
        if (ms) { state.sublevel = ms.dataset.sobMsub; renderOnboarding(false); return; }

        if (t.closest('#sobBtnConfirmManual')) {
            const idx = LEVEL_ORDER.indexOf(state.level);
            const base = 26 + idx * 16;
            state.radar = { listen: base, read: base + 4, grammar: base - 2, vocab: base + 5, write: base - 5 };
            state.assessmentMethod = 'manual';
            state.onboardingOpen = false;
            saveState(true, true);
            renderOnboarding(false);
            showToast(`خوش اومدی! سطح «${fullLevelLabel()}» ثبت شد`);
            return;
        }

        // Quick Adaptive Test handlers
        if (t.closest('#sobBtnExitQuick')) {
            $('sirajQuickOverlay').classList.remove('open');
            state.onboardingOpen = true;
            renderOnboarding(false);
            return;
        }
        if (t.closest('#sobBtnPlayQuickAudio')) {
            quick.replays++;
            const rb = $('sobQuickReplayBadge');
            if (rb) rb.textContent = `پخش: ${toFa(quick.replays)}`;
            playArabicSample(quick.curQ.audioText, 'sobQuickBars', 1);
            return;
        }
        if (t.closest('#sobBtnQuickUnsure')) {
            const sk = quick.curQ.skill;
            if (quick.skillHits[sk]) quick.skillHits[sk][1]++;
            quick.tier = Math.max(1, quick.tier - 1);
            if (quick.qNum < quick.total) { quick.qNum++; quick.replays = 0; quick.curQ = pickQuickQuestion(); renderQuick(); }
            else finishQuickTest();
            return;
        }
        const qa = t.closest('[data-sob-qans]');
        if (qa) {
            const ok = Number(qa.dataset.sobQans) === quick.curQ.ans;
            const sk = quick.curQ.skill;
            if (quick.skillHits[sk]) { quick.skillHits[sk][1]++; if (ok) quick.skillHits[sk][0]++; }
            if (ok) { quick.score += quick.curQ._tier; quick.tier = Math.min(4, quick.tier + 1); }
            else { quick.tier = Math.max(1, quick.tier - 1); }
            if (quick.qNum < quick.total) { quick.qNum++; quick.replays = 0; quick.curQ = pickQuickQuestion(); renderQuick(); }
            else finishQuickTest();
            return;
        }
        if (t.closest('#sobBtnEnterFromQuick')) {
            $('sirajQuickOverlay').classList.remove('open');
            syncBodyLock();
            if (typeof window.renderNegahBento === 'function') window.renderNegahBento(true);
            showToast('فضای سراج بر اساس کارنامه‌ات شخصی‌سازی شد');
            return;
        }
    }

    /* ═══════════════════════════════════════════════════════════════
       Public API — Ready to wire directly to «شناسه من» (Profile)
       ═══════════════════════════════════════════════════════════════ */
    window.SirajOnboarding = {
        STORE_KEY,
        open(opts = {}) {
            mountDom();
            loadState();
            state.onboardingOpen = true;
            state.obStep = Math.max(1, Math.min(totalSteps(), Number(opts.step) || 1));
            state.stepDir = 'fwd';
            renderOnboarding(true);
        },
        close() {
            state.onboardingOpen = false;
            if ($('sirajQuickOverlay')) $('sirajQuickOverlay').classList.remove('open');
            renderOnboarding(false);
        },
        reset() {
            try { localStorage.removeItem(STORE_KEY); } catch (_) {}
            state = { ...DEFAULTS, onboardingOpen: true, obStep: 1 };
            mountDom();
            renderOnboarding(true);
        },
        isCompleted() {
            const p = readStoredPayload();
            return Boolean(p && p.completed === true);
        },
        getProfile() {
            return readStoredPayload();
        },
        getLevelMeta() {
            return getMeta();
        },
        syncToApp() {
            const p = readStoredPayload();
            if (p) syncPayloadToApp(p, false);
        }
    };

    function boot() {
        loadState();
        mountDom();
        // Only display automatically on the user's very first visit
        if (state.onboardingOpen) {
            renderOnboarding(false);
        } else {
            syncBodyLock();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        setTimeout(boot, 120);
    }
})();
