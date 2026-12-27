/* ═══════════════════════════════════════════════════════════════
   SIRAJ TAVAN (توان) & HAM-SOKHAN (هم‌سخن) — UI, Skills & Transcript
   • Mounts SerajOrb (اخترکِ نورِ سراج) into #hsAvatarWrap
   • Manages 5-Skill Hub, Status Pill, Transcript Panel & Dropdowns
   ═══════════════════════════════════════════════════════════════ */
(function () {
    const VOICE_OPTIONS = [
        { id: 'Aoede', name: 'مهتاب', vibe: 'گرم و صمیمی', sample: 'سلام، من مهتاب هستم؛ صدای گرم گفتگوی شما با سراج.' },
        { id: 'Puck', name: 'سهراب', vibe: 'پرانرژی و زنده', sample: 'درود! من سهراب هستم، پرانرژی و آماده هم‌صحبتی با شما.' },
        { id: 'Kore', name: 'نگار', vibe: 'آرام و متین', sample: 'سلام، من نگار هستم؛ آرام، دقیق و همراه شما در یادگیری.' },
        { id: 'Orus', name: 'دارا', vibe: 'رسا و استوار', sample: 'سلام! من دارا هستم، با بیان رسا در کنار شما.' },
        { id: 'Fenrir', name: 'کیوان', vibe: 'جدی و بم', sample: 'درود بر شما؛ من کیوان هستم برای گفتگویی عمیق و روشن.' },
        { id: 'Zephyr', name: 'نسیم', vibe: 'روشن و ملایم', sample: 'سلام! من نسیم هستم، با لحنی ملایم و دوستانه.' },
        { id: 'Charon', name: 'آرش', vibe: 'آگاه و شمرده', sample: 'سلام، من آرش هستم؛ شمرده، علمی و همراه پرسش‌های شما.' },
        { id: 'Leda', name: 'یاس', vibe: 'جوان و شاداب', sample: 'سلام! من یاس هستم، با لحنی صمیمی و شاداب در کنار تو.' }
    ];

    const MODEL_OPTIONS = [
        { id: 'gemini-3.8-live', name: 'پایدار و طبیعی', vibe: 'گفتگوی روان و کم‌تأخیر' },
        { id: 'gemini-3.8-live-extended-thinking', name: 'تأمل عمیق', vibe: 'تحلیل چندلایه قبل از پاسخ' },
        { id: 'gemini-2.5-flash-native-audio-preview-12-2025', name: 'نسخه کلاسیک ۲.۵', vibe: 'مدل جایگزین پایدار' }
    ];

    const SKILL_OPTIONS = [
        { id: 'speaking', name: 'مکالمه', sub: 'گفتگوی زنده هم‌سخن', icon: '<path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>' },
        { id: 'listening', name: 'شنیدار (پژواک)', sub: 'تقویت درک شنیداری عربی', icon: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>' },
        { id: 'reading', name: 'خواندن', sub: 'روان‌خوانی و درک متون', icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>' },
        { id: 'writing', name: 'نوشتن', sub: 'نگارش، املاء و جمله‌سازی', icon: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>' },
        { id: 'vocabulary', name: 'واژگان', sub: 'گنجینه واژگان و مرور هوشمند', icon: '<rect x="3" y="4" width="18" height="14" rx="3"/><path d="M7 9h10M7 13h6M8 21h8"/>' }
    ];

    function normalizeLiveModel(m) {
        if (!m || m === 'gemini-3.1-flash-live-preview') return 'gemini-3.8-live';
        return m;
    }

    const state = {
        rendered: false,
        activeSkill: 'speaking',
        connected: false,
        connecting: false,
        reconnecting: false,
        setupComplete: false,
        userStopped: false,
        muted: false,
        talkMode: localStorage.getItem('siraj_live_talk_mode') || 'tap', // 'tap' | 'hold'
        holding: false,
        pendingHoldFlush: false,
        pttActivityOpen: false,
        pttAudioFrames: 0,
        pttMaxRms: 0,
        pttHoldStartAt: 0,
        pttHoldTicker: null,
        endHoldTimer: null,
        thinkingWatchdog: null,
        pointerActiveId: null,
        voice: localStorage.getItem('siraj_live_voice') || 'Aoede',
        model: normalizeLiveModel(localStorage.getItem('siraj_live_model')),
        charMode: 'idle',
        ws: null,
        resumeHandle: '',
        reconnectTries: 0,
        reconnectTimer: null,
        micStream: null,
        micCtx: null,
        micSource: null,
        micProc: null,
        micSilentGain: null,
        playCtx: null,
        gainNode: null,
        compressorNode: null,
        analyser: null,
        freqData: null,
        nextPlayTime: 0,
        activeSources: new Set(),
        transcriptTurns: [],
        pendingHoldQueue: [],
        thinkingTimer: null,
        vadSpeechActive: false,
        vadLastSpeechAt: 0,
        greetingPlaying: false,
        greetingSafetyTimer: null,
        postSpeakEchoGuardUntil: 0,
        contextUnlocked: false,
        testingVoice: false,
        testAudioEl: null,
        testAudioUrl: '',
        meterRafId: 0
    };

    function $(id) { return document.getElementById(id); }

    function mapModeToOrbState(mode) {
        if (
            mode === 'listening' || mode === 'thinking' || mode === 'speaking' ||
            mode === 'success' || mode === 'sad' || mode === 'scared' ||
            mode === 'hurt' || mode === 'tickle' || mode === 'laugh'
        ) {
            return mode;
        }
        if (mode === 'reconnecting') return 'thinking';
        if (mode === 'error') return 'sad';
        return 'idle';
    }

    function syncPrefToSettings(key, val) {
        try {
            if (typeof window.settings === 'object' && window.settings) {
                window.settings[key] = val;
                if (typeof window.saveSettings === 'function') window.saveSettings();
            }
            if (typeof window.settingsDraft === 'object' && window.settingsDraft) {
                window.settingsDraft[key] = val;
            }
        } catch (_) {}
    }

    function setCharMode(mode, statusMsg) {
        state.charMode = mode || 'idle';
        const stage = $('hsStage');
        const dot = $('hsStatusDot');
        const stTxt = $('hsStatusText');
        if (stage) stage.setAttribute('data-state', state.charMode);
        if (dot) dot.setAttribute('data-state', state.charMode);
        if (stTxt && statusMsg) stTxt.textContent = statusMsg;
        if (window.SerajOrb && typeof window.SerajOrb.setState === 'function') {
            window.SerajOrb.setState(mapModeToOrbState(state.charMode));
        }
    }

    function updateNavLiveIndicator() {
        const navBtn = document.querySelector('.bottom-nav-btn[data-view="live"]');
        if (!navBtn) return;
        const active = !!(state.connected || state.connecting || state.reconnecting);
        navBtn.classList.toggle('live-running', active);
        let dot = navBtn.querySelector('.hs-nav-live-dot');
        if (active && !dot) {
            dot = document.createElement('span');
            dot.className = 'hs-nav-live-dot';
            navBtn.appendChild(dot);
        } else if (!active && dot) {
            dot.remove();
        }
    }

    function updateControlsUI() {
        const primaryBtn = $('hsConnectBtn');
        const primaryLbl = $('hsConnectLabel');
        const secBtn = $('hsMuteBtn');
        const secLbl = $('hsMuteLabel');
        const modeBtn = $('hsTalkModeBtn');
        const modeLbl = $('hsTalkModeLabel');
        const testBtn = $('hsVoiceTestBtn');

        if (modeBtn && modeLbl) {
            modeBtn.classList.toggle('hold-active', state.talkMode === 'hold');
            const mobileLbl = window.matchMedia && window.matchMedia('(max-width: 900px)').matches;
            if (mobileLbl) modeLbl.textContent = state.talkMode === 'hold' ? 'نگه‌داری' : 'کلیکی';
            else modeLbl.textContent = state.talkMode === 'hold' ? 'شیوه: نگهداشتنی (Push-to-Talk)' : 'شیوه: کلیکی (گفتگوی پیوسته)';
        }

        if (primaryBtn && primaryLbl) {
            primaryBtn.classList.toggle('connected', state.talkMode === 'tap' && state.connected);
            primaryBtn.classList.toggle('ptt-holding', state.talkMode === 'hold' && state.holding);
            primaryBtn.disabled = (state.connecting || state.reconnecting) && state.talkMode === 'tap';
            const isMobileUi = window.matchMedia && window.matchMedia('(max-width: 900px)').matches;

            if (state.talkMode === 'hold') {
                if (state.reconnecting) primaryLbl.textContent = 'در حال اتصال مجدد...';
                else if (state.holding) {
                    if (state.connecting || !state.setupComplete) {
                        primaryLbl.textContent = isMobileUi ? 'در حال وصل... نگه دار' : 'در حال وصل — همین‌طور نگه دار...';
                    } else {
                        const secs = Math.max(0, Math.floor((Date.now() - (state.pttHoldStartAt || Date.now())) / 1000));
                        const faSec = String(secs).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
                        primaryLbl.textContent = isMobileUi
                            ? ('در حال ضبط (' + faSec + 'ث)')
                            : ('در حال ضبط (' + faSec + ' ثانیه) — برای ارسال رها کن');
                    }
                } else {
                    primaryLbl.textContent = isMobileUi
                        ? 'نگه دار و صحبت کن'
                        : (state.connected ? 'نگه دار و صحبت کن (یا Space)' : 'اتصال و شروع صحبت (نگه دار)');
                }
            } else {
                if (state.reconnecting) primaryLbl.textContent = 'در حال اتصال مجدد...';
                else if (state.connecting) primaryLbl.textContent = 'در حال برقراری...';
                else primaryLbl.textContent = state.connected ? 'پایان هم‌صحبتی' : 'شروع هم‌صحبتی';
            }
        }

        if (secBtn && secLbl) {
            const isMobileUi = window.matchMedia && window.matchMedia('(max-width: 900px)').matches;
            if (state.talkMode === 'hold') {
                secBtn.disabled = !state.connected && !state.connecting && !state.reconnecting;
                secBtn.classList.toggle('muted', false);
                secLbl.textContent = (state.connected || state.connecting)
                    ? (isMobileUi ? 'قطع' : 'قطع اتصال')
                    : (isMobileUi ? 'میکروفون' : 'میکروفون آماده');
            } else {
                secBtn.disabled = !state.connected;
                secBtn.classList.toggle('muted', state.muted);
                secLbl.textContent = state.muted
                    ? (isMobileUi ? 'بی‌صدا' : 'میکروفون بسته')
                    : (isMobileUi ? 'میکروفون' : 'میکروفون باز');
            }
        }

        const vObj = VOICE_OPTIONS.find(v => v.id === state.voice) || VOICE_OPTIONS[0];
        const mObj = MODEL_OPTIONS.find(m => m.id === state.model) || MODEL_OPTIONS[0];
        const vVal = $('hsVoiceVal');
        const mVal = $('hsModelVal');
        if (vVal) vVal.textContent = vObj.name;
        if (mVal) mVal.textContent = mObj.name;
        document.querySelectorAll('#hsVoiceDD .hs-dd-opt').forEach(o => {
            o.classList.toggle('active', o.dataset.value === state.voice);
        });
        document.querySelectorAll('#hsModelDD .hs-dd-opt').forEach(o => {
            o.classList.toggle('active', o.dataset.value === state.model);
        });
        if (testBtn) {
            testBtn.classList.toggle('playing', state.testingVoice);
            const tLbl = testBtn.querySelector('span');
            if (tLbl) tLbl.textContent = state.testingVoice ? 'در حال پخش...' : 'تست صدا';
        }

        updateNavLiveIndicator();

        // Sync talk-mode pills inside mobile Settings bottom sheet
        document.querySelectorAll('[data-tm-talkmode]').forEach(function (btn) {
            btn.classList.toggle('active', btn.getAttribute('data-tm-talkmode') === state.talkMode);
        });
    }

    function closeAllLiveDropdowns(exceptId) {
        document.querySelectorAll('.hs-dd.open').forEach(el => {
            if (!exceptId || el.id !== exceptId) el.classList.remove('open');
        });
    }

    function renderTranscriptIntoPanel(isNewTurn) {
        const box = $('hsTranscriptBox');
        if (!box) return;
        if (!state.transcriptTurns.length) {
            box.innerHTML = '<div class="hs-transcript-empty">متن گفتگوی زنده اینجا ظاهر می‌شود.<br>در حالت «کلیکی» پیوسته صحبت کن یا در حالت «نگهداشتنی» هنگام صحبت دکمه را نگه دار.</div>';
            updateMobileHsCaptionAndCount(false);
            return;
        }
        box.innerHTML = '';
        state.transcriptTurns.forEach(function (t) {
            const turnEl = document.createElement('div');
            turnEl.className = 'hs-turn ' + (t.role === 'user' ? 'user' : 'bot');
            const label = document.createElement('span');
            label.className = 'hs-turn-who';
            label.textContent = t.role === 'user' ? 'شما' : 'سراج';
            const txt = document.createElement('div');
            txt.className = 'hs-turn-txt';
            txt.textContent = t.text;
            turnEl.appendChild(label);
            turnEl.appendChild(txt);
            box.appendChild(turnEl);
        });
        box.scrollTop = box.scrollHeight;
        updateMobileHsCaptionAndCount(!!isNewTurn);
    }

    /* ── Live streaming caption controller (mobile subtitle feel) ── */
    const captionStream = {
        role: '',
        fullText: '',
        pageStart: 0,
        shownLen: 0,
        timer: null,
        fading: false,
        PAGE_MAX: 105
    };

    function clearCaptionTimer() {
        if (captionStream.timer) {
            clearTimeout(captionStream.timer);
            captionStream.timer = null;
        }
    }

    function setCaptionCursor(active) {
        const box = $('tmHsCaptionBox');
        if (box) box.classList.toggle('is-streaming', !!active);
    }

    function findWordBreakBack(str, idx) {
        const sp = str.lastIndexOf(' ', idx);
        return sp > captionStream.pageStart + 16 ? sp + 1 : idx;
    }

    function stepCaptionStream() {
        captionStream.timer = null;
        const txtEl = $('tmHsCaptionTxt');
        const whoEl = $('tmHsCaptionWho');
        if (!txtEl || captionStream.fading) return;

        if (!captionStream.fullText) {
            if (whoEl) whoEl.textContent = 'سراج';
            txtEl.textContent = 'آماده هم‌صحبتی هستم! برای شروع صحبت، دکمه‌ی پایین را بزن.';
            setCaptionCursor(false);
            return;
        }

        if (whoEl) whoEl.textContent = captionStream.role === 'user' ? 'شما' : 'سراج';

        const visibleTotal = captionStream.fullText.length - captionStream.pageStart;
        const currentlyShown = captionStream.shownLen - captionStream.pageStart;

        // If the current page is getting long and more text exists, fade out gently and flip to fresh text
        if (currentlyShown >= captionStream.PAGE_MAX && captionStream.shownLen < captionStream.fullText.length) {
            captionStream.fading = true;
            txtEl.classList.add('is-fading');
            captionStream.timer = setTimeout(function () {
                const nextStart = findWordBreakBack(captionStream.fullText, captionStream.shownLen);
                captionStream.pageStart = nextStart;
                captionStream.shownLen = Math.max(captionStream.shownLen, nextStart);
                txtEl.textContent = captionStream.fullText.slice(captionStream.pageStart, captionStream.shownLen);
                txtEl.classList.remove('is-fading');
                captionStream.fading = false;
                stepCaptionStream();
            }, 220);
            return;
        }

        if (captionStream.shownLen < captionStream.fullText.length) {
            const behind = captionStream.fullText.length - captionStream.shownLen;
            // Pace bot speech caption against the live Web Audio playback queue (nextPlayTime - currentTime)
            let delay = 22;
            let step = 1;
            if (captionStream.role === 'bot' && state.playCtx && Number.isFinite(state.nextPlayTime)) {
                const remainMs = Math.max(0, (state.nextPlayTime - state.playCtx.currentTime) * 1000);
                if (remainMs > 180) {
                    // Spread remaining characters across the queued audio duration for natural sync
                    const targetDelay = remainMs / Math.max(1, behind);
                    delay = Math.max(42, Math.min(98, Math.round(targetDelay)));
                    step = 1;
                } else {
                    // Audio is almost done; gently catch up so caption finishes right with the voice
                    delay = behind > 18 ? 16 : 28;
                    step = behind > 28 ? 2 : 1;
                }
            } else {
                // User transcription: keep crisp and responsive
                step = behind > 24 ? 3 : (behind > 10 ? 2 : 1);
                delay = behind > 16 ? 14 : 24;
            }
            captionStream.shownLen = Math.min(captionStream.fullText.length, captionStream.shownLen + step);
            txtEl.textContent = captionStream.fullText.slice(captionStream.pageStart, captionStream.shownLen);
            setCaptionCursor(true);
            captionStream.timer = setTimeout(stepCaptionStream, delay);
        } else {
            // Caught up with incoming stream; keep visible text crisp
            if (visibleTotal >= 0) {
                txtEl.textContent = captionStream.fullText.slice(captionStream.pageStart);
            }
            setCaptionCursor(state.charMode === 'speaking');
        }
    }

    function updateMobileHsCaptionAndCount(isNewTurn) {
        const cntEl = $('tmHsChatCount');
        if (cntEl) {
            cntEl.textContent = String(state.transcriptTurns.length).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
        }
        const txtEl = $('tmHsCaptionTxt');
        const last = state.transcriptTurns[state.transcriptTurns.length - 1];
        if (!last || !last.text) {
            clearCaptionTimer();
            captionStream.role = '';
            captionStream.fullText = '';
            captionStream.pageStart = 0;
            captionStream.shownLen = 0;
            captionStream.fading = false;
            if (txtEl) txtEl.classList.remove('is-fading');
            stepCaptionStream();
            return;
        }

        const roleChanged = captionStream.role !== last.role;
        const textReset = isNewTurn || roleChanged || !last.text.startsWith(captionStream.fullText.slice(0, Math.min(8, captionStream.fullText.length)));

        if (textReset) {
            clearCaptionTimer();
            captionStream.role = last.role;
            captionStream.fullText = last.text;
            captionStream.pageStart = 0;
            captionStream.shownLen = 0;
            captionStream.fading = false;
            if (txtEl && txtEl.textContent && txtEl.textContent.trim().length > 0 && captionStream.role) {
                captionStream.fading = true;
                txtEl.classList.add('is-fading');
                captionStream.timer = setTimeout(function () {
                    txtEl.textContent = '';
                    txtEl.classList.remove('is-fading');
                    captionStream.fading = false;
                    stepCaptionStream();
                }, 190);
            } else {
                stepCaptionStream();
            }
            return;
        }

        captionStream.fullText = last.text;
        if (!captionStream.timer && !captionStream.fading) {
            stepCaptionStream();
        }
    }

    function appendTranscript(role, chunk) {
        if (!chunk) return;
        const last = state.transcriptTurns[state.transcriptTurns.length - 1];
        let isNewTurn = false;
        if (last && last.role === role && !last.closed) {
            last.text += chunk;
        } else {
            if (last) last.closed = true;
            state.transcriptTurns.push({ role: role === 'user' ? 'user' : 'bot', text: chunk, closed: false });
            if (state.transcriptTurns.length > 60) state.transcriptTurns.shift();
            isNewTurn = true;
        }
        renderTranscriptIntoPanel(isNewTurn);
    }

    function closeTranscriptTurn(role) {
        const last = state.transcriptTurns[state.transcriptTurns.length - 1];
        if (last && (!role || last.role === role)) last.closed = true;
    }

    function bindOrbInteractions() {
        const wrap = $('hsAvatarWrap');
        const stage = $('hsStage');
        if (!wrap || !window.SerajOrb) return;

        window.SerajOrb.mount(wrap, {
            gazeTarget: stage || wrap,
            initialState: mapModeToOrbState(state.charMode),
            onAutoIdle: function () {
                if (state.charMode === 'success') {
                    setCharMode('idle', 'آماده هم‌صحبتی زنده با سراج');
                }
            }
        });

        if (wrap.dataset.boundInteractive === '1') return;
        wrap.dataset.boundInteractive = '1';
        wrap.addEventListener('click', function () {
            const actions = window.__SirajTavan && window.__SirajTavan.actions;
            if (actions && typeof actions.ensurePlayCtxUnlocked === 'function') {
                actions.ensurePlayCtxUnlocked(true);
            }
        });
    }

    function bindTalkButtonEvents() {
        const btn = $('hsConnectBtn');
        if (!btn || btn.dataset.boundTalk === '1') return;
        btn.dataset.boundTalk = '1';

        const getActions = () => (window.__SirajTavan && window.__SirajTavan.actions) || {};

        btn.addEventListener('contextmenu', function (e) {
            if (state.talkMode === 'hold') e.preventDefault();
        });
        btn.addEventListener('pointerdown', function (e) {
            if (state.talkMode !== 'hold') return;
            if (e.button && e.button !== 0) return;
            e.preventDefault();
            state.pointerActiveId = e.pointerId;
            try { btn.setPointerCapture(e.pointerId); } catch (_) {}
            const a = getActions();
            if (a.beginHoldSpeak) a.beginHoldSpeak();
        });
        const onRel = function (e) {
            if (state.talkMode !== 'hold') return;
            if (e.type === 'pointercancel' && state.connecting && !state.micStream) return;
            if (e && e.pointerId !== undefined && state.pointerActiveId !== null && e.pointerId !== state.pointerActiveId) return;
            state.pointerActiveId = null;
            const a = getActions();
            if (a.endHoldSpeak) a.endHoldSpeak();
        };
        btn.addEventListener('pointerup', onRel);
        btn.addEventListener('pointercancel', onRel);
        btn.addEventListener('lostpointercapture', function () {
            if (state.talkMode === 'hold' && state.holding && !(state.connecting && !state.micStream)) {
                state.pointerActiveId = null;
                const a = getActions();
                if (a.endHoldSpeak) a.endHoldSpeak();
            }
        });
        window.addEventListener('blur', function () {
            if (state.holding && !(state.connecting && !state.micStream)) {
                const a = getActions();
                if (a.endHoldSpeak) a.endHoldSpeak();
            }
        });
        btn.addEventListener('click', function (e) {
            if (state.talkMode === 'tap') window.toggleLiveConnection();
            else e.preventDefault();
        });
    }

    function renderLivePage() {
        const container = $('view-live');
        if (!container) return;
        if (state.rendered && $('hsStage')) {
            state.voice = localStorage.getItem('siraj_live_voice') || state.voice || 'Aoede';
            state.model = normalizeLiveModel(localStorage.getItem('siraj_live_model') || state.model);
            state.talkMode = localStorage.getItem('siraj_live_talk_mode') || state.talkMode || 'tap';
            updateControlsUI();
            if (window.SerajOrb && typeof window.SerajOrb.resume === 'function') {
                window.SerajOrb.resume();
            }
            if (typeof window.__tmOnLiveRender === 'function') window.__tmOnLiveRender();
            return;
        }
        state.rendered = true;

        const vObj = VOICE_OPTIONS.find(v => v.id === state.voice) || VOICE_OPTIONS[0];
        const mObj = MODEL_OPTIONS.find(m => m.id === state.model) || MODEL_OPTIONS[0];

        const voiceOptsHtml = VOICE_OPTIONS.map(v =>
            '<button type="button" class="hs-dd-opt' + (state.voice === v.id ? ' active' : '') + '" data-value="' + v.id + '" onclick="window.__pickLiveVoice(\'' + v.id + '\', event)">' +
                '<span>' + v.name + '</span><span class="hs-dd-opt-sub">' + v.vibe + '</span>' +
            '</button>'
        ).join('');

        const modelOptsHtml = MODEL_OPTIONS.map(m =>
            '<button type="button" class="hs-dd-opt' + (state.model === m.id ? ' active' : '') + '" data-value="' + m.id + '" onclick="window.__pickLiveModel(\'' + m.id + '\', event)">' +
                '<span>' + m.name + '</span><span class="hs-dd-opt-sub">' + m.vibe + '</span>' +
            '</button>'
        ).join('');

        container.innerHTML =
            '<div class="hamsokhan-page hamsokhan-solo hs-hub-wrap">' +
                '<div class="tm-hub" id="tmHub" aria-label="پنل توان"></div>' +
                '<div class="hs-skills-viewport">' +
                    '<div class="hs-skill-pane hs-skill-speaking' + (state.activeSkill === 'speaking' ? ' active' : '') + '" id="hsSkillPane-speaking" data-skill="speaking">' +
                '<div class="tm-mobile-backbar">' +
                    '<button type="button" class="tm-back-btn" onclick="window.__tmBackToHub && window.__tmBackToHub()" aria-label="بازگشت به مهارت‌ها" title="بازگشت به مهارت‌ها">' +
                        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>' +
                    '</button>' +
                    '<strong class="tm-backbar-title">هم‌سخن</strong>' +
                '</div>' +
                '<div class="hs-stage" id="hsStage" data-state="idle">' +
                    '<div class="hs-stage-aura" aria-hidden="true"></div>' +
                    '<div class="hs-top-bar">' +
                        '<div class="hs-status-pill">' +
                            '<span class="hs-status-dot" id="hsStatusDot" data-state="idle"></span>' +
                            '<span id="hsStatusText">آماده هم‌صحبتی زنده با سراج</span>' +
                        '</div>' +
                        '<button type="button" class="hs-talkmode-btn" id="hsTalkModeBtn" onclick="window.__toggleLiveTalkMode()" title="تغییر شیوه صحبت">' +
                            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>' +
                            '<span id="hsTalkModeLabel">شیوه: کلیکی (گفتگوی پیوسته)</span>' +
                        '</button>' +
                    '</div>' +

                    '<div class="hs-avatar-wrap" id="hsAvatarWrap" aria-label="اخترک نور سراج"></div>' +

                    '<div class="tm-hs-caption-wrap" id="tmHsCaptionWrap">' +
                        '<div class="tm-hs-caption-box" id="tmHsCaptionBox">' +
                            '<div class="tm-hs-caption-head">' +
                                '<span class="tm-hs-caption-who" id="tmHsCaptionWho">سراج</span>' +
                                '<button type="button" class="tm-hs-caption-eye" id="tmHsCaptionToggle" onclick="window.__tmToggleHsCaption && window.__tmToggleHsCaption()" title="مخفی کردن متن" aria-label="مخفی کردن متن">' +
                                    '<svg class="tm-hs-ico-hide" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>' +
                                    '<svg class="tm-hs-ico-show" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>' +
                                '</button>' +
                            '</div>' +
                            '<div class="tm-hs-caption-txt" id="tmHsCaptionTxt">آماده هم‌صحبتی هستم! برای شروع صحبت، دکمه‌ی پایین را بزن.</div>' +
                        '</div>' +
                        '<button type="button" class="tm-hs-caption-reveal" onclick="window.__tmToggleHsCaption && window.__tmToggleHsCaption()">' +
                            '<svg class="tm-hs-ico" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>' +
                            '<span>نمایش متن</span>' +
                        '</button>' +
                    '</div>' +

                    '<div class="hs-studio-dock">' +
                        '<button type="button" class="hs-ctrl-btn primary tm-hs-fab-talk" id="hsConnectBtn" aria-label="شروع هم‌صحبتی">' +
                            '<svg class="hs-conn-ico-wave" viewBox="0 0 24 24"><line x1="4" y1="10" x2="4" y2="14"/><line x1="8" y1="7" x2="8" y2="17"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="16" y1="7" x2="16" y2="17"/><line x1="20" y1="10" x2="20" y2="14"/></svg>' +
                            '<svg class="hs-conn-ico-phone" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
                            '<span id="hsConnectLabel">شروع هم‌صحبتی</span>' +
                        '</button>' +
                        '<div class="hs-controls-row">' +
                            '<button type="button" class="hs-ctrl-btn mute" id="hsMuteBtn" onclick="window.__handleSecondaryLiveBtn()" disabled title="میکروفون / قطع اتصال">' +
                                '<svg viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/></svg>' +
                                '<span id="hsMuteLabel">میکروفون باز</span>' +
                            '</button>' +
                            '<button type="button" class="tm-hs-sec-btn tm-hs-chat-trigger" data-tm-hs-sheet="chat" title="متن و دستیار">' +
                                '<svg class="tm-hs-ico" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
                                '<span>متن و دستیار</span>' +
                                '<span class="tm-hs-count-pill" id="tmHsChatCount">۰</span>' +
                            '</button>' +
                            '<button type="button" class="tm-hs-sec-btn tm-hs-settings-trigger" data-tm-hs-sheet="settings" title="صدا و مدل">' +
                                '<svg class="tm-hs-ico" viewBox="0 0 24 24"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>' +
                                '<span>صدا و مدل</span>' +
                            '</button>' +
                        '</div>' +

                        '<div class="hs-config-pills hs-config-redesigned" id="hsConfigPills">' +
                            '<div class="tm-hs-sheet-handle" aria-hidden="true"></div>' +
                            '<div class="tm-hs-sheet-head">' +
                                '<strong class="tm-hs-sheet-title"><svg class="tm-hs-ico" viewBox="0 0 24 24"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg><span>تنظیمات صدا و مدل گفتگو</span></strong>' +
                                '<button type="button" class="tm-hs-sheet-close" onclick="window.__tmCloseHsSheet && window.__tmCloseHsSheet()">بستن</button>' +
                            '</div>' +
                            '<div class="tm-hs-mode-group">' +
                                '<span class="tm-hs-mode-lbl">شیوه صحبت:</span>' +
                                '<div class="tm-hs-mode-pills">' +
                                    '<button type="button" class="tm-hs-mode-pill' + (state.talkMode === 'tap' ? ' active' : '') + '" data-tm-talkmode="tap" onclick="window.__tmSetTalkMode && window.__tmSetTalkMode(\'tap\')">کلیکی (پیوسته)</button>' +
                                    '<button type="button" class="tm-hs-mode-pill' + (state.talkMode === 'hold' ? ' active' : '') + '" data-tm-talkmode="hold" onclick="window.__tmSetTalkMode && window.__tmSetTalkMode(\'hold\')">نگه‌داشتنی (PTT)</button>' +
                                '</div>' +
                            '</div>' +
                            '<div class="hs-dd-with-test">' +
                                '<div class="hs-dd" id="hsVoiceDD">' +
                                    '<button type="button" class="hs-dd-trigger" onclick="window.__toggleLiveDD(\'hsVoiceDD\', event)">' +
                                        '<span class="hs-dd-lbl">گوینده:</span>' +
                                        '<span class="hs-dd-val" id="hsVoiceVal">' + vObj.name + '</span>' +
                                        '<svg class="hs-dd-caret" viewBox="0 0 24 24"><path d="m18 15-6-6-6 6"/></svg>' +
                                    '</button>' +
                                    '<div class="hs-dd-panel">' + voiceOptsHtml + '</div>' +
                                '</div>' +
                                '<button type="button" class="hs-voice-test-btn" id="hsVoiceTestBtn" onclick="window.testLiveVoice()" title="شنیدن نمونه صدای گوینده">' +
                                    '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>' +
                                    '<span>تست صدا</span>' +
                                '</button>' +
                            '</div>' +
                            '<div class="hs-dd" id="hsModelDD">' +
                                '<button type="button" class="hs-dd-trigger" onclick="window.__toggleLiveDD(\'hsModelDD\', event)">' +
                                    '<span class="hs-dd-lbl">هوش گفتگو:</span>' +
                                    '<span class="hs-dd-val" id="hsModelVal">' + mObj.name + '</span>' +
                                    '<svg class="hs-dd-caret" viewBox="0 0 24 24"><path d="m18 15-6-6-6 6"/></svg>' +
                                '</button>' +
                                '<div class="hs-dd-panel">' + modelOptsHtml + '</div>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
                '<div class="hs-speaking-chat glass-panel" id="hsSpeakingChat">' +
                    '<div class="tm-hs-sheet-handle" aria-hidden="true"></div>' +
                    '<div class="hs-transcript-head">' +
                        '<span class="tm-hs-sheet-title"><svg class="tm-hs-ico" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>متن و دستیار کمکی هم‌سخن</span></span>' +
                        '<div class="hs-transcript-head-actions">' +
                            '<button type="button" class="hs-clear-btn" onclick="clearLiveTranscript()">پاک کردن</button>' +
                            '<button type="button" class="tm-hs-sheet-close" onclick="window.__tmCloseHsSheet && window.__tmCloseHsSheet()">بستن</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="hs-transcript-box" id="hsTranscriptBox"></div>' +
                    '<form class="hs-text-nudge" onsubmit="event.preventDefault();sendLiveTextHint()">' +
                        '<input type="text" id="hsTextHintInput" placeholder="پیام یا سؤال کمکی حین گفتگو..." autocomplete="off">' +
                        '<button type="submit" title="ارسال به گفتگو">ارسال</button>' +
                    '</form>' +
                '</div>' +
                    '</div>' +
                    SKILL_OPTIONS.filter(sk => sk.id !== 'speaking').map(sk =>
                        '<div class="hs-skill-pane' + (state.activeSkill === sk.id ? ' active' : '') + '" id="hsSkillPane-' + sk.id + '" data-skill="' + sk.id + '">' +
                            '<div class="hs-skill-scaffold">' +
                                '<div class="hs-scaffold-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + sk.icon + '</svg></div>' +
                                '<h3 class="hs-scaffold-title">مهارت ' + sk.name + '</h3>' +
                                '<p class="hs-scaffold-sub">' + sk.sub + '</p>' +
                                '<div class="hs-scaffold-badge">بخش توان — آماده افزودن تمرین‌ها</div>' +
                                '<button type="button" class="hs-scaffold-back" onclick="(window.__tmScaffoldBack ? window.__tmScaffoldBack() : window.__switchLiveSkill(\'speaking\'))">بازگشت به مهارت‌ها</button>' +
                            '</div>' +
                        '</div>'
                    ).join('') +
                '</div>' +
                '<div class="tm-vakav" id="tmVakav" aria-label="واکاو"></div>' +
            '</div>';

        renderTranscriptIntoPanel();
        bindTalkButtonEvents();
        bindOrbInteractions();
        updateControlsUI();
        const listenPane = $('hsSkillPane-listening');
        if (listenPane && typeof window.__mountPezhvakPane === 'function') {
            window.__mountPezhvakPane(listenPane);
        }
        if (typeof window.__tmOnLiveRender === 'function') window.__tmOnLiveRender();
    }

    document.addEventListener('click', function (e) {
        if (!e.target.closest('.hs-dd')) closeAllLiveDropdowns();
    });

    window.__SirajTavan = {
        VOICE_OPTIONS: VOICE_OPTIONS,
        MODEL_OPTIONS: MODEL_OPTIONS,
        SKILL_OPTIONS: SKILL_OPTIONS,
        normalizeLiveModel: normalizeLiveModel,
        state: state,
        $: $,
        actions: {},
        setCharMode: setCharMode,
        syncPrefToSettings: syncPrefToSettings,
        updateControlsUI: updateControlsUI,
        updateNavLiveIndicator: updateNavLiveIndicator,
        closeAllLiveDropdowns: closeAllLiveDropdowns,
        renderTranscriptIntoPanel: renderTranscriptIntoPanel,
        appendTranscript: appendTranscript,
        closeTranscriptTurn: closeTranscriptTurn
    };

    window.__LIVE_VOICE_OPTIONS = VOICE_OPTIONS;
    window.__LIVE_MODEL_OPTIONS = MODEL_OPTIONS;
    window.__LIVE_SKILL_OPTIONS = SKILL_OPTIONS;
    window.__getLiveSkillState = function () { return { activeSkill: state.activeSkill, talkMode: state.talkMode }; };
    window.renderLivePage = renderLivePage;
    window.openLiveVoiceCall = function () {
        if (typeof window.switchView === 'function') window.switchView('live');
    };
    function renderTavanSkillPanel(mountEl) {
        if (!mountEl) return;
        mountEl.innerHTML =
            '<div class="hs-panel-skill-tabs" role="tablist" aria-label="پنج رکن مهارت یادگیری زبان در توان">' +
                SKILL_OPTIONS.map(sk =>
                    '<button type="button" class="hs-panel-skill-btn' + (state.activeSkill === sk.id ? ' active' : '') + '" data-skill="' + sk.id + '" onclick="window.__switchLiveSkill(\'' + sk.id + '\')">' +
                        '<span class="hs-psb-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + sk.icon + '</svg></span>' +
                        '<span class="hs-psb-meta"><b>' + sk.name + '</b><small>' + sk.sub + '</small></span>' +
                    '</button>'
                ).join('') +
            '</div>';
    }
    window.__renderTavanSkillPanel = renderTavanSkillPanel;
    window.__mountLiveRightPanel = function (mountEl) {
        if (!mountEl) return;
        const isDesktop = !window.matchMedia || window.matchMedia('(min-width: 901px)').matches;
        if (isDesktop && state.activeSkill === 'listening' && typeof window.__mountPezhvakRightPanel === 'function') {
            window.__mountPezhvakRightPanel(mountEl, { animate: false });
            return;
        }
        renderTavanSkillPanel(mountEl);
    };
    window.__switchLiveSkill = function (skillId) {
        if (!SKILL_OPTIONS.some(s => s.id === skillId)) return;
        const prevSkill = state.activeSkill;
        state.activeSkill = skillId;
        document.querySelectorAll('.hs-panel-skill-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.skill === skillId);
        });
        document.querySelectorAll('.hs-skill-pane').forEach(p => {
            p.classList.toggle('active', p.dataset.skill === skillId);
        });
        const isDesktop = !window.matchMedia || window.matchMedia('(min-width: 901px)').matches;
        if (skillId === 'listening' && isDesktop) {
            const listenPane = $('hsSkillPane-listening');
            if (listenPane && typeof window.__mountPezhvakPane === 'function') {
                window.__mountPezhvakPane(listenPane);
            }
            const pc = $('panelContent');
            if (pc && typeof window.__mountPezhvakRightPanel === 'function') {
                window.__mountPezhvakRightPanel(pc, { animate: prevSkill !== 'listening' });
            }
        } else if (prevSkill === 'listening' || (typeof window.__isPezhvakRightPanelOpen === 'function' && window.__isPezhvakRightPanelOpen())) {
            if (typeof window.__pezhvakOnDeactivate === 'function') {
                window.__pezhvakOnDeactivate();
            }
            if (isDesktop && typeof window.__isPezhvakRightPanelOpen === 'function' && window.__isPezhvakRightPanelOpen() && typeof window.__exitPezhvakRightPanel === 'function') {
                window.__exitPezhvakRightPanel();
            }
        }
    };
    window.__toggleLiveDD = function (ddId, ev) {
        if (ev) ev.stopPropagation();
        const dd = $(ddId);
        if (!dd) return;
        const wasOpen = dd.classList.contains('open');
        closeAllLiveDropdowns(ddId);
        dd.classList.toggle('open', !wasOpen);
    };
    window.__pickLiveVoice = function (v, ev) {
        if (ev) ev.stopPropagation();
        closeAllLiveDropdowns();
        if (typeof window.__setLiveVoicePref === 'function') window.__setLiveVoicePref(v);
    };
    window.__pickLiveModel = function (m, ev) {
        if (ev) ev.stopPropagation();
        closeAllLiveDropdowns();
        if (typeof window.__setLiveModelPref === 'function') window.__setLiveModelPref(m);
    };
    window.clearLiveTranscript = function () {
        state.transcriptTurns = [];
        renderTranscriptIntoPanel();
    };
})();
