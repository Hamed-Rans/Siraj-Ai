/* =========================================================================
   Siraj AI — «ژَرفا» (Zharfa Smart Study Room)
   - Stage 1: Setup Screen with improved Timer UI, Source selector (PDF/Text/Today), Rhythm & Sound
   - Stage 2: 3 Floating Top Islands, Right Compact Rail, Center PDF.js Reader (+ Text Reader),
              Left Docked Siraj AI Panel (same AI backend as main Siraj page)
   ========================================================================= */
(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const toFa = (v) => String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const clearEl = (n) => { while (n && n.firstChild) n.removeChild(n.firstChild); };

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

  const loadStore = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (_) { return fb; } };
  const saveStore = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById('zfToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* =======================================================================
     1. REAL SIRAJ AI ENGINE (Same Backend & Model Config as Main Page)
     ======================================================================= */
  function getActiveModelName() {
    try {
      const cfg = typeof window.getCurrentModelConfig === 'function' ? window.getCurrentModelConfig() : null;
      return (cfg && cfg.name) ? cfg.name : 'حکیم';
    } catch (_) { return 'حکیم'; }
  }

  async function callZharfaAI(promptText, expectJson = false, historyMsgs = []) {
    const modelCfg = typeof window.getCurrentModelConfig === 'function' ? window.getCurrentModelConfig() : null;
    const url = (modelCfg && modelCfg.baseURL && modelCfg.baseURL.trim())
      ? modelCfg.baseURL.trim()
      : ((typeof window.APP_CONFIG !== 'undefined' && window.APP_CONFIG && window.APP_CONFIG.baseURL) || 'https://siraj-proxy.hamedansarifar.workers.dev/openai/chat/completions');
    const apiModel = (modelCfg && modelCfg.apiModel) ? modelCfg.apiModel : 'gemini-4-hydrogen';

    const ctxSnippet = getCurrentReadingContext();
    const sysPrompt = expectJson
      ? 'شما هسته‌ی واژه‌یاب و تحلیل‌گر «ژَرفا» در هوشواره سراج هستید. فقط خروجی JSON معتبر بدون هیچ مارک‌داون یا متن اضافه برگردانید.'
      : ('شما دستیار هوشمند «سراج» در اتاق مطالعه‌ی «ژَرفا» هستید. پاسخ‌های دقیق، کوتاه و آموزشی به فارسی بدهید.' +
        (ctxSnippet ? `\n\nمتن/صفحه‌ای که کاربر الان در حال مطالعه‌ی آن است:\n"""\n${ctxSnippet.slice(0, 2200)}\n"""` : ''));

    const msgs = [{ role: 'system', content: sysPrompt }];
    if (!expectJson && Array.isArray(historyMsgs) && historyMsgs.length) {
      historyMsgs.slice(-6).forEach((m) => {
        msgs.push({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.text || '') });
      });
    }
    msgs.push({ role: 'user', content: promptText });

    const payload = typeof window.buildChatPayload === 'function'
      ? window.buildChatPayload(apiModel, msgs, { stream: false, temperature: expectJson ? 0.35 : 0.6, reasoningEffort: 'low' })
      : { model: apiModel, messages: msgs, stream: false };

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

  /* =======================================================================
     2. AUDIO ENGINE (Web Audio Ambient + Custom Audio File)
     ======================================================================= */
  const AudioEngine = (() => {
    let ctx = null, gain = null, src = null;
    let customEl = null, customUrl = null, customName = '';
    let mode = 'mute', vol = 0.35;

    function ensureCtx() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!ctx) {
        ctx = new Ctx();
        gain = ctx.createGain();
        gain.gain.value = vol;
        gain.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    function stopAll() {
      if (src) { try { src.stop(); src.disconnect(); } catch (_) {} src = null; }
      if (customEl) customEl.pause();
    }

    function setMode(next) {
      mode = next;
      stopAll();
      if (next === 'mute') return;
      if (next === 'custom' && customEl) {
        customEl.volume = vol;
        customEl.play().catch(() => {});
        return;
      }
      try {
        const c = ensureCtx();
        if (!c) return;
        const len = c.sampleRate * 3;
        const buf = c.createBuffer(1, len, c.sampleRate);
        const data = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          if (next === 'brown') { last = (last + 0.02 * w) / 1.02; data[i] = last * 2.6; }
          else if (next === 'rain') { data[i] = w * 0.22 + (Math.random() > 0.996 ? w * 0.55 : 0); }
          else { last = (last + 0.05 * w) / 1.05; data[i] = last * 1.1; }
        }
        const s = c.createBufferSource();
        s.buffer = buf; s.loop = true;
        const flt = c.createBiquadFilter();
        flt.type = next === 'rain' ? 'bandpass' : 'lowpass';
        flt.frequency.value = next === 'rain' ? 920 : (next === 'brown' ? 300 : 500);
        s.connect(flt); flt.connect(gain); s.start();
        src = s;
      } catch (_) {}
    }

    function loadLocalFile(file) {
      const validTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/webm', 'audio/x-m4a'];
      if (!file || (!file.type.startsWith('audio/') && !validTypes.includes(file.type))) {
        showToast('فایل نامعتبر است. فرمت‌های مجاز: MP3, WAV, OGG');
        return null;
      }
      if (file.size > 40 * 1024 * 1024) {
        showToast('حجم فایل صوتی نباید بیشتر از ۴۰ مگابایت باشد.');
        return null;
      }
      if (customUrl) URL.revokeObjectURL(customUrl);
      customUrl = URL.createObjectURL(file);
      customName = file.name;
      if (!customEl) { customEl = new Audio(); customEl.loop = true; }
      customEl.src = customUrl;
      setMode('custom');
      return customName;
    }

    function toggleCustom() {
      if (!customEl) return false;
      if (customEl.paused) { setMode('custom'); return true; }
      customEl.pause();
      mode = 'mute';
      return false;
    }

    function setVolume(v) {
      vol = Math.max(0, Math.min(1, Number(v)));
      if (gain && ctx) gain.gain.setTargetAtTime(vol, ctx.currentTime, 0.05);
      if (customEl) customEl.volume = vol;
    }

    return { setMode, loadLocalFile, toggleCustom, setVolume, stopAll, getCustomName: () => customName };
  })();

  /* =======================================================================
     3. PDF.JS LOADER & READER ENGINE (Ready until Vizhar PDF Reader arrives)
     ======================================================================= */
  let pdfJsPromise = null;
  function ensurePdfJs() {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      return Promise.resolve(window.pdfjsLib);
    }
    if (pdfJsPromise) return pdfJsPromise;
    pdfJsPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = PDFJS_CDN;
      s.async = true;
      s.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
          resolve(window.pdfjsLib);
        } else reject(new Error('pdfjsLib missing'));
      };
      s.onerror = () => reject(new Error('PDF.js CDN failed'));
      document.head.appendChild(s);
    });
    return pdfJsPromise;
  }

  /* =======================================================================
     4. BUILT-IN TEXTS & FALSE-FRIEND DICTIONARY
     ======================================================================= */
  const DICT = {
    'أشغال': { root: 'ش · غ · ل', mean: 'کارها و مشغله‌ها (جمعِ شُغل)', trap: true, trapNote: '⚠️ تله‌ی فارسی‌زدگی: «أشغال» در عربی یعنی کارها و مشغله‌ها، نه زباله!' },
    'تقلب': { root: 'ق · ل · ب', mean: 'دگرگونی و تغییر پیوسته', trap: true, trapNote: '⚠️ تله‌ی فارسی‌زدگی: «تقلّب» یعنی دگرگونی؛ برای تقلب امتحانی از «غِشّ» استفاده می‌شود.' },
    'مكتبة': { root: 'ك · ت · ب', mean: 'کتابخانه یا کتاب‌فروشی', trap: false },
    'فرصة': { root: 'ف · ر · ص', mean: 'فرصت و مجال مناسب', trap: false },
    'أمل': { root: 'أ · م · ل', mean: 'امید و آرزو', trap: false },
    'مواهب': { root: 'و · ه · ب', mean: 'استعدادها و بخشش‌های درونی', trap: false },
    'إرادة': { root: 'ر · و · د', mean: 'اراده و عزم راسخ', trap: false },
    'آفاق': { root: 'أ · ف · ق', mean: 'افق‌ها و چشم‌اندازهای گسترده', trap: false }
  };

  const BUILTIN_BOOKS = [
    {
      id: 'main-lit',
      type: 'text',
      title: 'في رحاب المعرفة والإرادة',
      titleDiac: 'فِي رِحَابِ الْمَعْرِفَةِ وَالْإِرَادَةِ',
      cefr: 'B1 · ادبی',
      plain: [
        'يدخل طالب العلم إلى مكتبة هادئة في ساعة الفجر، حيث تنفتح أمامه آفاق واسعة من الفكر والأدب. ورغم ما يحيط به من أشغال يومية كثيرة، فإنه يجد في القراءة المتأنية فرصة ثمينة لاكتشاف ما يختبئ في نفسه من مواهب أصيلة.',
        'وليس تقلب الأيام عقبة أمام صاحب إرادة صادقة، بل هو مرآة تصقل البصيرة وتجدّد في القلب شعلة أمل لا تنطفئ، فيخرج القارئ من كل صفحة أعمق فهمًا وأصفى ذهنًا.'
      ],
      diac: [
        'يَدْخُلُ طَالِبُ الْعِلْمِ إِلَى مَكْتَبَةٍ هَادِئَةٍ فِي سَاعَةِ الْفَجْرِ، حَيْثُ تَنْفَتِحُ أَمَامَهُ آفَاقٌ وَاسِعَةٌ مِنَ الْفِكْرِ وَالْأَدَبِ. وَرَغْمَ مَا يُحِيطُ بِهِ مِنْ أَشْغَالٍ يَوْمِيَّةٍ كَثِيرَةٍ، فَإِنَّهُ يَجِدُ فِي الْقِرَاءَةِ الْمُتَأَنِّيَةِ فُرْصَةً ثَمِينَةً لِاكْتِشَافِ مَا يَخْتَبِئُ فِي نَفْسِهِ مِنْ مَوَاهِبَ أَصِيلَةٍ.',
        'وَلَيْسَ تَقَلُّبُ الْأَيَّامِ عَقَبَةً أَمَامَ صَاحِبِ إِرَادَةٍ صَادِقَةٍ، بَلْ هُوَ مِرْآةٌ تَصْقُلُ الْبَصِيرَةَ وَتُجَدِّدُ فِي الْقَلْبِ شُعْلَةَ أَمَلٍ لَا تَنْطَفِئُ، فَيَخْرُجُ الْقَارِئُ مِنْ كُلِّ صَفْحَةٍ أَعْمَقَ فَهْماً وَأَصْفَى ذِهْناً.'
      ]
    },
    {
      id: 'jahiz-b2',
      type: 'text',
      title: 'من أدب الكتاب عند الجاحظ',
      titleDiac: 'مِنْ أَدَبِ الْكِتَابِ عِنْدَ الْجَاحِظِ',
      cefr: 'B2 · کلاسیک',
      plain: [
        'الكتاب وعاء مُلئ علمًا، وظرف حُشي ظرفًا. لا يملّك إذا خلوت به، ولا يغضب إن هجرته. وهو يفتح لك آفاق الحكمة دون أن يشغلك عن أشغال حياتك.',
        'ومن أراد أن ينمّي ما لديه من مواهب، فعليه بمصاحبة الكتب الأصيلة بقلب يملؤه أمل وإرادة صلبة.'
      ],
      diac: [
        'الْكِتَابُ وِعَاءٌ مُلِئَ عِلْماً، وَظَرْفٌ حُشِيَ ظَرْفاً. لَا يَمَلُّكَ إِذَا خَلَوْتَ بِهِ، وَلَا يَغْضَبُ إِنْ هَجَرْتَهُ. وَهُوَ يَفْتَحُ لَكَ آفَاقَ الْحِكْمَةِ دُونَ أَنْ يَشْغَلَكَ عَنْ أَشْغَالِ حَيَاتِكَ.',
        'وَمَنْ أَرَادَ أَنْ يُنَمِّيَ مَا لَدَيْهِ مِنْ مَوَاهِبَ، فَعَلَيْهِ بِمُصَاحَبَةِ الْكُتُبِ الْأَصِيلَةِ بِقَلْبٍ يَمْلَؤُهُ أَمَلٌ وَإِرَادَةٌ صُلْبَةٌ.'
      ]
    }
  ];

  /* =======================================================================
     5. STATE & PLANNER SYNC
     ======================================================================= */
  const savedTexts = loadStore('zharfa_v3_texts', []);
  const books = [...savedTexts, ...BUILTIN_BOOKS];

  const state = {
    open: false,
    stage: 'setup',
    source: 'today',
    bookId: 'main-lit',
    durationMin: 25,
    rhythm: 'pomodoro',
    sound: 'mute',
    vol: 0.35,
    timeLeft: 25 * 60,
    elapsedSec: 0,
    running: false,
    timerId: null,
    // PDF state (session runtime)
    pdfItems: [], // { id, title, blobUrl, doc, numPages, page, zoom, tinted, fallback, pageText }
    activePdfId: null,
    // Center canvas
    surface: 'lapis',
    acrab: false,
    fontSize: 23,
    // Drawers & AI Panel (Left)
    libOpen: false,
    asstOpen: false,
    asstTab: 'chat',
    selectedText: '',
    aiLoading: false,
    dictLoading: false,
    trackingCode: `SRJ-${Math.floor(1000 + Math.random() * 9000)}`,
    dictCache: loadStore('zharfa_v3_dict', {}),
    flashcards: loadStore('zharfa_v3_cards', [
      { word: 'أشغال', mean: 'کارها و مشغله‌ها', root: 'ش · غ · ل', trap: true },
      { word: 'تقلب', mean: 'دگرگونی و تغییر پیوسته', root: 'ق · ل · ب', trap: true }
    ]),
    flippedIdx: -1,
    messages: [
      { role: 'ai', text: 'سلام! من هوش مصنوعی سراج در ژَرفا هستم. فایل PDF یا متن خودت را باز کن، یا هر سؤالی داری در همین پنل چپ یا جزیرهٔ بالا بپرس.' }
    ]
  };

  function getTodayKey() {
    const d = new Date();
    if (typeof window.dateKey === 'function') return window.dateKey(d);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getTodayPlannerTasks() {
    try {
      if (typeof window.loadPlannerNew === 'function') {
        const pl = window.loadPlannerNew();
        const dd = pl && pl.days && pl.days[getTodayKey()];
        if (dd && Array.isArray(dd.tasks)) return dd.tasks;
      }
    } catch (_) {}
    return [];
  }

  function toggleTodayPlannerTask(idx) {
    try {
      if (typeof window.loadPlannerNew === 'function' && typeof window.savePlanner === 'function') {
        const pl = window.loadPlannerNew();
        const k = getTodayKey();
        if (pl.days && pl.days[k] && pl.days[k].tasks[idx]) {
          pl.days[k].tasks[idx].done = !pl.days[k].tasks[idx].done;
          window.savePlanner(pl);
          if (typeof window.__refreshPlannerBarnameh === 'function') window.__refreshPlannerBarnameh();
          if (typeof window.renderNegahBento === 'function') window.renderNegahBento(true);
        }
      }
    } catch (_) {}
  }

  function getActivePdf() {
    return state.pdfItems.find((p) => p.id === state.activePdfId) || null;
  }

  function getActiveBook() {
    return books.find((b) => b.id === state.bookId) || books[0];
  }

  function getCurrentReadingContext() {
    const pdf = getActivePdf();
    if (pdf) {
      return `فایل PDF: ${pdf.title} (صفحه ${pdf.page} از ${pdf.numPages || '?'})\n` + (pdf.pageText || '');
    }
    const b = getActiveBook();
    return `متن: ${b.title}\n` + (b.plain || []).join('\n');
  }

  /* =======================================================================
     6. BUILD ROOT DOM ONCE (#zharfaRoot)
     ======================================================================= */
  function buildDomIfNeeded() {
    if (document.getElementById('zharfaRoot')) return;

    const root = document.createElement('div');
    root.id = 'zharfaRoot';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'ژرفا — اتاق مطالعه هوشمند سراج');

    root.innerHTML = `
      <!-- STAGE 1: SETUP SCREEN -->
      <section class="zf-stage zf-setup-stage" id="zfStageSetup" aria-label="تنظیم نشست ژرفا">
        <div class="zf-setup-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <div>
              <div style="display:inline-flex;align-items:center;gap:8px;">
                <span style="color:var(--zf-copper-hi);font-size:18px;">◉</span>
                <h1 style="font-size:21px;font-weight:800;margin:0;">ژَرفا</h1>
                <span class="zf-badge-cefr">اتاق مطالعه هوشمند</span>
              </div>
              <p style="font-size:12px;color:var(--zf-text-3);margin:2px 0 0;">تنظیم تایمر، منبع PDF/متن و فضای تمرکز</p>
            </div>
            <button class="zf-pill-btn" id="zfBtnCloseSetup" type="button">← بازگشت به برنامه</button>
          </div>

          <!-- Source Selection -->
          <div>
            <div class="zf-sec-label">
              <span>۱. منبع مطالعه (PDF یا متن)</span>
              <span style="font-weight:500;" id="zfSetupSourceHint"></span>
            </div>
            <div class="zf-source-grid">
              <div class="zf-src-card" data-src="custom" role="button" tabindex="0">
                <div style="display:flex;flex-direction:column;gap:4px;">
                  <strong style="font-size:13.5px;">بارگذاری PDF یا متن دلخواه</strong>
                  <span style="font-size:11.5px;color:var(--zf-text-3);">انتخاب فایل PDF کتاب/جزوه یا فایل متنی (.txt/.md)</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <label class="zf-pill-btn copper-active" for="zfSetupFileInput" style="height:29px;font-size:11px;padding:0 11px;cursor:pointer;">+ فایل PDF / متن</label>
                  <input id="zfSetupFileInput" type="file" accept=".pdf,.txt,.md,application/pdf" style="display:none;" />
                  <button class="zf-pill-btn" id="zfBtnToggleSetupPaste" type="button" style="height:29px;font-size:11px;padding:0 10px;">چسباندن متن</button>
                </div>
              </div>

              <div class="zf-src-card active" data-src="today" role="button" tabindex="0">
                <div style="display:flex;flex-direction:column;gap:4px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="font-size:13.5px;">ادامهٔ مسیر برنامه امروز</strong>
                    <span class="zf-badge-cefr zf-num" id="zfTodayStepsBadge">۰ گام</span>
                  </div>
                  <span style="font-size:11.5px;color:var(--zf-text-3);" id="zfTodayStepsSub">همگام با صف اجرای امروز</span>
                </div>
                <span style="font-size:11px;color:var(--zf-copper-hi);font-weight:700;" id="zfTodayActiveStep">● آمادهٔ شروع</span>
              </div>
            </div>

            <div id="zfSetupPasteBox" style="display:none;margin-top:10px;padding:12px;border-radius:18px;background:var(--zf-glass-inset);border:1px solid var(--zf-border);flex-direction:column;gap:8px;">
              <input class="zf-round-input" id="zfSetupPasteTitle" type="text" maxlength="60" placeholder="عنوان متن (مثلاً: نثر معاصر عربی)" />
              <textarea class="zf-text-box zf-ar" id="zfSetupPasteBody" placeholder="متن عربی یا فارسی خود را اینجا بچسبانید..."></textarea>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                <button class="zf-pill-btn" id="zfBtnCancelSetupPaste" type="button" style="height:32px;">انصراف</button>
                <button class="zf-btn-copper" id="zfBtnSaveSetupPaste" type="button" style="height:34px;font-size:12px;padding:0 16px;">ذخیره و انتخاب</button>
              </div>
            </div>
          </div>

          <!-- Improved Timer Control -->
          <div>
            <div class="zf-sec-label">
              <span>۲. تنظیم هوشمند تایمر</span>
              <span style="font-weight:500;">۵ تا ۱۲۰ دقیقه</span>
            </div>
            <div class="zf-timer-control-box">
              <div class="zf-timer-top-row">
                <div style="display:flex;gap:5px;flex-wrap:wrap;" id="zfPresetMins">
                  <button class="zf-pill-btn zf-num" data-min="10" type="button" style="height:31px;padding:0 10px;">۱۰ دق</button>
                  <button class="zf-pill-btn zf-num" data-min="15" type="button" style="height:31px;padding:0 10px;">۱۵ دق</button>
                  <button class="zf-pill-btn zf-num copper-active" data-min="25" type="button" style="height:31px;padding:0 10px;">۲۵ دق</button>
                  <button class="zf-pill-btn zf-num" data-min="45" type="button" style="height:31px;padding:0 10px;">۴۵ دق</button>
                  <button class="zf-pill-btn zf-num" data-min="60" type="button" style="height:31px;padding:0 10px;">۶۰ دق</button>
                </div>

                <div style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <button class="zf-step-btn zf-num" data-delta="-5" type="button">-۵</button>
                  <button class="zf-step-btn zf-num" data-delta="-1" type="button">-۱</button>
                  <div class="zf-min-display">
                    <input class="zf-min-input zf-num" id="zfSetupMinInput" type="number" min="5" max="120" value="25" aria-label="مدت به دقیقه" />
                    <span style="font-size:11px;color:var(--zf-text-3);">دقیقه</span>
                  </div>
                  <button class="zf-step-btn zf-num" data-delta="1" type="button">+۱</button>
                  <button class="zf-step-btn zf-num" data-delta="5" type="button">+۵</button>
                </div>
              </div>

              <div class="zf-timer-slider-row">
                <span class="zf-num" style="font-size:11px;color:var(--zf-text-4);">۵</span>
                <input class="zf-vol-range" id="zfTimerSlider" type="range" min="5" max="120" step="5" value="25" aria-label="تنظیم کشویی زمان" />
                <span class="zf-num" style="font-size:11px;color:var(--zf-text-4);">۱۲۰</span>
              </div>

              <div class="zf-timer-summary">
                <span id="zfTimerRhythmPreview">پومودورو · ۱ چرخهٔ ۲۵ دقیقه‌ای + ۵ دقیقه استراحت</span>
                <span class="zf-num" id="zfTimerEndEst" style="color:var(--zf-copper-hi);font-weight:700;"></span>
              </div>
            </div>
          </div>

          <!-- Rhythm & Sound -->
          <div class="zf-bottom-settings-row">
            <div class="zf-setting-box">
              <span style="font-size:12px;font-weight:700;color:var(--zf-text-3);">ریتم مطالعه</span>
              <div class="zf-seg-3" id="zfRhythmSeg">
                <button class="zf-seg-opt" data-rhythm="chain" type="button">زنجیره‌ای</button>
                <button class="zf-seg-opt active" data-rhythm="pomodoro" type="button">پومودورو</button>
                <button class="zf-seg-opt" data-rhythm="deep" type="button">عمیق</button>
              </div>
            </div>

            <div class="zf-setting-box">
              <span style="font-size:12px;font-weight:700;color:var(--zf-text-3);">فضای صوتی و موسیقی</span>
              <div style="display:flex;gap:5px;flex-wrap:wrap;" id="zfSetupSoundPills">
                <button class="zf-pill-btn copper-active" data-sound="mute" type="button" style="height:30px;font-size:11px;padding:0 10px;">بی‌صدا</button>
                <button class="zf-pill-btn" data-sound="rain" type="button" style="height:30px;font-size:11px;padding:0 10px;">باران آرام</button>
                <button class="zf-pill-btn" data-sound="brown" type="button" style="height:30px;font-size:11px;padding:0 10px;">نویز قهوه‌ای</button>
                <button class="zf-pill-btn" data-sound="library" type="button" style="height:30px;font-size:11px;padding:0 10px;">کتابخانه</button>
                <label class="zf-pill-btn" for="zfSetupAudioInput" style="height:30px;font-size:11px;padding:0 10px;cursor:pointer;">+ موسیقی دلخواه</label>
                <input id="zfSetupAudioInput" type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/*" style="display:none;" />
              </div>
            </div>
          </div>

          <button class="zf-btn-copper" id="zfBtnStart" type="button" style="width:100%;">
            شروع ←
          </button>
        </div>
      </section>

      <!-- STAGE 2: ZHARFA STUDY ROOM -->
      <section class="zf-stage zf-room-stage hidden" id="zfStageRoom" aria-label="اتاق ژرفا">
        <header class="zf-top-islands">
          <div class="zf-top-right-slot">
            <div class="zf-island">
              <button class="zf-pill-btn" id="zfBtnExitRoom" type="button">← تنظیمات</button>
              <button class="zf-pill-btn zf-mob-rail-btn" id="zfBtnMobLib" type="button">📚 کتابخانه</button>
            </div>
          </div>

          <div class="zf-top-center-slot">
            <div class="zf-ai-island-wrap">
              <form class="zf-island zf-ai-island" id="zfAiIslandForm">
                <span class="zf-ai-sparkle" aria-hidden="true">✦</span>
                <input class="zf-ai-input" id="zfAiIslandInput" type="text" maxlength="160" autocomplete="off" placeholder="از سراج بپرس یا واژه‌ای بنویس..." />
                <button class="zf-pill-btn sky-active" type="submit" style="height:31px;padding:0 11px;font-size:11px;">ارسال</button>
                <button class="zf-pill-btn" id="zfBtnToggleLeftPanel" type="button" title="باز/بستن پنل هوش مصنوعی سراج در سمت چپ" style="height:31px;padding:0 10px;font-size:11px;">◧ پنل چپ</button>
                <button class="zf-fc-counter-pill zf-num" id="zfBtnIslandFc" type="button" title="فلش‌کارت‌ها">🗂 ۲</button>
              </form>

              <div class="zf-quick-card" id="zfQuickCard" role="region" aria-label="پاسخ سریع سراج">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <strong style="font-size:12px;color:var(--zf-sky);" id="zfQuickCardTitle">✦ پاسخ سریع سراج</strong>
                  <div style="display:inline-flex;align-items:center;gap:5px;">
                    <button class="zf-pill-btn sky-active" id="zfBtnOpenLeftFromQuick" type="button" style="height:27px;font-size:10.5px;padding:0 9px;">◧ باز کردن در پنل چپ</button>
                    <button class="zf-pill-btn zf-pill-icon" id="zfBtnCloseQuick" type="button" style="width:27px;height:27px;" aria-label="بستن">×</button>
                  </div>
                </div>
                <div id="zfQuickCardBody"></div>
              </div>
            </div>
          </div>

          <div class="zf-top-left-slot">
            <div class="zf-island">
              <span class="zf-timer-digits zf-num" id="zfRoomTimer">۲۵:۰۰</span>
              <button class="zf-t-btn" id="zfBtnPlayPause" type="button" title="شروع / مکث (Space)">⏸</button>
              <button class="zf-t-btn zf-num" id="zfBtnPlus5" type="button" title="افزودن ۵ دقیقه">+۵</button>
              <button class="zf-t-btn" id="zfBtnResetTimer" type="button" title="بازنشانی">↺</button>
              <span class="zf-v-sep" aria-hidden="true"></span>
              <div class="zf-audio-wrap">
                <button class="zf-pill-btn zf-pill-icon" id="zfBtnAudioMenu" type="button" title="تنظیمات صدا" aria-expanded="false">🔇</button>
                <div class="zf-audio-popover" id="zfAudioPopover" role="dialog" aria-label="کنترل صدا">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:var(--zf-text-3);">
                    <span>بلندی صدا</span>
                    <span class="zf-num" id="zfVolLabel">۳۵٪</span>
                  </div>
                  <input class="zf-vol-range" id="zfVolRange" type="range" min="0" max="1" step="0.05" value="0.35" aria-label="بلندی صدا" />
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;" id="zfRoomSoundGrid">
                    <button class="zf-pill-btn copper-active" data-rsound="mute" type="button" style="height:30px;font-size:11px;">🔇 بی‌صدا</button>
                    <button class="zf-pill-btn" data-rsound="rain" type="button" style="height:30px;font-size:11px;">🌧 باران آرام</button>
                    <button class="zf-pill-btn" data-rsound="brown" type="button" style="height:30px;font-size:11px;">🌊 نویز قهوه‌ای</button>
                    <button class="zf-pill-btn" data-rsound="library" type="button" style="height:30px;font-size:11px;">🏛 کتابخانه</button>
                  </div>
                  <label class="zf-pill-btn" for="zfRoomAudioInput" style="width:100%;height:34px;font-size:11px;cursor:pointer;border-style:dashed;">
                    + بارگذاری موسیقی (MP3/WAV/OGG)
                  </label>
                  <input id="zfRoomAudioInput" type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/*" style="display:none;" />
                  <div id="zfLoadedTrackRow" style="display:none;align-items:center;justify-content:space-between;gap:6px;padding:6px 10px;border-radius:12px;background:var(--zf-copper-soft);font-size:11px;color:var(--zf-copper-hi);">
                    <span id="zfLoadedTrackName" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
                    <button class="zf-t-btn" id="zfBtnToggleCustomTrack" type="button" style="height:24px;padding:0 8px;">پخش</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div class="zf-workspace" id="zfWorkspace">
          <!-- RIGHT SIDE: COMPACT FIT-CONTENT CARD -->
          <div class="zf-right-rail-wrap">
            <aside class="zf-right-rail-card" aria-label="مسیر مطالعه و کتابخانه">
              <button class="zf-pill-btn copper-active" id="zfBtnOpenLib" type="button" style="width:100%;height:38px;">
                📚 کتابخانه و PDF
              </button>
              <div class="zf-rail-queue" id="zfRailQueue"></div>
              <button class="zf-btn-copper" id="zfBtnFinish" type="button" style="width:100%;height:39px;font-size:12.5px;padding:0 12px;">
                پایان و ثبت ✓
              </button>
            </aside>
          </div>

          <!-- CENTER: PDF READER + LITERARY CANVAS -->
          <main class="zf-book-stage">
            <article class="zf-book-card" id="zfBookCard" data-surface="lapis" aria-label="پی‌دی‌اف‌خوان و بوم مطالعه">
              <div class="zf-book-header" id="zfBookHeader"></div>
              <div class="zf-book-body" id="zfBookBody"></div>
            </article>
          </main>

          <!-- LEFT SIDE: DOCKED SIRAJ AI PANEL (Same AI Engine as Main Page) -->
          <aside class="zf-asst-panel" id="zfAsstPanel" aria-label="دستیار هوش مصنوعی سراج">
            <div class="zf-asst-island-head">
              <span style="font-size:12px;font-weight:800;color:var(--zf-sky);padding-right:4px;" id="zfAsstModelTitle">✦ سراج · حکیم</span>
              <div class="zf-asst-tabs" id="zfAsstTabs" role="tablist">
                <button class="zf-asst-tab active" data-tab="chat" type="button">گفتگو</button>
                <button class="zf-asst-tab" data-tab="dict" type="button">واژه‌یاب</button>
                <button class="zf-asst-tab" data-tab="cards" type="button">فلش‌کارت</button>
              </div>
              <button class="zf-pill-btn zf-pill-icon" id="zfBtnCloseAsst" type="button" style="width:28px;height:28px;" aria-label="بستن پنل">×</button>
            </div>

            <div class="zf-asst-pane active" id="zfPane-chat">
              <div style="padding:4px 12px 6px;display:flex;gap:5px;flex-wrap:wrap;" id="zfChatQuickChips">
                <button class="zf-pill-btn" data-qchip="این صفحه را کوتاه خلاصه کن" type="button" style="height:26px;font-size:10.5px;padding:0 9px;">خلاصه این صفحه</button>
                <button class="zf-pill-btn" data-qchip="نکات مهم و واژه‌های کلیدی این بخش چیست؟" type="button" style="height:26px;font-size:10.5px;padding:0 9px;">نکات کلیدی</button>
                <button class="zf-pill-btn" data-qchip="ترجمه و تحلیل ادبی این متن را بگو" type="button" style="height:26px;font-size:10.5px;padding:0 9px;">ترجمه و تحلیل</button>
              </div>
              <div class="zf-scroll-area" id="zfChatFeed"></div>
              <form id="zfChatForm" style="padding:10px 12px;border-top:1px solid var(--zf-border);display:flex;gap:6px;">
                <input class="zf-round-input" id="zfChatInput" type="text" maxlength="220" autocomplete="off" placeholder="از سراج بپرس..." />
                <button class="zf-pill-btn sky-active" id="zfChatSubmitBtn" type="submit">ارسال</button>
              </form>
            </div>

            <div class="zf-asst-pane" id="zfPane-dict">
              <div class="zf-scroll-area">
                <form id="zfDictForm" style="display:flex;gap:6px;">
                  <input class="zf-round-input zf-ar" id="zfDictInput" type="text" maxlength="40" autocomplete="off" placeholder="جستجوی واژه..." />
                  <button class="zf-pill-btn copper-active" type="submit">بررسی</button>
                </form>
                <div id="zfDictOut"></div>
              </div>
            </div>

            <div class="zf-asst-pane" id="zfPane-cards">
              <div class="zf-scroll-area">
                <form id="zfFcAddForm" style="display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:16px;background:var(--zf-glass-inset);border:1px solid var(--zf-border);">
                  <div style="display:flex;gap:6px;">
                    <input class="zf-round-input zf-ar" id="zfFcWord" type="text" maxlength="40" placeholder="واژه عربی" required style="height:34px;" />
                    <input class="zf-round-input" id="zfFcMean" type="text" maxlength="60" placeholder="معنی فارسی" required style="height:34px;" />
                  </div>
                  <button class="zf-pill-btn copper-active" type="submit" style="height:31px;font-size:11px;">+ افزودن کارت جدید</button>
                </form>
                <div id="zfFcList" style="display:flex;flex-direction:column;gap:8px;"></div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <!-- Floating Library Drawer -->
      <aside class="zf-lib-drawer" id="zfLibDrawer" aria-label="کتابخانه">
        <div style="padding:14px 16px;border-bottom:1px solid var(--zf-border);display:flex;align-items:center;justify-content:space-between;">
          <strong style="font-size:14.5px;">📚 کتابخانه و PDF</strong>
          <button class="zf-pill-btn zf-pill-icon" id="zfBtnCloseLib" type="button" style="width:30px;height:30px;" aria-label="بستن">×</button>
        </div>
        <div class="zf-scroll-area">
          <div style="display:flex;gap:6px;">
            <label class="zf-pill-btn copper-active" for="zfDrawerFileInput" style="flex:1;height:34px;font-size:11px;cursor:pointer;">+ بارگذاری PDF / متن</label>
            <input id="zfDrawerFileInput" type="file" accept=".pdf,.txt,.md,application/pdf" style="display:none;" />
            <button class="zf-pill-btn" id="zfBtnToggleDrawerPaste" type="button" style="flex:1;height:34px;font-size:11px;">+ چسباندن متن</button>
          </div>
          <div id="zfDrawerPasteBox" style="display:none;flex-direction:column;gap:7px;padding:10px;border-radius:14px;background:var(--zf-glass-inset);border:1px solid var(--zf-border);">
            <input class="zf-round-input" id="zfDrawerPasteTitle" type="text" maxlength="60" placeholder="عنوان متن..." style="height:34px;" />
            <textarea class="zf-text-box zf-ar" id="zfDrawerPasteBody" placeholder="متن عربی را اینجا بچسبانید..." style="min-height:66px;"></textarea>
            <button class="zf-btn-copper" id="zfBtnSaveDrawerPaste" type="button" style="height:33px;font-size:11.5px;">ذخیره و باز کردن</button>
          </div>
          <div id="zfLibList" style="display:flex;flex-direction:column;gap:8px;"></div>
        </div>
      </aside>

      <!-- Hidden quick PDF input for center reader header -->
      <input id="zfHeaderPdfInput" type="file" accept=".pdf,application/pdf" style="display:none;" />

      <!-- Floating Selection Pill -->
      <div class="zf-sel-pill" id="zfSelPill" role="toolbar" aria-label="ابزار انتخاب متن">
        <button class="zf-sel-act ask" id="zfBtnSelAsk" type="button">✦ بپرس از سراج</button>
        <button class="zf-sel-act save" id="zfBtnSelSave" type="button">+ فلش‌کارت</button>
      </div>

      <!-- Report Modal -->
      <div class="zf-modal-scrim" id="zfReportModal" role="dialog" aria-modal="true" aria-label="کارنامه پایان نشست">
        <div class="zf-modal-card">
          <div style="padding:15px 18px;border-bottom:1px solid var(--zf-border);display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong style="font-size:15.5px;">کارنامهٔ پایانِ نشست ژَرفا</strong>
              <div class="zf-num" id="zfReportCodeSub" style="font-size:11px;color:var(--zf-text-3);"></div>
            </div>
            <button class="zf-pill-btn zf-pill-icon" id="zfBtnCloseRep" type="button" aria-label="بستن">×</button>
          </div>
          <div class="zf-scroll-area" id="zfReportBody"></div>
          <div style="padding:12px 16px;border-top:1px solid var(--zf-border);background:var(--zf-glass-inset);display:flex;justify-content:flex-end;gap:8px;">
            <button class="zf-pill-btn" id="zfBtnCloseRep2" type="button">بستن</button>
            <button class="zf-btn-copper" id="zfBtnDownloadPng" type="button" style="height:38px;font-size:12px;">دانلود کارنامهٔ تصویری (PNG)</button>
          </div>
        </div>
      </div>

      <div class="zf-toast" id="zfToast" role="status" aria-live="polite"></div>
    `;

    document.body.appendChild(root);
    wireEvents();
  }

  /* =======================================================================
     7. SETUP RENDERER & IMPROVED TIMER SUMMARY
     ======================================================================= */
  function renderSetup() {
    const $id = (id) => document.getElementById(id);
    const pdf = getActivePdf();
    $id('zfSetupSourceHint').textContent = pdf ? `PDF فعال: ${pdf.title}` : `متن فعال: ${getActiveBook().title}`;

    const tasks = getTodayPlannerTasks();
    const doneCnt = tasks.filter((t) => t.done).length;
    const firstUndone = tasks.find((t) => !t.done);
    $id('zfTodayStepsBadge').textContent = `${toFa(tasks.length)} گام`;
    $id('zfTodayStepsSub').textContent = tasks.length
      ? `${toFa(doneCnt)} از ${toFa(tasks.length)} گام انجام شده`
      : 'صف امروز خالی است · تمرکز آزاد ژَرفا';
    $id('zfTodayActiveStep').textContent = firstUndone
      ? `● گام فعال: ${firstUndone.title}`
      : '● آمادهٔ مطالعه و تمرکز';

    $id('zfSetupMinInput').value = String(state.durationMin);
    $id('zfTimerSlider').value = String(Math.min(120, Math.max(5, state.durationMin)));

    const endTime = new Date(Date.now() + state.durationMin * 60000);
    const endStr = `${String(endTime.getHours()).padStart(2, '0')}:${String(endTime.getMinutes()).padStart(2, '0')}`;
    $id('zfTimerEndEst').textContent = `پایان حدود ساعت ${toFa(endStr)}`;

    if (state.rhythm === 'pomodoro') {
      const cycles = Math.max(1, Math.round(state.durationMin / 25));
      $id('zfTimerRhythmPreview').textContent = `پومودورو · ${toFa(cycles)} چرخهٔ تمرکز + استراحت کوتاه`;
    } else if (state.rhythm === 'deep') {
      $id('zfTimerRhythmPreview').textContent = `تمرکز عمیق · ${toFa(state.durationMin)} دقیقه یکپارچه بدون وقفه`;
    } else {
      $id('zfTimerRhythmPreview').textContent = `زنجیره‌ای · اجرای پشت‌سرهم گام‌های برنامه در ${toFa(state.durationMin)} دقیقه`;
    }

    document.querySelectorAll('#zharfaRoot .zf-src-card[data-src]').forEach((c) => {
      c.classList.toggle('active', c.dataset.src === state.source);
    });
    $id('zfPresetMins').querySelectorAll('[data-min]').forEach((b) => {
      b.classList.toggle('copper-active', Number(b.dataset.min) === state.durationMin);
    });
    $id('zfRhythmSeg').querySelectorAll('[data-rhythm]').forEach((b) => {
      b.classList.toggle('active', b.dataset.rhythm === state.rhythm);
    });
    $id('zfSetupSoundPills').querySelectorAll('[data-sound]').forEach((b) => {
      b.classList.toggle('copper-active', b.dataset.sound === state.sound);
    });
  }

  /* =======================================================================
     8. FILE UPLOADS (PDF + TXT/MD) & LIBRARY
     ======================================================================= */
  async function handleFileUpload(file) {
    if (!file) return;
    if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
      await openPdfFile(file);
      return;
    }
    if (/\.(txt|md)$/i.test(file.name)) {
      if (file.size > 2 * 1024 * 1024) { showToast('حجم فایل متنی نباید بیشتر از ۲ مگابایت باشد.'); return; }
      const reader = new FileReader();
      reader.onload = () => saveCustomText(file.name.replace(/\.(txt|md)$/i, ''), String(reader.result || ''));
      reader.readAsText(file);
      return;
    }
    showToast('فرمت مجاز: PDF, TXT, MD');
  }

  async function openPdfFile(file) {
    if (file.size > 80 * 1024 * 1024) { showToast('حجم فایل PDF نباید بیشتر از ۸۰ مگابایت باشد.'); return; }
    const blobUrl = URL.createObjectURL(file);
    const title = file.name.replace(/\.pdf$/i, '').slice(0, 60);
    const pdfEntry = {
      id: `pdf-${Date.now()}`,
      title,
      blobUrl,
      doc: null,
      numPages: 1,
      page: 1,
      zoom: 1.15,
      tinted: true,
      fallback: false,
      pageText: ''
    };
    state.pdfItems.unshift(pdfEntry);
    state.activePdfId = pdfEntry.id;
    state.source = 'custom';
    showToast(`در حال آماده‌سازی PDF «${title}»...`);

    try {
      const pdfjsLib = await ensurePdfJs();
      const buf = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: buf }).promise;
      pdfEntry.doc = doc;
      pdfEntry.numPages = doc.numPages;
    } catch (_) {
      pdfEntry.fallback = true;
    }

    renderSetup();
    if (state.stage === 'room') {
      state.libOpen = false;
      document.getElementById('zfLibDrawer').classList.remove('open');
      renderLibrary();
      renderCenterReader();
    } else {
      showToast(`فایل PDF «${title}» آماده شد. روی «شروع ←» بزن.`);
    }
  }

  function saveCustomText(title, bodyRaw) {
    const lines = String(bodyRaw || '').split(/\n+/).map((s) => s.trim()).filter(Boolean).slice(0, 80);
    if (!lines.length) { showToast('لطفاً متن خود را وارد کن.'); return; }
    const item = {
      id: `user-${Date.now()}`,
      type: 'text',
      title: (title || 'متن شخصی من').trim().slice(0, 60),
      cefr: 'متن من',
      plain: lines,
      diac: null
    };
    savedTexts.unshift(item);
    books.unshift(item);
    saveStore('zharfa_v3_texts', savedTexts);
    state.activePdfId = null;
    state.bookId = item.id;
    state.source = 'custom';
    renderSetup();
    if (state.stage === 'room') { renderCenterReader(); renderLibrary(); }
    showToast(`متن «${item.title}» ذخیره و انتخاب شد.`);
  }

  /* =======================================================================
     9. CENTER STAGE: PDF READER + LITERARY CANVAS
     ======================================================================= */
  function renderCenterReader() {
    const head = document.getElementById('zfBookHeader');
    const body = document.getElementById('zfBookBody');
    const card = document.getElementById('zfBookCard');
    if (!head || !body || !card) return;

    card.setAttribute('data-surface', state.surface);
    clearEl(head);
    clearEl(body);

    const pdf = getActivePdf();
    if (pdf) {
      // PDF Reader Toolbar
      const pageInput = el('input', {
        type: 'number',
        className: 'zf-round-input zf-num',
        min: 1,
        max: pdf.numPages,
        value: pdf.page,
        style: { width: '48px', height: '28px', padding: '0 6px', textAlign: 'center' },
        onChange: (e) => {
          const p = Math.max(1, Math.min(pdf.numPages, Number(e.target.value) || 1));
          pdf.page = p;
          renderCenterReader();
        }
      });

      const surfaceSeg = el('div', { className: 'zf-surface-seg' },
        [['lapis', 'نیلگون شب'], ['night-paper', 'کاغذ شبانه']].map(([id, lbl]) =>
          el('button', {
            type: 'button',
            className: `zf-surface-opt${state.surface === id ? ' active' : ''}`,
            text: lbl,
            onClick: () => { state.surface = id; renderCenterReader(); }
          })
        )
      );

      head.append(
        el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
          el('strong', { style: { fontSize: '14px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, text: pdf.title }),
          el('span', { className: 'zf-badge-cefr', text: 'PDF' }),
          el('button', {
            type: 'button', className: 'zf-book-ctrl', text: '+ باز کردن PDF',
            onClick: () => document.getElementById('zfHeaderPdfInput').click()
          })
        ]),
        el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } }, [
          !pdf.fallback ? el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '4px' } }, [
            el('button', { type: 'button', className: 'zf-book-ctrl', text: '‹ قبلی', onClick: () => { if (pdf.page > 1) { pdf.page--; renderCenterReader(); } } }),
            pageInput,
            el('span', { className: 'zf-num', style: { fontSize: '11.5px', color: 'var(--zf-text-3)' }, text: `از ${toFa(pdf.numPages)}` }),
            el('button', { type: 'button', className: 'zf-book-ctrl', text: 'بعدی ›', onClick: () => { if (pdf.page < pdf.numPages) { pdf.page++; renderCenterReader(); } } })
          ]) : null,
          !pdf.fallback ? el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '3px' } }, [
            el('button', { type: 'button', className: 'zf-book-ctrl', text: '−', onClick: () => { pdf.zoom = Math.max(0.6, +(pdf.zoom - 0.15).toFixed(2)); renderCenterReader(); } }),
            el('span', { className: 'zf-num', style: { fontSize: '11px', color: 'var(--zf-text-3)', minWidth: '34px', textAlign: 'center' }, text: `${toFa(Math.round(pdf.zoom * 100))}٪` }),
            el('button', { type: 'button', className: 'zf-book-ctrl', text: '+', onClick: () => { pdf.zoom = Math.min(2.2, +(pdf.zoom + 0.15).toFixed(2)); renderCenterReader(); } })
          ]) : null,
          !pdf.fallback ? el('button', {
            type: 'button', className: `zf-book-ctrl${pdf.tinted ? ' active' : ''}`, text: 'نمای شب PDF',
            onClick: () => { pdf.tinted = !pdf.tinted; renderCenterReader(); }
          }) : null,
          surfaceSeg
        ])
      );

      if (pdf.fallback) {
        body.appendChild(el('iframe', { className: 'zf-pdf-fallback-frame', src: pdf.blobUrl, title: pdf.title }));
        return;
      }

      const viewportWrap = el('div', { className: 'zf-pdf-viewport', id: 'zfPdfViewport' },
        el('div', { style: { padding: '24px', color: 'var(--zf-text-3)', fontSize: '12.5px' }, text: 'در حال رندر صفحه PDF...' })
      );
      body.appendChild(viewportWrap);
      renderPdfPageInto(pdf, viewportWrap);
      return;
    }

    // Literary Text Mode (with prominent "+ باز کردن PDF" button)
    const b = getActiveBook();
    const surfaceSeg = el('div', { className: 'zf-surface-seg' },
      [['lapis', 'نیلگون شب'], ['night-paper', 'کاغذ شبانه']].map(([id, lbl]) =>
        el('button', {
          type: 'button',
          className: `zf-surface-opt${state.surface === id ? ' active' : ''}`,
          text: lbl,
          onClick: () => { state.surface = id; renderCenterReader(); }
        })
      )
    );

    head.append(
      el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
        el('strong', { className: 'zf-ar', style: { fontSize: '17px' }, text: state.acrab && b.titleDiac ? b.titleDiac : b.title }),
        el('span', { className: 'zf-badge-cefr', text: b.cefr }),
        el('button', {
          type: 'button', className: 'zf-book-ctrl active', text: '+ باز کردن PDF',
          onClick: () => document.getElementById('zfHeaderPdfInput').click()
        })
      ]),
      el('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } }, [
        surfaceSeg,
        el('button', {
          type: 'button', className: `zf-book-ctrl${state.acrab ? ' active' : ''}`, text: 'اعراب',
          onClick: () => { state.acrab = !state.acrab; renderCenterReader(); }
        }),
        el('button', { type: 'button', className: 'zf-book-ctrl', style: { padding: '0 9px' }, text: 'آ-', onClick: () => { state.fontSize = Math.max(18, state.fontSize - 2); renderCenterReader(); } }),
        el('button', { type: 'button', className: 'zf-book-ctrl', style: { padding: '0 9px' }, text: 'آ+', onClick: () => { state.fontSize = Math.min(34, state.fontSize + 2); renderCenterReader(); } })
      ])
    );

    const paras = state.acrab && b.diac ? b.diac : b.plain;
    const prose = el('div', { className: 'zf-arabic-prose zf-ar', lang: 'ar', id: 'zfProseRoot', style: { '--zf-ar-size': `${state.fontSize}px` } });
    paras.forEach((p) => prose.appendChild(buildLiteraryParagraph(p)));

    body.append(
      el('h1', { className: 'zf-book-title-ar zf-ar', lang: 'ar', text: state.acrab && b.titleDiac ? b.titleDiac : b.title }),
      prose
    );
  }

  async function renderPdfPageInto(pdf, container) {
    try {
      const page = await pdf.doc.getPage(pdf.page);
      const viewport = page.getViewport({ scale: pdf.zoom });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const pageWrap = el('div', { className: `zf-pdf-page-wrap${pdf.tinted ? ' pdf-tinted' : ''}`, style: { width: `${viewport.width}px`, height: `${viewport.height}px` } });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      pageWrap.appendChild(canvas);
      clearEl(container);
      container.appendChild(pageWrap);

      await page.render({ canvasContext: ctx, viewport }).promise;

      // Extract text & build selectable text overlay
      const textContent = await page.getTextContent();
      pdf.pageText = textContent.items.map((it) => it.str).join(' ');

      const textLayer = el('div', { className: 'zf-pdf-text-layer', id: 'zfProseRoot' });
      const pdfjsLib = window.pdfjsLib;
      textContent.items.forEach((item) => {
        if (!item.str || !item.str.trim()) return;
        const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
        const fontHeight = Math.hypot(tx[2], tx[3]);
        const span = document.createElement('span');
        span.textContent = item.str;
        span.style.left = `${tx[4]}px`;
        span.style.top = `${tx[5] - fontHeight}px`;
        span.style.fontSize = `${fontHeight}px`;
        textLayer.appendChild(span);
      });
      pageWrap.appendChild(textLayer);
    } catch (_) {
      clearEl(container);
      container.appendChild(el('iframe', { className: 'zf-pdf-fallback-frame', src: pdf.blobUrl, title: pdf.title }));
    }
  }

  function buildLiteraryParagraph(text) {
    const p = el('p');
    const keys = Object.keys(DICT);
    text.split(/(\s+)/).forEach((tok) => {
      const clean = tok.replace(/[\u064B-\u065F\u0670.,،؛:؟!]/g, '');
      const hit = keys.find((k) => clean === k || clean.startsWith(k) || clean.endsWith(k));
      if (hit) {
        p.appendChild(el('span', {
          className: DICT[hit].trap ? 'zf-w-trap' : 'zf-w-key',
          text: tok,
          onClick: (e) => { e.stopPropagation(); openQuickCard(hit); }
        }));
      } else {
        p.appendChild(document.createTextNode(tok));
      }
    });
    return p;
  }

  /* =======================================================================
     10. RIGHT RAIL, LIBRARY DRAWER & TIMER
     ======================================================================= */
  function renderRail() {
    const q = document.getElementById('zfRailQueue');
    if (!q) return;
    clearEl(q);

    const tasks = getTodayPlannerTasks();
    if (!tasks.length) {
      q.appendChild(el('div', { style: { padding: '8px 10px', borderRadius: '12px', background: 'var(--zf-glass-subtle)', fontSize: '11.5px', color: 'var(--zf-text-3)', textAlign: 'center' }, text: 'تمرین آزاد ژَرفا (بدون گام در صف)' }));
      return;
    }

    const firstUndone = tasks.findIndex((t) => !t.done);
    tasks.forEach((st, idx) => {
      const isAct = idx === firstUndone;
      q.appendChild(el('button', {
        type: 'button',
        className: `zf-q-step${st.done ? ' done' : ''}${isAct ? ' active' : ''}`,
        onClick: () => { toggleTodayPlannerTask(idx); renderRail(); }
      }, [
        el('span', { className: 'zf-q-dot', text: st.done ? '✓' : (isAct ? '●' : '○') }),
        el('div', { style: { display: 'flex', flexDirection: 'column', minWidth: '0', flex: '1' } }, [
          el('span', { style: { fontSize: '12px', fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textDecoration: st.done ? 'line-through' : 'none' }, text: st.title }),
          el('span', { className: 'zf-num', style: { fontSize: '10.5px', color: 'var(--zf-text-3)' }, text: `${toFa(st.minutes || st.mins || 5)} دق` })
        ])
      ]));
    });
  }

  function renderLibrary() {
    const list = document.getElementById('zfLibList');
    if (!list) return;
    clearEl(list);

    state.pdfItems.forEach((p) => {
      list.appendChild(el('button', {
        type: 'button',
        className: `zf-src-card${state.activePdfId === p.id ? ' active' : ''}`,
        style: { padding: '12px 14px', gap: '5px' },
        onClick: () => {
          state.activePdfId = p.id;
          state.libOpen = false;
          document.getElementById('zfLibDrawer').classList.remove('open');
          renderCenterReader();
          showToast(`PDF «${p.title}» باز شد.`);
        }
      }, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
          el('span', { className: 'zf-badge-cefr', text: `PDF · ${toFa(p.numPages)} ص` }),
          state.activePdfId === p.id ? el('span', { style: { fontSize: '10.5px', color: 'var(--zf-copper-hi)', fontWeight: '700' }, text: 'فعال' }) : null
        ]),
        el('strong', { style: { fontSize: '13.5px' }, text: p.title })
      ]));
    });

    books.forEach((b) => {
      list.appendChild(el('button', {
        type: 'button',
        className: `zf-src-card${!state.activePdfId && b.id === state.bookId ? ' active' : ''}`,
        style: { padding: '12px 14px', gap: '5px' },
        onClick: () => {
          state.activePdfId = null;
          state.bookId = b.id;
          state.libOpen = false;
          document.getElementById('zfLibDrawer').classList.remove('open');
          renderCenterReader();
          showToast(`متن «${b.title}» باز شد.`);
        }
      }, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
          el('span', { className: 'zf-badge-cefr', text: b.cefr }),
          !state.activePdfId && b.id === state.bookId ? el('span', { style: { fontSize: '10.5px', color: 'var(--zf-copper-hi)', fontWeight: '700' }, text: 'فعال' }) : null
        ]),
        el('strong', { className: 'zf-ar', style: { fontSize: '16px' }, text: b.title })
      ]));
    });
  }

  function startTimer() {
    clearInterval(state.timerId);
    state.running = true;
    state.timerId = setInterval(() => {
      if (state.timeLeft > 0) {
        state.timeLeft -= 1;
        state.elapsedSec += 1;
        renderTimerUI();
      } else {
        pauseTimer();
        openReportModal();
      }
    }, 1000);
    renderTimerUI();
  }

  function pauseTimer() {
    clearInterval(state.timerId);
    state.running = false;
    renderTimerUI();
  }

  function toggleTimer() { state.running ? pauseTimer() : startTimer(); }

  function renderTimerUI() {
    const rt = document.getElementById('zfRoomTimer');
    const pb = document.getElementById('zfBtnPlayPause');
    if (!rt || !pb) return;
    const mm = String(Math.floor(state.timeLeft / 60)).padStart(2, '0');
    const ss = String(state.timeLeft % 60).padStart(2, '0');
    rt.textContent = toFa(`${mm}:${ss}`);
    pb.textContent = state.running ? '⏸' : '▶';

    const aBtn = document.getElementById('zfBtnAudioMenu');
    aBtn.textContent = state.sound === 'mute' ? '🔇' : '🔊';
    aBtn.classList.toggle('copper-active', state.sound !== 'mute');

    document.getElementById('zfRoomSoundGrid').querySelectorAll('[data-rsound]').forEach((b) => {
      b.classList.toggle('copper-active', b.dataset.rsound === state.sound);
    });

    const cName = AudioEngine.getCustomName();
    if (cName) {
      document.getElementById('zfLoadedTrackRow').style.display = 'flex';
      document.getElementById('zfLoadedTrackName').textContent = `🎵 ${cName}`;
      document.getElementById('zfBtnToggleCustomTrack').textContent = state.sound === 'custom' ? 'توقف' : 'پخش';
    }
  }

  /* =======================================================================
     11. REAL SIRAJ AI: QUICK ISLAND + LEFT DOCKED PANEL + DICT + FLASHCARDS
     ======================================================================= */
  async function lookupWordDynamic(raw) {
    const w = raw.trim().replace(/[\u064B-\u065F\u0670.,،؛:؟!]/g, '');
    if (!w) return null;
    if (DICT[w]) return { w, entry: DICT[w], fromCache: false };
    if (state.dictCache[w]) return { w, entry: state.dictCache[w], fromCache: true };

    try {
      const res = await callZharfaAI(
        `واژه «${w}» را برای فارسی‌زبان در متن عربی بررسی کن. فقط JSON برگردان:\n` +
        `{"root":"جذر سه‌حرفی یا معادل","mean":"معنی دقیق فارسی","trap":true/false,"trapNote":"اگر تله فارسی‌زدگی دارد توضیح کوتاه، وگرنه خالی"}`,
        true
      );
      if (res && res.mean) {
        const entry = {
          root: String(res.root || '—'),
          mean: String(res.mean),
          trap: Boolean(res.trap),
          trapNote: res.trapNote ? String(res.trapNote) : ''
        };
        state.dictCache[w] = entry;
        saveStore('zharfa_v3_dict', state.dictCache);
        return { w, entry, fromCache: true };
      }
    } catch (_) {}
    return { w, entry: { root: '—', mean: `بررسی واژه «${w}» نیازمند اتصال به سراج است.`, trap: false }, fromCache: false };
  }

  async function openQuickCard(query) {
    const q = query.trim();
    if (!q) return;
    const card = document.getElementById('zfQuickCard');
    const body = document.getElementById('zfQuickCardBody');
    const titleEl = document.getElementById('zfQuickCardTitle');
    clearEl(body);
    card.classList.add('open');

    const isSingleWord = q.split(/\s+/).length === 1 && !/[؟?]/.test(q);
    if (isSingleWord) {
      titleEl.textContent = 'واژه‌یاب هوشمند سراج';
      body.appendChild(el('div', { style: { fontSize: '12px', color: 'var(--zf-text-3)' }, text: 'در حال بررسی واژه با سراج...' }));
      const res = await lookupWordDynamic(q);
      if (!res) return;
      const { w, entry, fromCache } = res;
      clearEl(body);
      body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '7px' } }, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' } }, [
          el('strong', { className: 'zf-ar', style: { fontSize: '22px' }, text: w }),
          el('div', { style: { display: 'inline-flex', gap: '4px' } }, [
            entry.trap ? el('span', { className: 'zf-badge-trap', text: '⚠️ تله‌ی فارسی‌زدگی' }) : null,
            fromCache ? el('span', { className: 'zf-badge-cache', text: 'کش محلی' }) : null
          ])
        ]),
        el('div', { style: { fontSize: '11.5px', color: 'var(--zf-text-3)' }, text: `ریشه: ${entry.root}` }),
        el('strong', { style: { fontSize: '13.5px', color: 'var(--zf-sky)' }, text: entry.mean }),
        entry.trapNote ? el('p', { style: { fontSize: '11.5px', color: 'var(--zf-trap-fg)', margin: '0' }, text: entry.trapNote }) : null,
        el('button', {
          type: 'button', className: 'zf-btn-copper', style: { height: '34px', fontSize: '11.5px', marginTop: '2px' },
          text: '+ افزودن به فلش‌کارت',
          onClick: () => addFlashcard(w, entry.mean, entry.root, entry.trap)
        })
      ]));
    } else {
      titleEl.textContent = `✦ پاسخ سراج (${getActiveModelName()})`;
      body.appendChild(el('div', { style: { fontSize: '12px', color: 'var(--zf-text-3)' }, text: 'سراج در حال تفکر و پاسخ...' }));
      state.messages.push({ role: 'user', text: q });
      try {
        const reply = await callZharfaAI(q, false, state.messages.slice(0, -1));
        state.messages.push({ role: 'ai', text: reply || 'پاسخی دریافت نشد.' });
        clearEl(body);
        body.appendChild(el('p', { style: { fontSize: '12.5px', lineHeight: '1.75', color: 'var(--zf-text-1)', margin: '0', whiteSpace: 'pre-wrap' }, text: reply || 'پاسخی دریافت نشد.' }));
      } catch (_) {
        const err = 'ارتباط با سرور هوش مصنوعی برقرار نشد.';
        state.messages.push({ role: 'ai', text: err });
        clearEl(body);
        body.appendChild(el('p', { style: { fontSize: '12px', color: 'var(--zf-rose)', margin: '0' }, text: err }));
      }
      if (state.asstOpen) renderAssistant();
    }
  }

  function closeQuickCard() {
    const qc = document.getElementById('zfQuickCard');
    if (qc) qc.classList.remove('open');
  }

  function setAssistant(open, tab = null) {
    state.asstOpen = open;
    if (tab) state.asstTab = tab;
    if (open) closeQuickCard();
    document.getElementById('zfWorkspace').classList.toggle('asst-open', state.asstOpen);
    document.getElementById('zfBtnToggleLeftPanel').classList.toggle('sky-active', state.asstOpen);
    renderAssistant();
  }

  function renderAssistant() {
    document.getElementById('zfAsstModelTitle').textContent = `✦ سراج · ${getActiveModelName()}`;
    document.getElementById('zfBtnIslandFc').textContent = `🗂 ${toFa(state.flashcards.length)}`;
    document.getElementById('zfAsstTabs').querySelectorAll('[data-tab]').forEach((t) => {
      t.classList.toggle('active', t.dataset.tab === state.asstTab);
    });
    ['chat', 'dict', 'cards'].forEach((id) => {
      document.getElementById(`zfPane-${id}`).classList.toggle('active', id === state.asstTab);
    });

    const feed = document.getElementById('zfChatFeed');
    clearEl(feed);
    state.messages.forEach((m) => {
      feed.appendChild(el('div', { className: `zf-bubble ${m.role}`, text: m.text }));
    });
    if (state.aiLoading) {
      feed.appendChild(el('div', { className: 'zf-bubble ai', style: { opacity: '0.7' }, text: 'سراج در حال نوشتن...' }));
    }
    feed.scrollTop = feed.scrollHeight;

    const list = document.getElementById('zfFcList');
    clearEl(list);
    state.flashcards.forEach((fc, idx) => {
      const flipped = state.flippedIdx === idx;
      const card = el('div', {
        className: `zf-fc-card${flipped ? ' flipped' : ''}`,
        onClick: (e) => {
          if (e.target.closest('button')) return;
          state.flippedIdx = flipped ? -1 : idx;
          renderAssistant();
        }
      }, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
          el('strong', { className: 'zf-ar', style: { fontSize: '20px' }, text: fc.word }),
          fc.trap ? el('span', { className: 'zf-badge-trap', text: 'تله‌ی فارسی' }) : el('span', { style: { fontSize: '10.5px', color: 'var(--zf-text-3)' }, text: fc.root || '' })
        ])
      ]);
      if (flipped) {
        card.append(
          el('strong', { style: { color: 'var(--zf-sky)', fontSize: '13px' }, text: fc.mean }),
          el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--zf-text-3)' } }, [
            el('span', { text: `ریشه: ${fc.root || '—'}` }),
            el('button', {
              type: 'button', style: { color: 'var(--zf-rose)', fontWeight: '600' }, text: 'حذف',
              onClick: () => {
                state.flashcards.splice(idx, 1);
                state.flippedIdx = -1;
                saveStore('zharfa_v3_cards', state.flashcards);
                renderAssistant();
              }
            })
          ])
        );
      }
      list.appendChild(card);
    });
  }

  async function sendChatInPanel(raw) {
    const q = String(raw || '').trim();
    if (!q || state.aiLoading) return;
    state.messages.push({ role: 'user', text: q });
    state.aiLoading = true;
    renderAssistant();
    try {
      const reply = await callZharfaAI(q, false, state.messages.slice(0, -1));
      state.messages.push({ role: 'ai', text: reply || 'پاسخی دریافت نشد.' });
    } catch (_) {
      state.messages.push({ role: 'ai', text: 'خطا در برقراری ارتباط با هوش مصنوعی سراج.' });
    } finally {
      state.aiLoading = false;
      renderAssistant();
    }
  }

  async function renderDictTab(raw) {
    const out = document.getElementById('zfDictOut');
    clearEl(out);
    out.appendChild(el('div', { style: { fontSize: '12px', color: 'var(--zf-text-3)', padding: '8px' }, text: 'در حال بررسی واژه با سراج...' }));
    const res = await lookupWordDynamic(raw);
    if (!res) return;
    const { w, entry, fromCache } = res;
    document.getElementById('zfDictInput').value = w;
    clearEl(out);
    out.appendChild(el('div', { className: 'zf-dict-card' }, [
      el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' } }, [
        el('strong', { className: 'zf-ar', style: { fontSize: '22px' }, text: w }),
        el('div', { style: { display: 'inline-flex', gap: '4px' } }, [
          entry.trap ? el('span', { className: 'zf-badge-trap', text: '⚠️ تله‌ی فارسی‌زدگی' }) : null,
          fromCache ? el('span', { className: 'zf-badge-cache', text: 'کش محلی' }) : null
        ])
      ]),
      el('div', { style: { fontSize: '11.5px', color: 'var(--zf-text-3)' }, text: `ریشه: ${entry.root}` }),
      el('strong', { style: { fontSize: '13.5px', color: 'var(--zf-sky)' }, text: entry.mean }),
      entry.trapNote ? el('p', { style: { fontSize: '11.5px', color: 'var(--zf-trap-fg)', margin: '0' }, text: entry.trapNote }) : null,
      el('button', {
        type: 'button', className: 'zf-btn-copper', style: { height: '33px', fontSize: '11.5px' },
        text: '+ افزودن به فلش‌کارت',
        onClick: () => addFlashcard(w, entry.mean, entry.root, entry.trap)
      })
    ]));
  }

  function addFlashcard(word, mean, root = '—', trap = false) {
    const clean = word.trim().slice(0, 40);
    if (!clean) return;
    if (!state.flashcards.some((f) => f.word === clean)) {
      state.flashcards.unshift({ word: clean, mean: mean.trim().slice(0, 70), root, trap: Boolean(trap) });
      saveStore('zharfa_v3_cards', state.flashcards);
    }
    renderAssistant();
    showToast(`«${clean}» به فلش‌کارت اضافه شد.`);
  }

  /* =======================================================================
     12. SELECTION PILL & REPORT MODAL
     ======================================================================= */
  function showSelPill(text, rect) {
    state.selectedText = text.trim();
    const pill = document.getElementById('zfSelPill');
    pill.classList.add('open');
    const pw = pill.offsetWidth || 210;
    const ph = pill.offsetHeight || 40;
    pill.style.left = `${Math.max(12, Math.min(window.innerWidth - pw - 12, rect.left + rect.width / 2 - pw / 2))}px`;
    pill.style.top = `${Math.max(82, rect.top - ph - 8)}px`;
  }
  function hideSelPill() {
    const p = document.getElementById('zfSelPill');
    if (p) p.classList.remove('open');
  }

  function openReportModal() {
    pauseTimer();
    hideSelPill();
    const pdf = getActivePdf();
    const docTitle = pdf ? pdf.title : getActiveBook().title;
    const mins = Math.max(1, Math.round(state.elapsedSec / 60));
    const tasks = getTodayPlannerTasks();
    const doneSteps = tasks.filter((s) => s.done).length;
    document.getElementById('zfReportCodeSub').textContent = `کد پیگیری: ${state.trackingCode} · آمادهٔ ارسال برای استاد`;

    const body = document.getElementById('zfReportBody');
    clearEl(body);
    body.append(
      el('div', { style: { padding: '13px 15px', borderRadius: '16px', background: 'var(--zf-glass-inset)', border: '1px solid var(--zf-border)', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px' } }, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between' } }, [
          el('span', { style: { color: 'var(--zf-text-3)' }, text: 'منبع مطالعه:' }),
          el('strong', { text: docTitle })
        ]),
        el('div', { style: { display: 'flex', justifyContent: 'space-between' } }, [
          el('span', { style: { color: 'var(--zf-text-3)' }, text: 'مدت و گام‌های تکمیل‌شده:' }),
          el('strong', { className: 'zf-num', style: { color: 'var(--zf-copper-hi)' }, text: `${toFa(mins)} دقیقه · ${toFa(doneSteps)} از ${toFa(tasks.length || 0)} گام` })
        ])
      ]),
      el('div', { style: { padding: '12px 14px', borderRadius: '16px', background: 'var(--zf-copper-soft)', border: '1px solid var(--zf-copper-border)', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '6px' } }, [
        el('strong', { style: { color: 'var(--zf-copper-hi)' }, text: `مرور سریع ${toFa(state.flashcards.length)} فلش‌کارت این نشست:` }),
        el('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, state.flashcards.slice(0, 4).map((f) =>
          el('span', { className: 'zf-pill-btn zf-ar', style: { height: '27px', fontSize: '12px' }, text: `${f.word} : ${f.mean}` })
        ))
      ])
    );
    document.getElementById('zfReportModal').classList.add('open');
  }

  function downloadReportPng() {
    const scale = 2, w = 880, h = 500;
    const canvas = document.createElement('canvas');
    canvas.width = w * scale; canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0D1C47'); grad.addColorStop(1, '#060E24');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(217, 160, 91, 0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(22, 22, w - 44, h - 44, 24); ctx.stroke();

    ctx.direction = 'rtl'; ctx.textAlign = 'right';
    ctx.fillStyle = '#E8B878'; ctx.font = 'bold 20px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText('◉ ژَرفا — کارنامهٔ پایانِ نشستِ سراج', w - 48, 72);

    const pdf = getActivePdf();
    const docTitle = pdf ? pdf.title : getActiveBook().title;
    ctx.fillStyle = '#F2EFE9'; ctx.font = 'bold 25px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText(docTitle, w - 48, 118);

    const mins = Math.max(1, Math.round(state.elapsedSec / 60));
    const tasks = getTodayPlannerTasks();
    const doneSteps = tasks.filter((s) => s.done).length;
    ctx.fillStyle = '#9AA8C7'; ctx.font = '15px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText(`مدت: ${toFa(mins)} دقیقه  |  گام‌ها: ${toFa(doneSteps)} از ${toFa(tasks.length)}  |  کد: ${state.trackingCode}`, w - 48, 156);

    [['مدت تمرکز', `${toFa(mins)} دقیقه`], ['ریتم نشست', state.rhythm === 'pomodoro' ? 'پومودورو' : (state.rhythm === 'deep' ? 'عمیق' : 'زنجیره‌ای')], ['فلش‌کارت‌ها', toFa(state.flashcards.length)]].forEach(([lbl, val], i) => {
      const bx = w - 48 - i * 265 - 246;
      ctx.fillStyle = 'rgba(148, 179, 255, 0.06)';
      ctx.beginPath(); ctx.roundRect(bx, 196, 246, 92, 16); ctx.fill();
      ctx.strokeStyle = 'rgba(148, 179, 255, 0.18)'; ctx.stroke();
      ctx.fillStyle = '#9AA8C7'; ctx.font = '14px Vazirmatn, Tahoma, sans-serif';
      ctx.fillText(lbl, bx + 226, 230);
      ctx.fillStyle = '#E8B878'; ctx.font = 'bold 24px Vazirmatn, Tahoma, sans-serif';
      ctx.fillText(val, bx + 226, 268);
    });

    const todayStr = new Date().toLocaleDateString('fa-IR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    ctx.fillStyle = '#9AA8C7'; ctx.font = '14px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText(`هوشواره سراج · استودیو داهپت (Studio Dahept) · ${todayStr}`, w - 48, 446);

    const link = document.createElement('a');
    link.download = `siraj-zharfa-${state.trackingCode}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('کارنامهٔ تصویری (PNG) دانلود شد.');
  }

  /* =======================================================================
     13. LIFECYCLE & EVENT WIRING
     ======================================================================= */
  function enterRoom() {
    state.stage = 'room';
    state.timeLeft = state.durationMin * 60;
    document.getElementById('zfStageSetup').classList.add('hidden');
    document.getElementById('zfStageRoom').classList.remove('hidden');
    startTimer();
    renderTimerUI();
    renderRail();
    renderLibrary();
    renderCenterReader();
    renderAssistant();
  }

  function exitToSetup() {
    pauseTimer();
    state.libOpen = false;
    document.getElementById('zfLibDrawer').classList.remove('open');
    closeQuickCard();
    state.stage = 'setup';
    document.getElementById('zfStageRoom').classList.add('hidden');
    document.getElementById('zfStageSetup').classList.remove('hidden');
    renderSetup();
  }

  function closeZharfaApp() {
    pauseTimer();
    AudioEngine.stopAll();
    state.open = false;
    state.stage = 'setup';
    const root = document.getElementById('zharfaRoot');
    if (root) root.classList.remove('open');
  }

  function wireEvents() {
    const $id = (id) => document.getElementById(id);
    const clampMin = (v) => Math.max(5, Math.min(120, Number(v) || 25));

    $id('zfBtnCloseSetup').addEventListener('click', closeZharfaApp);

    document.querySelectorAll('#zharfaRoot .zf-src-card[data-src]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('label') || e.target.closest('input')) return;
        state.source = card.dataset.src;
        renderSetup();
      });
    });

    $id('zfSetupFileInput').addEventListener('change', (e) => { handleFileUpload(e.target.files[0]); e.target.value = ''; });
    $id('zfDrawerFileInput').addEventListener('change', (e) => { handleFileUpload(e.target.files[0]); e.target.value = ''; });
    $id('zfHeaderPdfInput').addEventListener('change', (e) => { handleFileUpload(e.target.files[0]); e.target.value = ''; });

    $id('zfBtnToggleSetupPaste').addEventListener('click', () => { const b = $id('zfSetupPasteBox'); b.style.display = b.style.display === 'none' ? 'flex' : 'none'; });
    $id('zfBtnCancelSetupPaste').addEventListener('click', () => { $id('zfSetupPasteBox').style.display = 'none'; });
    $id('zfBtnSaveSetupPaste').addEventListener('click', () => {
      saveCustomText($id('zfSetupPasteTitle').value, $id('zfSetupPasteBody').value);
      $id('zfSetupPasteTitle').value = ''; $id('zfSetupPasteBody').value = '';
      $id('zfSetupPasteBox').style.display = 'none';
    });

    $id('zfPresetMins').addEventListener('click', (e) => { const b = e.target.closest('[data-min]'); if (b) { state.durationMin = clampMin(b.dataset.min); renderSetup(); } });
    document.querySelectorAll('#zharfaRoot [data-delta]').forEach((b) => { b.addEventListener('click', () => { state.durationMin = clampMin(state.durationMin + Number(b.dataset.delta)); renderSetup(); }); });
    $id('zfSetupMinInput').addEventListener('change', (e) => { state.durationMin = clampMin(e.target.value); renderSetup(); });
    $id('zfTimerSlider').addEventListener('input', (e) => { state.durationMin = clampMin(e.target.value); renderSetup(); });

    $id('zfRhythmSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-rhythm]'); if (b) { state.rhythm = b.dataset.rhythm; renderSetup(); } });
    $id('zfSetupSoundPills').addEventListener('click', (e) => { const b = e.target.closest('[data-sound]'); if (b) { state.sound = b.dataset.sound; AudioEngine.setMode(state.sound); renderSetup(); } });
    $id('zfSetupAudioInput').addEventListener('change', (e) => {
      const name = AudioEngine.loadLocalFile(e.target.files[0]);
      if (name) { state.sound = 'custom'; renderSetup(); showToast(`موسیقی «${name}» پخش شد.`); }
      e.target.value = '';
    });

    $id('zfBtnStart').addEventListener('click', enterRoom);
    $id('zfBtnExitRoom').addEventListener('click', exitToSetup);
    $id('zfBtnMobLib').addEventListener('click', () => { state.libOpen = !state.libOpen; $id('zfLibDrawer').classList.toggle('open', state.libOpen); });

    // Top Center AI Island & Left Panel Toggle
    $id('zfAiIslandForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $id('zfAiIslandInput').value.trim();
      if (!val) return;
      openQuickCard(val);
      $id('zfAiIslandInput').value = '';
    });
    $id('zfBtnToggleLeftPanel').addEventListener('click', () => setAssistant(!state.asstOpen, state.asstTab));
    $id('zfBtnIslandFc').addEventListener('click', () => setAssistant(true, 'cards'));
    $id('zfBtnOpenLeftFromQuick').addEventListener('click', () => setAssistant(true, 'chat'));
    $id('zfBtnCloseQuick').addEventListener('click', closeQuickCard);

    // Timer & Audio Popover
    $id('zfBtnPlayPause').addEventListener('click', toggleTimer);
    $id('zfBtnPlus5').addEventListener('click', () => { state.timeLeft += 5 * 60; renderTimerUI(); showToast('۵ دقیقه اضافه شد.'); });
    $id('zfBtnResetTimer').addEventListener('click', () => { pauseTimer(); state.timeLeft = state.durationMin * 60; renderTimerUI(); });

    $id('zfBtnAudioMenu').addEventListener('click', (e) => {
      e.stopPropagation();
      const open = $id('zfAudioPopover').classList.toggle('open');
      $id('zfBtnAudioMenu').setAttribute('aria-expanded', String(open));
    });
    $id('zfRoomSoundGrid').addEventListener('click', (e) => { const b = e.target.closest('[data-rsound]'); if (b) { state.sound = b.dataset.rsound; AudioEngine.setMode(state.sound); renderTimerUI(); } });
    $id('zfVolRange').addEventListener('input', (e) => { AudioEngine.setVolume(e.target.value); $id('zfVolLabel').textContent = `${toFa(Math.round(Number(e.target.value) * 100))}٪`; });
    $id('zfRoomAudioInput').addEventListener('change', (e) => {
      const name = AudioEngine.loadLocalFile(e.target.files[0]);
      if (name) { state.sound = 'custom'; renderTimerUI(); showToast(`موسیقی «${name}» پخش شد.`); }
      e.target.value = '';
    });
    $id('zfBtnToggleCustomTrack').addEventListener('click', () => {
      const playing = AudioEngine.toggleCustom();
      state.sound = playing ? 'custom' : 'mute';
      renderTimerUI();
    });

    // Library Drawer & Finish
    $id('zfBtnOpenLib').addEventListener('click', () => { state.libOpen = !state.libOpen; $id('zfLibDrawer').classList.toggle('open', state.libOpen); });
    $id('zfBtnCloseLib').addEventListener('click', () => { state.libOpen = false; $id('zfLibDrawer').classList.remove('open'); });
    $id('zfBtnToggleDrawerPaste').addEventListener('click', () => { const b = $id('zfDrawerPasteBox'); b.style.display = b.style.display === 'none' ? 'flex' : 'none'; });
    $id('zfBtnSaveDrawerPaste').addEventListener('click', () => {
      saveCustomText($id('zfDrawerPasteTitle').value, $id('zfDrawerPasteBody').value);
      $id('zfDrawerPasteTitle').value = ''; $id('zfDrawerPasteBody').value = '';
      $id('zfDrawerPasteBox').style.display = 'none';
    });
    $id('zfBtnFinish').addEventListener('click', openReportModal);

    // Selection Pill
    document.addEventListener('mouseup', () => {
      if (!state.open || state.stage !== 'room') return;
      const prose = document.getElementById('zfProseRoot');
      if (!prose) return;
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) return;
      const txt = sel.toString().trim();
      if (txt.length >= 2 && prose.contains(sel.anchorNode)) {
        showSelPill(txt, sel.getRangeAt(0).getBoundingClientRect());
      }
    });
    $id('zfBtnSelAsk').addEventListener('click', () => { const w = state.selectedText; hideSelPill(); openQuickCard(w); });
    $id('zfBtnSelSave').addEventListener('click', async () => {
      const w = state.selectedText; hideSelPill();
      const res = await lookupWordDynamic(w);
      if (res) addFlashcard(res.w, res.entry.mean, res.entry.root, res.entry.trap);
    });

    // Left AI Panel
    $id('zfBtnCloseAsst').addEventListener('click', () => setAssistant(false));
    $id('zfAsstTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { state.asstTab = b.dataset.tab; renderAssistant(); } });
    $id('zfChatQuickChips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-qchip]');
      if (b) sendChatInPanel(b.dataset.qchip);
    });
    $id('zfChatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $id('zfChatInput').value;
      $id('zfChatInput').value = '';
      sendChatInPanel(q);
    });
    $id('zfDictForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if ($id('zfDictInput').value.trim()) renderDictTab($id('zfDictInput').value);
    });
    $id('zfFcAddForm').addEventListener('submit', (e) => {
      e.preventDefault();
      addFlashcard($id('zfFcWord').value, $id('zfFcMean').value, 'دستی', false);
      $id('zfFcWord').value = ''; $id('zfFcMean').value = '';
    });

    // Report Modal
    const closeRep = () => $id('zfReportModal').classList.remove('open');
    $id('zfBtnCloseRep').addEventListener('click', closeRep);
    $id('zfBtnCloseRep2').addEventListener('click', closeRep);
    $id('zfReportModal').addEventListener('click', (e) => { if (e.target === $id('zfReportModal')) closeRep(); });
    $id('zfBtnDownloadPng').addEventListener('click', downloadReportPng);

    // Outside click & Keyboard
    document.addEventListener('click', (e) => {
      if (!state.open) return;
      if (!e.target.closest('#zharfaRoot .zf-audio-wrap')) $id('zfAudioPopover').classList.remove('open');
      if (!e.target.closest('#zfSelPill') && !e.target.closest('.zf-w-key') && !e.target.closest('.zf-w-trap')) hideSelPill();
    });
    document.addEventListener('keydown', (e) => {
      if (!state.open) return;
      const inField = ['INPUT', 'TEXTAREA'].includes((e.target.tagName || '').toUpperCase());
      if (e.key === 'Escape') {
        hideSelPill(); closeQuickCard(); closeRep();
        $id('zfAudioPopover').classList.remove('open');
        if (state.libOpen) { state.libOpen = false; $id('zfLibDrawer').classList.remove('open'); }
      } else if (e.code === 'Space' && state.stage === 'room' && !inField) {
        e.preventDefault();
        toggleTimer();
      }
    });
  }

  /* =======================================================================
     14. EXPORT PUBLIC API (Replaces __openStudy cleanly)
     ======================================================================= */
  window.__openZharfa = function () {
    buildDomIfNeeded();
    state.open = true;
    state.stage = 'setup';
    const root = document.getElementById('zharfaRoot');
    document.getElementById('zfStageSetup').classList.remove('hidden');
    document.getElementById('zfStageRoom').classList.add('hidden');
    root.classList.add('open');
    renderSetup();
  };

  window.__openStudy = window.__openZharfa;
  window.__openZharfaPdf = async function (book) {
    if (!book || !book.data) return false;
    window.__openZharfa();
    try {
      const response = await fetch(book.data);
      const blob = await response.blob();
      const file = new File([blob], book.name || 'کتاب.pdf', { type: 'application/pdf' });
      await openPdfFile(file);
      return true;
    } catch (_) {
      showToast('باز کردن فایل PDF ناموفق بود.');
      return false;
    }
  };
})();
