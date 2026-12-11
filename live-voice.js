/* ═══════════════════════════════════════════════════════════════
   SIRAJ HAM-SOKHAN (هم‌سخن) — Calm Minimal 3D Voice Studio
   • Verified Native Audio Models & All 8 Persian-Named Voices
   • Real Manual VAD (activityStart / activityEnd) for Hold-to-Talk
   • Gain-Boosted Compressor Output + Session Resumption Auto-Reconnect
   • Side-Panel Transcript Mount + Voice Sample Test Mode
   • Calm Minimal 3D Robot: Idle, Listening (ear), Speaking (hands+lips),
     Thinking (chin+gaze up), and Reconnecting/Switching Pose
   ═══════════════════════════════════════════════════════════════ */
(function () {
    const WORKER_BASE = 'https://siraj-proxy.hamedansarifar.workers.dev';
    const LIVE_WS_BASE = 'wss://siraj-proxy.hamedansarifar.workers.dev/live/ws';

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

    function normalizeLiveModel(m) {
        if (!m || m === 'gemini-3.1-flash-live-preview') return 'gemini-3.8-live';
        return m;
    }

    const SKILL_OPTIONS = [
        { id: 'speaking', name: 'مکالمه', sub: 'گفتگوی زنده هم‌سخن', icon: '<path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>' },
        { id: 'listening', name: 'شنیدن', sub: 'تقویت درک شنیداری عربی', icon: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>' },
        { id: 'reading', name: 'خواندن', sub: 'روان‌خوانی و درک متون', icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>' },
        { id: 'writing', name: 'نوشتن', sub: 'نگارش، املاء و جمله‌سازی', icon: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>' },
        { id: 'vocabulary', name: 'واژگان', sub: 'گنجینه واژگان و مرور هوشمند', icon: '<rect x="3" y="4" width="18" height="14" rx="3"/><path d="M7 9h10M7 13h6M8 21h8"/>' }
    ];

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
        charMode: 'idle', // 'idle' | 'listening' | 'thinking' | 'speaking' | 'reconnecting' | 'muted' | 'error'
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
        mouthOpenSmooth: 0,
        hoverX: 0,
        hoverY: 0,
        happyBurstUntil: 0,
        rafId: 0,
        rig: {
            headX: 0, headY: 0, headRot: 0, headScale: 1,
            gazeX: 0, gazeY: 0,
            rHandX: 206, rHandY: 186, rHandRot: 12,
            lHandX: 74, lHandY: 186, lHandRot: -12,
            browShiftL: 0, browShiftR: 0
        }
    };

    function $(id) { return document.getElementById(id); }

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
        const svg = $('hsAvatarSvg');
        if (stage) stage.setAttribute('data-state', state.charMode);
        if (dot) dot.setAttribute('data-state', state.charMode);
        if (svg) svg.setAttribute('data-state', state.charMode);
        if (stTxt && statusMsg) stTxt.textContent = statusMsg;
    }

    function updateNavLiveIndicator() {
        const navBtn = document.querySelector('.bottom-nav-btn[data-view="live"]');
        if (!navBtn) return;
        const active = !!(state.connected || state.connecting || state.reconnecting);
        navBtn.classList.toggle('live-running', active);
        // Never use ::after (reserved for nav label!); use dedicated child element .hs-nav-live-dot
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
            modeLbl.textContent = state.talkMode === 'hold' ? 'شیوه: نگهداشتنی (Push-to-Talk)' : 'شیوه: کلیکی (گفتگوی پیوسته)';
        }

        if (primaryBtn && primaryLbl) {
            primaryBtn.classList.toggle('connected', state.talkMode === 'tap' && state.connected);
            primaryBtn.classList.toggle('ptt-holding', state.talkMode === 'hold' && state.holding);
            primaryBtn.disabled = (state.connecting || state.reconnecting) && state.talkMode === 'tap';

            if (state.talkMode === 'hold') {
                if (state.reconnecting) primaryLbl.textContent = 'در حال اتصال مجدد...';
                else if (state.holding) {
                    if (state.connecting || !state.setupComplete) {
                        primaryLbl.textContent = 'در حال وصل — همین‌طور نگه دار...';
                    } else {
                        const secs = Math.max(0, Math.floor((Date.now() - (state.pttHoldStartAt || Date.now())) / 1000));
                        const faSec = String(secs).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
                        primaryLbl.textContent = 'در حال ضبط (' + faSec + ' ثانیه) — برای ارسال رها کن';
                    }
                } else {
                    primaryLbl.textContent = state.connected ? 'نگه دار و صحبت کن (یا Space)' : 'اتصال و شروع صحبت (نگه دار)';
                }
            } else {
                if (state.reconnecting) primaryLbl.textContent = 'در حال اتصال مجدد...';
                else if (state.connecting) primaryLbl.textContent = 'در حال برقراری...';
                else primaryLbl.textContent = state.connected ? 'پایان هم‌صحبتی' : 'شروع هم‌صحبتی';
            }
        }

        if (secBtn && secLbl) {
            if (state.talkMode === 'hold') {
                secBtn.disabled = !state.connected && !state.connecting && !state.reconnecting;
                secBtn.classList.toggle('muted', false);
                secLbl.textContent = (state.connected || state.connecting) ? 'قطع اتصال' : 'میکروفون آماده';
            } else {
                secBtn.disabled = !state.connected;
                secBtn.classList.toggle('muted', state.muted);
                secLbl.textContent = state.muted ? 'میکروفون بسته' : 'میکروفون باز';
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
    }

    function closeAllLiveDropdowns(exceptId) {
        document.querySelectorAll('.hs-dd.open').forEach(el => {
            if (!exceptId || el.id !== exceptId) el.classList.remove('open');
        });
    }

    /* ═══ RIGHT-PANEL TRANSCRIPT RENDERER (چت کمکی در پنل سمت راست) ═══ */
    function renderTranscriptIntoPanel() {
        const box = $('hsTranscriptBox');
        if (!box) return;
        if (!state.transcriptTurns.length) {
            box.innerHTML = '<div class="hs-transcript-empty">متن گفتگوی زنده اینجا ظاهر می‌شود.<br>در حالت «کلیکی» پیوسته صحبت کن یا در حالت «نگهداشتنی» هنگام صحبت دکمه را نگه دار.</div>';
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
    }

    function appendTranscript(role, chunk) {
        if (!chunk) return;
        const last = state.transcriptTurns[state.transcriptTurns.length - 1];
        if (last && last.role === role && !last.closed) {
            last.text += chunk;
        } else {
            if (last) last.closed = true;
            state.transcriptTurns.push({ role: role === 'user' ? 'user' : 'bot', text: chunk, closed: false });
            if (state.transcriptTurns.length > 60) state.transcriptTurns.shift();
        }
        renderTranscriptIntoPanel();
    }
    function closeTranscriptTurn(role) {
        const last = state.transcriptTurns[state.transcriptTurns.length - 1];
        if (last && (!role || last.role === role)) last.closed = true;
    }

    window.__mountLiveRightPanel = function (mountEl) {
        if (!mountEl) return;
        mountEl.innerHTML =
            '<div class="hs-panel-chat-wrap">' +
                '<div class="hs-transcript-head">' +
                    '<span>متن و دستیار کمکی هم‌سخن</span>' +
                    '<button type="button" class="hs-clear-btn" onclick="clearLiveTranscript()">پاک کردن</button>' +
                '</div>' +
                '<div class="hs-transcript-box" id="hsTranscriptBox"></div>' +
                '<form class="hs-text-nudge" onsubmit="event.preventDefault();sendLiveTextHint()">' +
                    '<input type="text" id="hsTextHintInput" placeholder="پیام یا سؤال کمکی حین گفتگو..." autocomplete="off">' +
                    '<button type="submit" title="ارسال به گفتگو">ارسال</button>' +
                '</form>' +
            '</div>';
        renderTranscriptIntoPanel();
    };

    /* ═══ BUILD SPACIOUS MAIN STAGE (#view-live) — DEDICATED TO ROBOT + VOICE CONTROLS ═══ */
    function renderLivePage() {
        const container = $('view-live');
        if (!container) return;
        if (state.rendered && $('hsStage')) {
            state.voice = localStorage.getItem('siraj_live_voice') || state.voice || 'Aoede';
            state.model = normalizeLiveModel(localStorage.getItem('siraj_live_model') || state.model);
            state.talkMode = localStorage.getItem('siraj_live_talk_mode') || state.talkMode || 'tap';
            updateControlsUI();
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

        const skillTabsHtml = SKILL_OPTIONS.map(sk =>
            '<button type="button" class="hs-skill-tab' + (state.activeSkill === sk.id ? ' active' : '') + '" data-skill="' + sk.id + '" onclick="window.__switchLiveSkill(\'' + sk.id + '\')">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + sk.icon + '</svg>' +
                '<span>' + sk.name + '</span>' +
            '</button>'
        ).join('');

        const placeholdersHtml = SKILL_OPTIONS.filter(sk => sk.id !== 'speaking').map(sk =>
            '<div class="hs-skill-pane' + (state.activeSkill === sk.id ? ' active' : '') + '" id="hsSkillPane-' + sk.id + '" data-skill="' + sk.id + '">' +
                '<div class="hs-skill-scaffold">' +
                    '<div class="hs-scaffold-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + sk.icon + '</svg></div>' +
                    '<h3 class="hs-scaffold-title">مهارت ' + sk.name + '</h3>' +
                    '<p class="hs-scaffold-sub">' + sk.sub + '</p>' +
                    '<div class="hs-scaffold-badge">بخش توان — آماده افزودن تمرین‌ها</div>' +
                    '<button type="button" class="hs-scaffold-back" onclick="window.__switchLiveSkill(\'speaking\')">بازگشت به مکالمه (هم‌سخن)</button>' +
                '</div>' +
            '</div>'
        ).join('');

        container.innerHTML =
            '<div class="hamsokhan-page hamsokhan-solo hs-hub-wrap">' +
                '<div class="hs-skills-bar" id="hsSkillBar" role="tablist" aria-label="پنج رکن مهارت یادگیری زبان در توان">' +
                    '<div class="hs-skill-slider" id="hsSkillSlider"></div>' +
                    skillTabsHtml +
                '</div>' +
                '<div class="hs-skills-viewport">' +
                    '<div class="hs-skill-pane hs-skill-speaking' + (state.activeSkill === 'speaking' ? ' active' : '') + '" id="hsSkillPane-speaking" data-skill="speaking">' +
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

                    '<div class="hs-avatar-wrap" id="hsAvatarWrap" title="روی ربات هم‌سخن بزن!">' +
                        '<svg class="hs-avatar-svg" id="hsAvatarSvg" data-state="idle" viewBox="0 0 280 280" fill="none" aria-label="ربات هم‌سخن سراج">' +
                            '<defs>' +
                                '<radialGradient id="hsCeramicHead" cx="38%" cy="22%" r="76%">' +
                                    '<stop offset="0%" stop-color="#FFFFFF"/>' +
                                    '<stop offset="45%" stop-color="#EEF3FC"/>' +
                                    '<stop offset="82%" stop-color="#CBD8EE"/>' +
                                    '<stop offset="100%" stop-color="#96ACCF"/>' +
                                '</radialGradient>' +
                                '<radialGradient id="hsCeramicBody" cx="38%" cy="22%" r="78%">' +
                                    '<stop offset="0%" stop-color="#FFFFFF"/>' +
                                    '<stop offset="50%" stop-color="#E5EEF9"/>' +
                                    '<stop offset="100%" stop-color="#9CB1D2"/>' +
                                '</radialGradient>' +
                                '<linearGradient id="hsVisorGlass" x1="0.12" y1="0" x2="0.88" y2="1">' +
                                    '<stop offset="0%" stop-color="#080F20"/>' +
                                    '<stop offset="52%" stop-color="#111E3B"/>' +
                                    '<stop offset="100%" stop-color="#1B2E58"/>' +
                                '</linearGradient>' +
                                '<radialGradient id="hsEyeBlue" cx="44%" cy="38%" r="60%">' +
                                    '<stop offset="0%" stop-color="#F8FCFF"/>' +
                                    '<stop offset="52%" stop-color="#60A5FA"/>' +
                                    '<stop offset="100%" stop-color="#2563EB"/>' +
                                '</radialGradient>' +
                                '<radialGradient id="hsHand3d" cx="35%" cy="25%" r="76%">' +
                                    '<stop offset="0%" stop-color="#FFFFFF"/>' +
                                    '<stop offset="58%" stop-color="#E6EEF9"/>' +
                                    '<stop offset="100%" stop-color="#A4B8D8"/>' +
                                '</radialGradient>' +
                                '<filter id="hsSoft3dShadow" x="-25%" y="-25%" width="150%" height="165%">' +
                                    '<feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#020617" flood-opacity="0.28"/>' +
                                '</filter>' +
                            '</defs>' +

                            '<!-- Soft Ambient Ground Shadow -->' +
                            '<ellipse id="hsBotShadow" cx="140" cy="252" rx="48" ry="8" fill="#020617" opacity="0.26"/>' +

                            '<!-- Acoustic Wave Arcs Beside Right Ear (Visible When Listening) -->' +
                            '<g id="hsEarWaves" opacity="0">' +
                                '<path d="M222 102 Q232 118 222 134" stroke="#34D399" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
                                '<path d="M231 94 Q245 118 231 142" stroke="#10B981" stroke-width="2.2" stroke-linecap="round" opacity="0.65" fill="none"/>' +
                            '</g>' +

                            '<!-- Torso with Soft Neck Collar & Heartbeat Core LED -->' +
                            '<g id="hsBotBodyGroup" filter="url(#hsSoft3dShadow)">' +
                                '<rect x="122" y="164" width="36" height="18" rx="9" fill="#B6C6E0"/>' +
                                '<ellipse cx="140" cy="206" rx="38" ry="31" fill="url(#hsCeramicBody)"/>' +
                                '<path d="M118 188 Q140 181 162 188" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.65" fill="none"/>' +
                                '<circle cx="140" cy="206" r="9.5" fill="#0F172A" opacity="0.12"/>' +
                                '<circle id="hsChestLed" cx="140" cy="206" r="5.2" fill="#60A5FA"/>' +
                                '<circle cx="138.6" cy="204.6" r="1.8" fill="#FFFFFF" opacity="0.92"/>' +
                            '</g>' +

                            '<!-- Left 3D Capsule Hand -->' +
                            '<g id="hsLeftHand" transform="translate(74,186) rotate(-12)" filter="url(#hsSoft3dShadow)">' +
                                '<rect x="-11" y="-14" width="22" height="28" rx="11" fill="url(#hsHand3d)"/>' +
                                '<ellipse cx="-2.8" cy="-5.5" rx="3.4" ry="6" fill="#FFFFFF" opacity="0.72"/>' +
                            '</g>' +

                            '<!-- Expressive 3D Head & Glass Visor -->' +
                            '<g id="hsBotHeadGroup" filter="url(#hsSoft3dShadow)">' +
                                '<line x1="140" y1="67" x2="140" y2="55" stroke="#B8C8E2" stroke-width="3.4" stroke-linecap="round"/>' +
                                '<circle id="hsCrownDot" cx="140" cy="51" r="5" fill="#60A5FA" opacity="0.9"/>' +
                                '<circle cx="138.6" cy="49.6" r="1.6" fill="#FFFFFF" opacity="0.9"/>' +
                                '<rect x="70" y="65" width="140" height="108" rx="54" fill="url(#hsCeramicHead)"/>' +
                                '<path d="M100 78 Q140 69 180 78" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round" opacity="0.74" fill="none"/>' +
                                '<rect x="61" y="106" width="12" height="28" rx="6" fill="#BFCFE8"/>' +
                                '<rect x="207" y="106" width="12" height="28" rx="6" fill="#BFCFE8"/>' +
                                '<rect x="86" y="85" width="108" height="69" rx="34.5" fill="url(#hsVisorGlass)"/>' +
                                '<path d="M104 93 Q140 88 176 93" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" opacity="0.2" fill="none"/>' +

                                '<!-- Subtle Rosy Cheeks Inside Visor -->' +
                                '<ellipse id="hsCheekL" cx="101" cy="133" rx="6.5" ry="3.5" fill="#F472B6" opacity="0.22"/>' +
                                '<ellipse id="hsCheekR" cx="179" cy="133" rx="6.5" ry="3.5" fill="#F472B6" opacity="0.22"/>' +

                                '<!-- Gaze Group: Expressive Brows + Organic Blinking Glossy Eyes -->' +
                                '<g id="hsEyeGazeGroup">' +
                                    '<path id="hsBrowL" d="M106 102 Q116 98 126 102" stroke="#93C5FD" stroke-width="2.4" stroke-linecap="round" opacity="0.72" fill="none"/>' +
                                    '<path id="hsBrowR" d="M154 102 Q164 98 174 102" stroke="#93C5FD" stroke-width="2.4" stroke-linecap="round" opacity="0.72" fill="none"/>' +
                                    '<g id="hsEyeLeftWrap" transform="translate(116,118)">' +
                                        '<ellipse id="hsEyeLeft" cx="0" cy="0" rx="9.5" ry="11.4" fill="url(#hsEyeBlue)"/>' +
                                        '<circle cx="-2.6" cy="-3.8" r="3" fill="#FFFFFF" opacity="0.96"/>' +
                                        '<circle cx="2.6" cy="3.4" r="1.4" fill="#FFFFFF" opacity="0.62"/>' +
                                    '</g>' +
                                    '<g id="hsEyeRightWrap" transform="translate(164,118)">' +
                                        '<ellipse id="hsEyeRight" cx="0" cy="0" rx="9.5" ry="11.4" fill="url(#hsEyeBlue)"/>' +
                                        '<circle cx="-2.6" cy="-3.8" r="3" fill="#FFFFFF" opacity="0.96"/>' +
                                        '<circle cx="2.6" cy="3.4" r="1.4" fill="#FFFFFF" opacity="0.62"/>' +
                                    '</g>' +
                                '</g>' +

                                '<!-- Animated Visor Mouth -->' +
                                '<g id="hsBotMouthGroup">' +
                                    '<rect id="hsMouthPill" x="132" y="139" width="16" height="3" rx="1.5" fill="#93C5FD" opacity="0"/>' +
                                    '<path id="hsMouthCurve" d="M129 140 Q140 147 151 140" stroke="#93C5FD" stroke-width="2.8" stroke-linecap="round" fill="none"/>' +
                                '</g>' +
                            '</g>' +

                            '<!-- Right 3D Capsule Hand (Ear-listening / Chin-thinking / Wave / Speaking) -->' +
                            '<g id="hsRightHand" transform="translate(206,186) rotate(12)" filter="url(#hsSoft3dShadow)">' +
                                '<rect x="-11" y="-14" width="22" height="28" rx="11" fill="url(#hsHand3d)"/>' +
                                '<ellipse cx="-2.8" cy="-5.5" rx="3.4" ry="6" fill="#FFFFFF" opacity="0.72"/>' +
                            '</g>' +
                        '</svg>' +
                    '</div>' +

                    '<div class="hs-studio-dock">' +
                        '<div class="hs-controls-row">' +
                            '<button type="button" class="hs-ctrl-btn mute" id="hsMuteBtn" onclick="window.__handleSecondaryLiveBtn()" disabled>' +
                                '<svg viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/></svg>' +
                                '<span id="hsMuteLabel">میکروفون باز</span>' +
                            '</button>' +
                            '<button type="button" class="hs-ctrl-btn primary" id="hsConnectBtn">' +
                                '<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
                                '<span id="hsConnectLabel">شروع هم‌صحبتی</span>' +
                            '</button>' +
                        '</div>' +

                        '<div class="hs-config-pills hs-config-redesigned">' +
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
                    '</div>' +
                    placeholdersHtml +
                '</div>' +
            '</div>';

        bindTalkButtonEvents();
        bindRobotInteractions();
        updateControlsUI();
        syncSkillSlider();
        startRigLoop();
    }

    function syncSkillSlider() {
        const bar = $('hsSkillBar');
        const slider = $('hsSkillSlider');
        if (!bar || !slider) return;
        const activeBtn = bar.querySelector('.hs-skill-tab.active');
        if (!activeBtn) return;
        const isVert = getComputedStyle(bar).flexDirection === 'column';
        if (isVert) {
            slider.style.width = Math.max(40, bar.clientWidth - 10) + 'px';
            slider.style.height = activeBtn.offsetHeight + 'px';
            slider.style.transform = 'translateY(' + activeBtn.offsetTop + 'px)';
        } else {
            slider.style.height = '';
            slider.style.width = activeBtn.offsetWidth + 'px';
            slider.style.transform = 'translateX(' + activeBtn.offsetLeft + 'px)';
        }
        slider.style.opacity = '1';
    }

    window.__switchLiveSkill = function (skillId) {
        if (!SKILL_OPTIONS.some(s => s.id === skillId)) return;
        state.activeSkill = skillId;
        const bar = $('hsSkillBar');
        if (bar) {
            bar.querySelectorAll('.hs-skill-tab').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.skill === skillId);
            });
        }
        document.querySelectorAll('.hs-skill-pane').forEach(p => {
            p.classList.toggle('active', p.dataset.skill === skillId);
        });
        syncSkillSlider();
    };

    function bindRobotInteractions() {
        const wrap = $('hsAvatarWrap');
        const stage = $('hsStage');
        if (!wrap || wrap.dataset.boundInteractive === '1') return;
        wrap.dataset.boundInteractive = '1';
        if (stage) {
            stage.addEventListener('pointermove', function (e) {
                const r = stage.getBoundingClientRect();
                if (!r.width || !r.height) return;
                state.hoverX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
                state.hoverY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
            });
            stage.addEventListener('pointerleave', function () {
                state.hoverX = 0;
                state.hoverY = 0;
            });
        }
        wrap.addEventListener('click', function () {
            state.happyBurstUntil = performance.now() + 950;
            ensurePlayCtxUnlocked(true);
        });
    }

    function bindTalkButtonEvents() {
        const btn = $('hsConnectBtn');
        if (!btn || btn.dataset.boundTalk === '1') return;
        btn.dataset.boundTalk = '1';

        btn.addEventListener('contextmenu', function (e) {
            if (state.talkMode === 'hold') e.preventDefault();
        });
        btn.addEventListener('pointerdown', function (e) {
            if (state.talkMode !== 'hold') return;
            if (e.button && e.button !== 0) return;
            e.preventDefault();
            state.pointerActiveId = e.pointerId;
            try { btn.setPointerCapture(e.pointerId); } catch (_) {}
            beginHoldSpeak();
        });
        const onRel = function (e) {
            if (state.talkMode !== 'hold') return;
            if (e.type === 'pointercancel' && state.connecting && !state.micStream) {
                // Keep session startup alive if permission prompt stole focus on initial mic prompt!
                return;
            }
            if (e && e.pointerId !== undefined && state.pointerActiveId !== null && e.pointerId !== state.pointerActiveId) return;
            state.pointerActiveId = null;
            endHoldSpeak();
        };
        btn.addEventListener('pointerup', onRel);
        btn.addEventListener('pointercancel', onRel);
        btn.addEventListener('lostpointercapture', function () {
            if (state.talkMode === 'hold' && state.holding && !(state.connecting && !state.micStream)) {
                state.pointerActiveId = null;
                endHoldSpeak();
            }
        });
        window.addEventListener('blur', function () {
            if (state.holding && !(state.connecting && !state.micStream)) endHoldSpeak();
        });
        btn.addEventListener('click', function (e) {
            if (state.talkMode === 'tap') window.toggleLiveConnection();
            else e.preventDefault();
        });
    }

    document.addEventListener('click', function (e) {
        if (!e.target.closest('.hs-dd')) closeAllLiveDropdowns();
    });

    document.addEventListener('keydown', function (e) {
        if (e.code !== 'Space' || e.repeat) return;
        const lv = $('view-live');
        if (!lv || !lv.classList.contains('active')) return;
        if (state.talkMode !== 'hold') return;
        const tag = (e.target && e.target.tagName || '').toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        beginHoldSpeak();
    });
    document.addEventListener('keyup', function (e) {
        if (e.code !== 'Space') return;
        if (state.holding) {
            e.preventDefault();
            endHoldSpeak();
        }
    });

    /* ═══ 60FPS CALM MINIMAL 3D ROBOT SPRING RIG ═══ */
    function startRigLoop() {
        if (state.rafId) return;
        let nextBlinkAt = performance.now() + 2800;
        let blinkStartAt = 0;
        let isBlinking = false;
        const BLINK_MS = 295;

        const lerp = (a, b, f) => a + (b - a) * f;

        const tick = function (now) {
            state.rafId = requestAnimationFrame(tick);
            const svg = $('hsAvatarSvg');
            if (!svg) return;

            const t = now * 0.001;
            const bodyG = $('hsBotBodyGroup');
            const headG = $('hsBotHeadGroup');
            const rHand = $('hsRightHand');
            const lHand = $('hsLeftHand');
            const gazeG = $('hsEyeGazeGroup');
            const eyeL = $('hsEyeLeftWrap');
            const eyeR = $('hsEyeRightWrap');
            const browL = $('hsBrowL');
            const browR = $('hsBrowR');
            const cheekL = $('hsCheekL');
            const cheekR = $('hsCheekR');
            const earWaves = $('hsEarWaves');
            const mCurve = $('hsMouthCurve');
            const mPill = $('hsMouthPill');
            const shadow = $('hsBotShadow');
            const led = $('hsChestLed');
            const crown = $('hsCrownDot');
            const happyActive = now < (state.happyBurstUntil || 0);

            // 1. Live output volume envelope
            let rawAmp = 0;
            if (state.charMode === 'speaking') {
                if (state.analyser && state.freqData && state.activeSources.size > 0) {
                    state.analyser.getByteFrequencyData(state.freqData);
                    let sum = 0;
                    for (let i = 1; i < state.freqData.length; i++) sum += state.freqData[i] / 255;
                    rawAmp = Math.min(1, (sum / Math.max(1, state.freqData.length - 1)) * 2.5);
                } else if (state.testingVoice) {
                    // Gentle synthetic lip sync while preview audio plays via HTMLAudio
                    rawAmp = 0.35 + Math.abs(Math.sin(t * 9.5)) * 0.45;
                }
            }
            const mRate = rawAmp > state.mouthOpenSmooth ? 0.34 : 0.2;
            state.mouthOpenSmooth += (rawAmp - state.mouthOpenSmooth) * mRate;

            // 2. Soft organic eased blink
            if (!isBlinking && now >= nextBlinkAt) {
                isBlinking = true;
                blinkStartAt = now;
            }
            let blinkFactor = 0;
            if (isBlinking) {
                const elapsed = now - blinkStartAt;
                if (elapsed >= BLINK_MS) {
                    isBlinking = false;
                    nextBlinkAt = now + 3100 + Math.random() * 2900;
                } else {
                    const p = elapsed / BLINK_MS;
                    blinkFactor = Math.pow(Math.sin(p * Math.PI), 1.6);
                }
            }
            let eyeScaleY = Math.max(0.11, 1 - blinkFactor * 0.89);
            let leftEyeScaleY = eyeScaleY;
            if (state.charMode === 'reconnecting') {
                eyeScaleY = Math.min(eyeScaleY, 0.56);
                leftEyeScaleY = eyeScaleY;
            }
            if (happyActive) {
                leftEyeScaleY = 0.22; // Friendly playful wink on tap!
            }
            if (eyeL) eyeL.setAttribute('transform', 'translate(116,118) scale(1,' + leftEyeScaleY.toFixed(3) + ')');
            if (eyeR) eyeR.setAttribute('transform', 'translate(164,118) scale(1,' + eyeScaleY.toFixed(3) + ')');

            // 3. Calm, purposeful poses per state + subtle interactive cursor follow & playful wave
            const floatY = Math.sin(t * 1.8) * 3.1;
            let tHeadX = state.hoverX * 3.5, tHeadY = floatY + state.hoverY * 2.2;
            let tHeadRot = state.hoverX * 2.4 + Math.sin(t * 0.9) * 1.1, tHeadScale = 1;
            let tGazeX = state.hoverX * 4.4, tGazeY = state.hoverY * 3.2;
            let tBrowL = 0, tBrowR = 0;
            // Rest pose: R=(206,186), L=(74,186)
            let tRHX = 206, tRHY = 186 + floatY * 0.8, tRHRot = 12 + Math.sin(t * 1.5) * 2.4;
            let tLHX = 74, tLHY = 186 + floatY * 0.8, tLHRot = -12 - Math.sin(t * 1.5) * 2.4;

            if (happyActive) {
                tHeadY = floatY - 6;
                tHeadScale = 1.07;
                tHeadRot = -6;
                tBrowL = -3.5;
                tBrowR = -4.5;
                tRHX = 216;
                tRHY = 128 + Math.sin(t * 15) * 11;
                tRHRot = 36 + Math.sin(t * 15) * 22;
            } else if (state.charMode === 'listening') {
                tHeadX = -5;
                tHeadY = floatY + 6.5;
                tHeadScale = 1.07;
                tHeadRot = -6.2 + Math.sin(t * 1.4) * 1.2;
                tGazeX = -2.2 + state.hoverX * 2.2;
                tGazeY = 0.6 + state.hoverY * 1.6;
                tBrowL = -2.8;
                tBrowR = -2.8;
                tRHX = 212;
                tRHY = 113 + Math.sin(t * 2.2) * 1.5;
                tRHRot = -32;
                tLHX = 72;
                tLHY = 190 + floatY * 0.6;
                tLHRot = -15;
            } else if (state.charMode === 'thinking') {
                tHeadY = floatY - 4.8;
                tHeadScale = 0.98;
                tHeadRot = 6.2 + Math.sin(t * 0.8) * 1.0;
                tGazeX = 3.8;
                tGazeY = -7.8;
                tBrowL = -1.2;
                tBrowR = -4.6;
                tRHX = 152;
                tRHY = 166 + floatY * 0.35;
                tRHRot = 38;
                tLHX = 76;
                tLHY = 190 + floatY * 0.5;
                tLHRot = -9;
            } else if (state.charMode === 'speaking') {
                const amp = state.mouthOpenSmooth;
                tHeadY = floatY - amp * 3.8;
                tHeadRot = Math.sin(t * 2.9) * (1.8 + amp * 3.2);
                tHeadScale = 1.01 + amp * 0.035;
                tBrowL = -amp * 3.2;
                tBrowR = -amp * 3.2;
                tRHX = 208 + Math.sin(t * 4.4) * (5 + amp * 10);
                tRHY = 174 - amp * 18 + Math.cos(t * 3.6) * 5;
                tRHRot = 24 + Math.sin(t * 4.8) * (7 + amp * 13);
                tLHX = 72 - Math.sin(t * 4.4) * (4 + amp * 8);
                tLHY = 176 - amp * 14 - Math.cos(t * 3.6) * 5;
                tLHRot = -22 - Math.sin(t * 4.8) * (6 + amp * 11);
            } else if (state.charMode === 'reconnecting') {
                tHeadY = floatY - 2;
                tHeadRot = Math.sin(t * 3.4) * 5.2;
                tGazeX = Math.sin(t * 3.2) * 5.8;
                tGazeY = -1.5;
                tRHX = 190;
                tRHY = 174 + Math.sin(t * 3) * 3;
                tRHRot = 18;
                tLHX = 90;
                tLHY = 174 - Math.sin(t * 3) * 3;
                tLHRot = -18;
            }

            const sp = 0.14;
            state.rig.headX = lerp(state.rig.headX, tHeadX, sp);
            state.rig.headY = lerp(state.rig.headY, tHeadY, sp);
            state.rig.headRot = lerp(state.rig.headRot, tHeadRot, sp);
            state.rig.headScale = lerp(state.rig.headScale, tHeadScale, sp);
            state.rig.gazeX = lerp(state.rig.gazeX, tGazeX, sp);
            state.rig.gazeY = lerp(state.rig.gazeY, tGazeY, sp);
            state.rig.rHandX = lerp(state.rig.rHandX, tRHX, sp);
            state.rig.rHandY = lerp(state.rig.rHandY, tRHY, sp);
            state.rig.rHandRot = lerp(state.rig.rHandRot, tRHRot, sp);
            state.rig.lHandX = lerp(state.rig.lHandX, tLHX, sp);
            state.rig.lHandY = lerp(state.rig.lHandY, tLHY, sp);
            state.rig.lHandRot = lerp(state.rig.lHandRot, tLHRot, sp);
            state.rig.browShiftL = lerp(state.rig.browShiftL, tBrowL, sp);
            state.rig.browShiftR = lerp(state.rig.browShiftR, tBrowR, sp);

            if (bodyG) bodyG.setAttribute('transform', 'translate(' + (state.rig.headX * 0.45).toFixed(2) + ',' + (state.rig.headY * 0.7).toFixed(2) + ')');
            if (headG) {
                const sc = state.rig.headScale.toFixed(4);
                headG.setAttribute('transform',
                    'translate(' + (140 + state.rig.headX).toFixed(2) + ',' + (120 + state.rig.headY).toFixed(2) + ') rotate(' + state.rig.headRot.toFixed(2) + ') scale(' + sc + ') translate(-140,-120)');
            }
            if (gazeG) gazeG.setAttribute('transform', 'translate(' + state.rig.gazeX.toFixed(2) + ',' + state.rig.gazeY.toFixed(2) + ')');
            if (browL) browL.setAttribute('transform', 'translate(0,' + state.rig.browShiftL.toFixed(2) + ')');
            if (browR) browR.setAttribute('transform', 'translate(0,' + state.rig.browShiftR.toFixed(2) + ')');
            if (cheekL && cheekR) {
                const chOp = happyActive ? '0.52' : (state.charMode === 'speaking' ? '0.38' : '0.2');
                cheekL.setAttribute('opacity', chOp);
                cheekR.setAttribute('opacity', chOp);
            }
            if (earWaves) {
                earWaves.setAttribute('opacity', state.charMode === 'listening' ? (0.45 + Math.abs(Math.sin(t * 6)) * 0.55).toFixed(2) : '0');
            }
            if (rHand) rHand.setAttribute('transform', 'translate(' + state.rig.rHandX.toFixed(2) + ',' + state.rig.rHandY.toFixed(2) + ') rotate(' + state.rig.rHandRot.toFixed(2) + ')');
            if (lHand) lHand.setAttribute('transform', 'translate(' + state.rig.lHandX.toFixed(2) + ',' + state.rig.lHandY.toFixed(2) + ') rotate(' + state.rig.lHandRot.toFixed(2) + ')');
            if (shadow) shadow.setAttribute('rx', (48 - state.rig.headY * 0.65).toFixed(1));

            const accentCol = state.charMode === 'listening' ? '#10B981'
                : (state.charMode === 'thinking' ? '#A78BFA'
                : (state.charMode === 'reconnecting' ? '#F59E0B'
                : (state.charMode === 'speaking' ? '#60A5FA' : '#3B82F6')));
            if (led) led.setAttribute('fill', accentCol);
            if (crown) {
                crown.setAttribute('fill', accentCol);
                crown.setAttribute('opacity', state.charMode === 'reconnecting' ? (0.4 + Math.abs(Math.sin(t * 6)) * 0.6).toFixed(2) : '0.85');
            }

            // 5. Calm Visor Mouth Sync
            const o = state.mouthOpenSmooth;
            if (o > 0.045 && mPill && mCurve) {
                mCurve.style.opacity = '0';
                const mw = 14 + o * 13;
                const mh = 4 + o * 11;
                mPill.style.opacity = '0.96';
                mPill.setAttribute('x', (140 - mw / 2).toFixed(1));
                mPill.setAttribute('y', (139 - mh / 2).toFixed(1));
                mPill.setAttribute('width', mw.toFixed(1));
                mPill.setAttribute('height', mh.toFixed(1));
                mPill.setAttribute('rx', (Math.min(mw, mh) / 2).toFixed(1));
            } else if (mCurve && mPill) {
                mPill.style.opacity = '0';
                mCurve.style.opacity = '1';
                if (state.charMode === 'thinking') mCurve.setAttribute('d', 'M132 140 Q138 136 147 140');
                else if (state.charMode === 'reconnecting') mCurve.setAttribute('d', 'M133 139 L147 139');
                else if (state.charMode === 'listening') mCurve.setAttribute('d', 'M132 138 Q140 143 148 138');
                else mCurve.setAttribute('d', 'M130 138 Q140 144 150 138');
            }
        };
        state.rafId = requestAnimationFrame(tick);
    }

    function downsampleToInt16(float32, inRate, outRate) {
        if (inRate === outRate) {
            const out = new Int16Array(float32.length);
            for (let i = 0; i < float32.length; i++) {
                const s = Math.max(-1, Math.min(1, float32[i]));
                out[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
            }
            return out;
        }
        const ratio = inRate / outRate;
        const newLen = Math.max(1, Math.round(float32.length / ratio));
        const out = new Int16Array(newLen);
        for (let i = 0; i < newLen; i++) {
            const pos = i * ratio;
            const i0 = Math.floor(pos);
            const i1 = Math.min(float32.length - 1, i0 + 1);
            const frac = pos - i0;
            const s = Math.max(-1, Math.min(1, float32[i0] * (1 - frac) + float32[i1] * frac));
            out[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        return out;
    }

    function int16ToBase64(int16Arr) {
        const bytes = new Uint8Array(int16Arr.buffer, int16Arr.byteOffset, int16Arr.byteLength);
        let bin = '';
        const chunk = 0x8000;
        for (let i = 0; i < bytes.length; i += chunk) {
            bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
        }
        return btoa(bin);
    }

    /* High-volume Gain + Dynamics Compressor Playback Chain */
    function ensurePlayCtxUnlocked(fromGesture) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!state.playCtx) {
            try { state.playCtx = new AC({ sampleRate: 24000 }); } catch (_) { state.playCtx = new AC(); }
            state.gainNode = state.playCtx.createGain();
            state.gainNode.gain.value = 2.05; // +6.2 dB crisp speech amplification!
            state.compressorNode = state.playCtx.createDynamicsCompressor();
            state.compressorNode.threshold.value = -16;
            state.compressorNode.knee.value = 18;
            state.compressorNode.ratio.value = 4;
            state.compressorNode.attack.value = 0.004;
            state.compressorNode.release.value = 0.16;

            state.analyser = state.playCtx.createAnalyser();
            state.analyser.fftSize = 128;
            state.analyser.smoothingTimeConstant = 0.5;
            state.freqData = new Uint8Array(state.analyser.frequencyBinCount);

            state.gainNode.connect(state.compressorNode);
            state.compressorNode.connect(state.analyser);
            state.analyser.connect(state.playCtx.destination);
            state.nextPlayTime = state.playCtx.currentTime;
        }
        if (state.playCtx.state === 'suspended') {
            state.playCtx.resume().catch(function () {});
        }
        if (fromGesture && !state.contextUnlocked) {
            state.contextUnlocked = true;
            try {
                const silent = state.playCtx.createBuffer(1, 1, state.playCtx.sampleRate);
                const sSrc = state.playCtx.createBufferSource();
                sSrc.buffer = silent;
                sSrc.connect(state.playCtx.destination);
                sSrc.start(0);
            } catch (_) {}
        }
        return state.playCtx;
    }

    function clearPlaybackQueue() {
        state.activeSources.forEach(function (src) {
            try { src.stop(); } catch (_) {}
        });
        state.activeSources.clear();
        if (state.playCtx) state.nextPlayTime = state.playCtx.currentTime;
    }

    function playPcm24kBase64(b64, mimeType) {
        if (!b64) return;
        const ctx = ensurePlayCtxUnlocked(false);
        if (!ctx) return;

        const rateMatch = String(mimeType || '').match(/rate=(\d+)/i);
        const rate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
        const bin = atob(b64);
        const len = bin.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
        const view = new DataView(bytes.buffer);
        const sampleCount = Math.floor(len / 2);
        if (!sampleCount) return;

        const audioBuf = ctx.createBuffer(1, sampleCount, rate);
        const ch = audioBuf.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
            ch[i] = view.getInt16(i * 2, true) / 32768.0;
        }

        if (state.thinkingTimer) { clearTimeout(state.thinkingTimer); state.thinkingTimer = null; }
        if (state.thinkingWatchdog) { clearTimeout(state.thinkingWatchdog); state.thinkingWatchdog = null; }
        setCharMode('speaking', 'سراج در حال پاسخ‌گویی...');

        // Reserve exact timeline slot synchronously so overlapping chunks never collide
        const now = ctx.currentTime;
        if (!Number.isFinite(state.nextPlayTime) || state.nextPlayTime < now + 0.01) {
            state.nextPlayTime = now + 0.035;
        }
        const startAt = state.nextPlayTime;
        state.nextPlayTime = startAt + audioBuf.duration;

        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(state.gainNode);
        state.activeSources.add(src);
        src.onended = function () {
            state.activeSources.delete(src);
            if (state.activeSources.size === 0) {
                state.postSpeakEchoGuardUntil = Date.now() + 260;
                state.greetingPlaying = false;
                if (state.greetingSafetyTimer) { clearTimeout(state.greetingSafetyTimer); state.greetingSafetyTimer = null; }
                if (state.connected && !state.reconnecting) {
                    if (state.talkMode === 'hold' && !state.holding) {
                        setCharMode('muted', 'برای صحبت دوباره دکمه را نگه‌دار');
                    } else {
                        setCharMode(state.muted ? 'muted' : 'listening', state.muted ? 'میکروفون بسته است' : 'گوش می‌دهم — صحبت کن');
                    }
                }
            }
        };
        if (ctx.state === 'suspended') {
            ctx.resume().then(function () {
                try { src.start(Math.max(ctx.currentTime + 0.015, startAt)); } catch (_) { state.activeSources.delete(src); }
            }).catch(function () {
                try { src.start(startAt); } catch (_) { state.activeSources.delete(src); }
            });
        } else {
            try { src.start(startAt); } catch (_) { state.activeSources.delete(src); }
        }
    }

    function sendRealtimeFrame(obj) {
        if (state.ws && state.ws.readyState === 1 && state.setupComplete) {
            try { state.ws.send(JSON.stringify(obj)); return true; } catch (_) {}
        }
        return false;
    }

    function buildLiveSystemInstruction() {
        const base = (typeof window.getSystemPrompt === 'function') ? window.getSystemPrompt() : '';
        const cleaned = base.replace(/📅 برنامه درسی:[^\n]*/g, '').trim();
        let cleanBase = cleaned;
        if (cleaned.length > 1500) {
            const cut = cleaned.lastIndexOf('\n', 1500);
            cleanBase = cleaned.slice(0, cut > 900 ? cut : 1500);
        }
        return (cleanBase ? cleanBase + '\n\n' : '') +
            'حالت فعلی: «هم‌سخن» (گفتگوی صوتی زنده فارسی و عربی). پاسخ‌ها را صمیمی، روشن، کوتاه و گفتاری بیان کن.';
    }

    async function handleServerFrame(raw) {
        let str = '';
        if (typeof raw === 'string') str = raw;
        else if (raw instanceof Blob) str = await raw.text();
        else if (raw instanceof ArrayBuffer) str = new TextDecoder().decode(raw);
        if (!str) return;

        let msg;
        try { msg = JSON.parse(str); } catch (_) { return; }

        if (msg.sessionResumptionUpdate && msg.sessionResumptionUpdate.resumable && msg.sessionResumptionUpdate.newHandle) {
            state.resumeHandle = msg.sessionResumptionUpdate.newHandle;
        }
        if (msg.goAway) {
            // Proactively reconnect transparently using saved handle before hard drop
            scheduleAutoReconnect();
            return;
        }

        if (msg.setupComplete !== undefined) {
            const wasReconnecting = state.reconnecting;
            state.setupComplete = true;
            state.connected = true;
            state.connecting = false;
            state.reconnecting = false;
            state.reconnectTries = 0;
            ensurePlayCtxUnlocked(true);
            updateControlsUI();

            if (state.talkMode === 'hold') {
                if (state.holding) {
                    state.muted = false;
                    state.pttActivityOpen = true;
                    state.pttAudioFrames = state.pendingHoldQueue.length;
                    sendRealtimeFrame({ realtimeInput: { activityStart: {} } });
                    while (state.pendingHoldQueue.length) {
                        const b64 = state.pendingHoldQueue.shift();
                        sendRealtimeFrame({ realtimeInput: { audio: { mimeType: 'audio/pcm;rate=16000', data: b64 } } });
                    }
                    setCharMode('listening', 'میکروفون باز شد — صحبت کن و تا پایان نگه دار...');
                } else {
                    state.muted = true;
                    if (state.pendingHoldFlush && state.pendingHoldQueue.length >= 2) {
                        state.pendingHoldFlush = false;
                        state.pttActivityOpen = false;
                        sendRealtimeFrame({ realtimeInput: { activityStart: {} } });
                        while (state.pendingHoldQueue.length) {
                            const b64 = state.pendingHoldQueue.shift();
                            sendRealtimeFrame({ realtimeInput: { audio: { mimeType: 'audio/pcm;rate=16000', data: b64 } } });
                        }
                        sendRealtimeFrame({ realtimeInput: { activityEnd: {} } });
                        setCharMode('thinking', 'سراج در حال تأمل و پاسخ...');
                        scheduleHoldThinkingWatchdog();
                    } else {
                        state.pendingHoldFlush = false;
                        state.pendingHoldQueue = [];
                        setCharMode('muted', wasReconnecting ? 'اتصال بازیابی شد — دکمه را نگه دار' : 'متصل شد! حالا دکمه را نگه دار و صحبت کن');
                    }
                }
                updateControlsUI();
            } else {
                state.muted = false;
                updateControlsUI();
                if (!wasReconnecting) {
                    state.greetingPlaying = true;
                    if (state.greetingSafetyTimer) clearTimeout(state.greetingSafetyTimer);
                    state.greetingSafetyTimer = setTimeout(function () {
                        state.greetingPlaying = false;
                    }, 2600);
                    setCharMode('thinking', 'متصل شد — سراج در حال خوشامدگویی...');
                    try {
                        sendRealtimeFrame({
                            realtimeInput: {
                                text: 'سلام سراج! خیلی کوتاه در یک جمله گرم به فارسی سلام کن و بگو آماده‌ای گوش بدهی.'
                            }
                        });
                    } catch (_) { state.greetingPlaying = false; }
                } else {
                    setCharMode('listening', 'اتصال بازیابی شد — ادامه بده!');
                }
            }
            return;
        }

        if (msg.error) {
            state.greetingPlaying = false;
            const errMsg = msg.error.message || 'خطا در مکالمه زنده';
            setCharMode('error', 'خطا: ' + errMsg.slice(0, 60));
            if (window.toast) window.toast('هم‌سخن: ' + errMsg, 'error');
            return;
        }

        const sc = msg.serverContent;
        if (!sc) return;

        if (sc.interrupted) {
            state.greetingPlaying = false;
            clearPlaybackQueue();
            closeTranscriptTurn('bot');
            setCharMode('listening', 'گوش می‌دهم — ادامه بده');
        }
        if (sc.inputTranscription && sc.inputTranscription.text) {
            appendTranscript('user', sc.inputTranscription.text);
            if (state.activeSources.size === 0) {
                if (state.thinkingTimer) clearTimeout(state.thinkingTimer);
                state.thinkingTimer = setTimeout(function () {
                    if (state.connected && state.activeSources.size === 0 && state.charMode !== 'speaking') {
                        setCharMode('thinking', 'سراج در حال تأمل...');
                    }
                }, 420);
            }
        }
        if (sc.outputTranscription && sc.outputTranscription.text) {
            appendTranscript('bot', sc.outputTranscription.text);
        }
        if (sc.modelTurn && Array.isArray(sc.modelTurn.parts)) {
            for (const p of sc.modelTurn.parts) {
                if (p.inlineData && p.inlineData.data) {
                    playPcm24kBase64(p.inlineData.data, p.inlineData.mimeType || 'audio/pcm;rate=24000');
                } else if (p.thought) {
                    if (state.activeSources.size === 0) setCharMode('thinking', 'سراج در حال اندیشیدن...');
                } else if (p.text && !p.thought) {
                    appendTranscript('bot', p.text);
                }
            }
        }
        const iStatus = msg.interactionStatus || (msg.serverContent && msg.serverContent.interactionStatus);
        if (iStatus === 'IN_PROGRESS' && state.activeSources.size === 0 && state.charMode !== 'speaking') {
            setCharMode('thinking', 'سراج در حال اندیشیدن...');
        }
        if ((sc && sc.turnComplete) || iStatus === 'IDLE') {
            if (state.thinkingTimer) { clearTimeout(state.thinkingTimer); state.thinkingTimer = null; }
            closeTranscriptTurn();
            if (state.connected && !state.greetingPlaying && window.__SirajAdaptive && typeof window.__SirajAdaptive.bumpSkillProgress === 'function') {
                window.__SirajAdaptive.bumpSkillProgress('speaking', 4);
            }
            if (state.activeSources.size === 0) {
                state.greetingPlaying = false;
                if (state.greetingSafetyTimer) { clearTimeout(state.greetingSafetyTimer); state.greetingSafetyTimer = null; }
            }
            if (iStatus !== 'IN_PROGRESS' && state.activeSources.size === 0 && state.connected && !state.reconnecting) {
                if (state.talkMode === 'hold' && !state.holding) {
                    setCharMode('muted', 'برای صحبت دوباره دکمه را نگه‌دار');
                } else {
                    setCharMode(state.muted ? 'muted' : 'listening', state.muted ? 'میکروفون بسته است' : 'گوش می‌دهم — صحبت کن');
                }
            }
        }
    }

    function scheduleAutoReconnect(reasonText) {
        if (state.userStopped) return;
        if (state.reconnectTimer) return;
        if (state.reconnectTries >= 5) {
            stopLiveSession(true);
            setCharMode('error', 'اتصال ناپایدار شد — دوباره امتحان کن');
            return;
        }
        state.reconnectTries++;
        state.reconnecting = true;
        setCharMode('reconnecting', reasonText || 'در حال اتصال مجدد خودکار...');
        updateControlsUI();
        cleanupWsOnly();
        state.reconnectTimer = setTimeout(function () {
            state.reconnectTimer = null;
            if (!state.userStopped) startLiveSession({ isReconnect: true });
        }, 420);
    }

    function cleanupWsOnly() {
        if (state.ws) {
            try {
                state.ws.onclose = null;
                state.ws.onerror = null;
                state.ws.onmessage = null;
                if (state.ws.readyState === 0 || state.ws.readyState === 1) state.ws.close(1000, 'reconnect');
            } catch (_) {}
            state.ws = null;
        }
        state.connected = false;
        state.connecting = false;
        state.setupComplete = false;
    }

    async function startLiveSession(opts) {
        opts = opts || {};
        if (state.connecting || state.connected) return;
        state.userStopped = false;
        ensurePlayCtxUnlocked(true);

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setCharMode('error', 'میکروفون در این مرورگر در دسترس نیست');
            if (window.toast) window.toast('برای میکروفون، سایت را روی HTTPS باز کنید', 'error');
            return;
        }
        state.connecting = true;
        state.setupComplete = false;
        state.muted = (state.talkMode === 'hold' && !state.holding);
        if (!opts.isReconnect) {
            state.reconnectTries = 0;
            state.pendingHoldQueue = [];
        }
        updateControlsUI();
        setCharMode(opts.isReconnect ? 'reconnecting' : 'reconnecting', opts.isReconnect ? 'در حال اتصال مجدد...' : 'در حال آماده‌سازی هم‌سخن...');

        try {
            if (!state.micStream || !state.micCtx) {
                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
                });
                state.micStream = stream;
                ensurePlayCtxUnlocked();

                const AC = window.AudioContext || window.webkitAudioContext;
                state.micCtx = new AC();
                if (state.micCtx.state === 'suspended') await state.micCtx.resume();
                state.micSource = state.micCtx.createMediaStreamSource(stream);
                const proc = state.micCtx.createScriptProcessor(2048, 1, 1);
                state.micProc = proc;
                const silentGain = state.micCtx.createGain();
                silentGain.gain.value = 0;
                state.micSilentGain = silentGain;
                state.micSource.connect(proc);
                proc.connect(silentGain);
                silentGain.connect(state.micCtx.destination);

                proc.onaudioprocess = function (ev) {
                    const pcm16 = downsampleToInt16(ev.inputBuffer.getChannelData(0), state.micCtx.sampleRate, 16000);
                    const input = ev.inputBuffer.getChannelData(0);
                    let sum = 0;
                    for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
                    const rms = Math.sqrt(sum / input.length);
                    // Buffer during Push-to-Talk while initial handshake completes!
                    if (state.talkMode === 'hold' && (state.holding || state.pendingHoldFlush) && (!state.setupComplete || !state.ws || state.ws.readyState !== 1)) {
                        if (state.pendingHoldQueue.length < 75) state.pendingHoldQueue.push(int16ToBase64(pcm16));
                        if (rms > (state.pttMaxRms || 0)) state.pttMaxRms = rms;
                        return;
                    }
                    if (!state.setupComplete || !state.ws || state.ws.readyState !== 1 || state.muted) return;
                    if (state.talkMode === 'tap') {
                        // Gentle echo gate: skip low speaker bleed during active playback, never block loud user speech
                        const guardActive = state.greetingPlaying || (state.activeSources.size > 0) || (Date.now() < state.postSpeakEchoGuardUntil);
                        if (guardActive && rms < 0.042) return;
                        if (state.greetingPlaying && rms >= 0.055) state.greetingPlaying = false;
                    }
                    if (state.talkMode === 'hold' && state.holding) {
                        state.pttAudioFrames = (state.pttAudioFrames || 0) + 1;
                        if (rms > (state.pttMaxRms || 0)) state.pttMaxRms = rms;
                    }
                    const stage = $('hsStage');
                    if (stage && state.activeSources.size === 0) {
                        stage.style.setProperty('--hs-mic-lvl', Math.min(1, rms * 11).toFixed(3));
                        if (rms > 0.008) {
                            state.vadSpeechActive = true;
                            state.vadLastSpeechAt = performance.now();
                            if (state.charMode !== 'listening') setCharMode('listening', 'گوش می‌دهم — صحبت کن');
                        } else if (state.vadSpeechActive && state.talkMode === 'tap' && (performance.now() - state.vadLastSpeechAt > 1100)) {
                            state.vadSpeechActive = false;
                            if (state.connected && !state.muted && state.activeSources.size === 0) {
                                setCharMode('thinking', 'سراج در حال تأمل...');
                            }
                        }
                    }
                    sendRealtimeFrame({ realtimeInput: { audio: { mimeType: 'audio/pcm;rate=16000', data: int16ToBase64(pcm16) } } });
                };
            }

            const liveModel = normalizeLiveModel(state.model);
            const voiceName = state.voice || 'Aoede';

            const ws = new WebSocket(LIVE_WS_BASE + '?model=' + encodeURIComponent(liveModel) + '&retry=' + encodeURIComponent(String(state.reconnectTries || 0)));
            state.ws = ws;

            ws.onopen = function () {
                const genCfg = {
                    responseModalities: ['AUDIO'],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName } } }
                };
                if (liveModel.indexOf('extended-thinking') >= 0) {
                    genCfg.thinkingConfig = { thinkingLevel: 'low' };
                }
                const rtCfg = (state.talkMode === 'hold')
                    ? { automaticActivityDetection: { disabled: true } }
                    : { automaticActivityDetection: { disabled: false, prefixPaddingMs: 100, silenceDurationMs: 700 } };

                const setupInner = {
                    model: 'models/' + liveModel,
                    generationConfig: genCfg,
                    realtimeInputConfig: rtCfg,
                    systemInstruction: { parts: [{ text: buildLiveSystemInstruction() }] },
                    inputAudioTranscription: {},
                    outputAudioTranscription: {}
                };
                if (state.resumeHandle) {
                    setupInner.sessionResumption = { handle: state.resumeHandle };
                }
                ws.send(JSON.stringify({ setup: setupInner }));
            };

            ws.onmessage = function (ev) { handleServerFrame(ev.data); };
            ws.onerror = function () {
                if (!state.userStopped) scheduleAutoReconnect('تلاش برای بازیابی اتصال...');
            };
            ws.onclose = function (ev) {
                const wasDesired = !state.userStopped;
                if (wasDesired) {
                    scheduleAutoReconnect('ارتباط افتاد — در حال اتصال مجدد...');
                } else {
                    stopLiveSession(true);
                    setCharMode('idle', 'هم‌صحبتی پایان یافت');
                }
            };
        } catch (err) {
            stopLiveSession(true);
            setCharMode('error', 'دسترسی میکروفون یا اتصال ممکن نشد');
            if (window.toast) window.toast('خطای هم‌سخن: ' + (err.message || 'دسترسی رد شد'), 'error');
        }
    }

    function scheduleHoldThinkingWatchdog() {
        if (state.thinkingWatchdog) clearTimeout(state.thinkingWatchdog);
        state.thinkingWatchdog = setTimeout(function () {
            state.thinkingWatchdog = null;
            if (state.talkMode === 'hold' && state.connected && !state.holding && state.activeSources.size === 0 && state.charMode === 'thinking') {
                setCharMode('muted', 'صدایی دریافت نشد — دکمه را نگه دار و واضح‌تر صحبت کن');
                updateControlsUI();
            }
        }, 7000);
    }

    function beginHoldSpeak() {
        ensurePlayCtxUnlocked(true);
        if (state.endHoldTimer) { clearTimeout(state.endHoldTimer); state.endHoldTimer = null; }
        if (state.thinkingWatchdog) { clearTimeout(state.thinkingWatchdog); state.thinkingWatchdog = null; }
        state.holding = true;
        state.pendingHoldFlush = false;
        state.pttHoldStartAt = Date.now();
        state.pttAudioFrames = 0;
        state.pttMaxRms = 0;
        state.muted = false;
        state.greetingPlaying = false;
        clearPlaybackQueue();
        if (state.pttHoldTicker) clearInterval(state.pttHoldTicker);
        state.pttHoldTicker = setInterval(function () {
            if (!state.holding) { clearInterval(state.pttHoldTicker); state.pttHoldTicker = null; return; }
            updateControlsUI();
        }, 350);
        if (state.micCtx && state.micCtx.state === 'suspended') {
            state.micCtx.resume().catch(function () {});
        }
        if (!state.connected && !state.connecting && !state.reconnecting) {
            state.pendingHoldQueue = [];
            updateControlsUI();
            startLiveSession({ initialHold: true });
            return;
        }
        if (state.setupComplete) {
            if (!state.pttActivityOpen) {
                state.pttActivityOpen = true;
                sendRealtimeFrame({ realtimeInput: { activityStart: {} } });
            }
            setCharMode('listening', 'گوش می‌دهم — تا پایان صحبت نگه دار...');
        }
        updateControlsUI();
    }

    function endHoldSpeak() {
        if (!state.holding) return;
        state.holding = false;
        if (state.pttHoldTicker) { clearInterval(state.pttHoldTicker); state.pttHoldTicker = null; }
        const holdDurationMs = Date.now() - (state.pttHoldStartAt || Date.now());
        if (!state.setupComplete) {
            // If user just clicked briefly before connection completed, connect cleanly & stay ready instead of throwing away empty turn
            if (holdDurationMs < 480 && state.pendingHoldQueue.length < 3) {
                state.pendingHoldFlush = false;
                state.pendingHoldQueue = [];
                setCharMode('reconnecting', 'در حال اتصال — پس از اتصال دکمه را نگه دار...');
            } else {
                state.pendingHoldFlush = true;
                setCharMode('thinking', 'در حال ارسال صدا به سراج...');
            }
            updateControlsUI();
            return;
        }
        updateControlsUI();
        if (state.endHoldTimer) clearTimeout(state.endHoldTimer);
        state.endHoldTimer = setTimeout(function () {
            state.endHoldTimer = null;
            if (state.holding) return;
            state.muted = true;
            if (state.setupComplete && state.pttActivityOpen) {
                state.pttActivityOpen = false;
                sendRealtimeFrame({ realtimeInput: { activityEnd: {} } });
                if (holdDurationMs < 260 && state.pttMaxRms < 0.005) {
                    setCharMode('muted', 'خیلی کوتاه بود — هنگام صحبت دکمه را نگه دار');
                } else {
                    setCharMode('thinking', 'سراج در حال تأمل و پاسخ...');
                    scheduleHoldThinkingWatchdog();
                }
            } else {
                setCharMode('muted', 'برای صحبت دوباره دکمه را نگه دار');
            }
            updateControlsUI();
        }, 220);
    }

    function stopLiveSession(silentStatus) {
        state.userStopped = true;
        state.reconnecting = false;
        state.greetingPlaying = false;
        state.pendingHoldFlush = false;
        state.pttActivityOpen = false;
        if (state.pttHoldTicker) { clearInterval(state.pttHoldTicker); state.pttHoldTicker = null; }
        if (state.endHoldTimer) { clearTimeout(state.endHoldTimer); state.endHoldTimer = null; }
        if (state.thinkingWatchdog) { clearTimeout(state.thinkingWatchdog); state.thinkingWatchdog = null; }
        if (state.greetingSafetyTimer) { clearTimeout(state.greetingSafetyTimer); state.greetingSafetyTimer = null; }
        state.resumeHandle = '';
        if (state.reconnectTimer) { clearTimeout(state.reconnectTimer); state.reconnectTimer = null; }
        if (state.thinkingTimer) { clearTimeout(state.thinkingTimer); state.thinkingTimer = null; }
        clearPlaybackQueue();
        if (state.micProc) {
            try { state.micProc.disconnect(); } catch (_) {}
            state.micProc.onaudioprocess = null;
            state.micProc = null;
        }
        if (state.micSilentGain) { try { state.micSilentGain.disconnect(); } catch (_) {} state.micSilentGain = null; }
        if (state.micSource) { try { state.micSource.disconnect(); } catch (_) {} state.micSource = null; }
        if (state.micCtx) { try { state.micCtx.close(); } catch (_) {} state.micCtx = null; }
        if (state.micStream) {
            try { state.micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
            state.micStream = null;
        }
        cleanupWsOnly();
        state.muted = false;
        state.holding = false;
        state.vadSpeechActive = false;
        state.pendingHoldQueue = [];
        updateControlsUI();
        if (!silentStatus) setCharMode('idle', 'آماده هم‌صحبتی زنده با سراج');
    }

    /* ═══ VOICE SAMPLE TEST («تست صدا») ═══ */
    async function synthesizeSampleViaLiveWs(vObj) {
        return new Promise((resolve, reject) => {
            let done = false;
            const chunks = [];
            const wsUrl = (WORKER_BASE.replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:')) + '/live/ws?retry=tts';
            let sock;
            try { sock = new WebSocket(wsUrl); } catch (e) { reject(e); return; }
            const timer = setTimeout(() => {
                if (done) return;
                done = true;
                try { sock.close(); } catch (_) {}
                if (chunks.length) finishAudio(); else reject(new Error('Live sample timeout'));
            }, 9500);
            function finishAudio() {
                let total = 0;
                chunks.forEach(c => { total += c.length; });
                const pcm = new Uint8Array(total);
                let off = 0;
                chunks.forEach(c => { pcm.set(c, off); off += c.length; });
                let bin = '';
                for (let i = 0; i < pcm.length; i++) bin += String.fromCharCode(pcm[i]);
                resolve({ audioBase64: btoa(bin), mimeType: 'audio/pcm;rate=24000' });
            }
            sock.onopen = function () {
                sock.send(JSON.stringify({
                    setup: {
                        model: 'models/gemini-3.8-live',
                        generationConfig: {
                            responseModalities: ['AUDIO'],
                            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: vObj.id } } }
                        },
                        systemInstruction: { parts: [{ text: 'فقط همین یک جمله کوتاه فارسی را بدون توضیح اضافه با لحن گرم بخوان.' }] }
                    }
                }));
            };
            sock.onmessage = async function (ev) {
                let txt = '';
                if (typeof ev.data === 'string') txt = ev.data;
                else if (ev.data instanceof Blob) txt = await ev.data.text();
                let obj = null;
                try { obj = JSON.parse(txt); } catch (_) { return; }
                if (obj.setupComplete) {
                    sock.send(JSON.stringify({
                        realtimeInput: { text: vObj.sample }
                    }));
                    return;
                }
                if (obj.serverContent && obj.serverContent.modelTurn && Array.isArray(obj.serverContent.modelTurn.parts)) {
                    for (const p of obj.serverContent.modelTurn.parts) {
                        if (p.inlineData && p.inlineData.data) {
                            const b = atob(p.inlineData.data);
                            const arr = new Uint8Array(b.length);
                            for (let i = 0; i < b.length; i++) arr[i] = b.charCodeAt(i);
                            chunks.push(arr);
                        }
                    }
                }
                if (obj.serverContent && obj.serverContent.turnComplete && !done) {
                    done = true;
                    clearTimeout(timer);
                    try { sock.close(); } catch (_) {}
                    if (chunks.length) finishAudio(); else reject(new Error('Empty Live audio'));
                }
            };
            sock.onerror = function () {
                if (done) return;
                done = true;
                clearTimeout(timer);
                reject(new Error('Live sample socket error'));
            };
            sock.onclose = function () {
                if (done) return;
                done = true;
                clearTimeout(timer);
                if (chunks.length) finishAudio(); else reject(new Error('Live sample closed early'));
            };
        });
    }

    window.testLiveVoice = async function (voiceIdOverride) {
        const vid = voiceIdOverride || state.voice || 'Aoede';
        const vObj = VOICE_OPTIONS.find(v => v.id === vid) || VOICE_OPTIONS[0];
        if (state.testingVoice) {
            if (state.testAudioEl) { try { state.testAudioEl.pause(); } catch (_) {} state.testAudioEl = null; }
            state.testingVoice = false;
            updateControlsUI();
            if (!state.connected) setCharMode('idle', 'آماده هم‌صحبتی زنده با سراج');
            return;
        }
        ensurePlayCtxUnlocked();
        state.testingVoice = true;
        updateControlsUI();
        setCharMode('speaking', 'پخش نمونه صدای «' + vObj.name + '»...');
        try {
            let data = null;
            try {
                const res = await fetch(WORKER_BASE + '/tools/tts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: vObj.sample, voiceName: vObj.id })
                });
                const parsed = await res.json();
                if (res.ok && parsed && parsed.audioBase64) data = parsed;
            } catch (_) {}
            if (!data || !data.audioBase64) {
                data = await synthesizeSampleViaLiveWs(vObj);
            }
            if (!data || !data.audioBase64) throw new Error('خطای تست صدا');
            const bin = atob(data.audioBase64);
            const pcmBytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) pcmBytes[i] = bin.charCodeAt(i);
            // Wrap raw PCM/WAV safely via helper or Audio
            let blobUrl = '';
            const rateM = String(data.mimeType || '').match(/rate=(\d+)/i);
            const sampleRate = rateM ? parseInt(rateM[1], 10) : 24000;
            if (typeof window._pcm16ToWavBlobUrl === 'function') {
                blobUrl = window._pcm16ToWavBlobUrl(data.audioBase64, sampleRate);
            } else {
                const isRiff = pcmBytes.length > 4 && pcmBytes[0] === 0x52 && pcmBytes[1] === 0x49 && pcmBytes[2] === 0x46 && pcmBytes[3] === 0x46;
                if (isRiff) {
                    blobUrl = URL.createObjectURL(new Blob([pcmBytes], { type: 'audio/wav' }));
                } else {
                    const hdr = new ArrayBuffer(44);
                    const dv = new DataView(hdr);
                    const ws = (o, s) => { for (let idx = 0; idx < s.length; idx++) dv.setUint8(o + idx, s.charCodeAt(idx)); };
                    ws(0, 'RIFF'); dv.setUint32(4, 36 + pcmBytes.length, true); ws(8, 'WAVE'); ws(12, 'fmt ');
                    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
                    dv.setUint32(24, sampleRate, true); dv.setUint32(28, sampleRate * 2, true); dv.setUint16(32, 2, true);
                    dv.setUint16(34, 16, true); ws(36, 'data'); dv.setUint32(40, pcmBytes.length, true);
                    blobUrl = URL.createObjectURL(new Blob([hdr, pcmBytes], { type: 'audio/wav' }));
                }
            }
            const audio = new Audio(blobUrl);
            audio.volume = 1.0;
            state.testAudioEl = audio;
            state.testAudioUrl = blobUrl;
            const cleanup = function () {
                state.testingVoice = false;
                if (state.testAudioUrl) { try { URL.revokeObjectURL(state.testAudioUrl); } catch (_) {} state.testAudioUrl = ''; }
                state.testAudioEl = null;
                updateControlsUI();
                if (!state.connected) setCharMode('idle', 'آماده هم‌صحبتی زنده با سراج');
                else setCharMode(state.muted ? 'muted' : 'listening', 'گوش می‌دهم — صحبت کن');
            };
            audio.onended = cleanup;
            audio.onerror = cleanup;
            await audio.play();
        } catch (err) {
            state.testingVoice = false;
            updateControlsUI();
            if (!state.connected) setCharMode('idle', 'آماده هم‌صحبتی زنده با سراج');
            if (window.toast) window.toast('تست صدا ناموفق بود: ' + (err.message || 'خطا'), 'error');
        }
    };

    /* ═══ PUBLIC APIS ═══ */
    window.__LIVE_VOICE_OPTIONS = VOICE_OPTIONS;
    window.__LIVE_MODEL_OPTIONS = MODEL_OPTIONS;
    window.__LIVE_SKILL_OPTIONS = SKILL_OPTIONS;
    window.__getLiveSkillState = function () { return { activeSkill: state.activeSkill, talkMode: state.talkMode }; };
    window.renderLivePage = renderLivePage;
    window.openLiveVoiceCall = function () {
        if (typeof window.switchView === 'function') window.switchView('live');
    };
    window.toggleLiveConnection = function () {
        ensurePlayCtxUnlocked();
        if (state.connected || state.connecting || state.reconnecting) stopLiveSession(false);
        else startLiveSession();
    };
    window.__handleSecondaryLiveBtn = function () {
        if (state.talkMode === 'hold') {
            if (state.connected || state.connecting || state.reconnecting) stopLiveSession(false);
        } else {
            window.toggleLiveMute();
        }
    };
    window.toggleLiveMute = function () {
        if (!state.connected) return;
        state.muted = !state.muted;
        if (state.muted) {
            sendRealtimeFrame({ realtimeInput: { audioStreamEnd: true } });
            setCharMode('thinking', 'در حال دریافت پاسخ...');
            setTimeout(function () {
                if (state.connected && state.muted && state.activeSources.size === 0 && state.charMode !== 'speaking') {
                    setCharMode('muted', 'میکروفون بسته است');
                }
            }, 900);
        } else {
            setCharMode('listening', 'گوش می‌دهم — صحبت کن');
        }
        updateControlsUI();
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
        window.__setLiveVoicePref(v);
    };
    window.__pickLiveModel = function (m, ev) {
        if (ev) ev.stopPropagation();
        closeAllLiveDropdowns();
        window.__setLiveModelPref(m);
    };
    window.__setLiveVoicePref = function (v) {
        state.voice = v || 'Aoede';
        localStorage.setItem('siraj_live_voice', state.voice);
        syncPrefToSettings('liveVoice', state.voice);
        updateControlsUI();
        if (state.connected || state.connecting) {
            state.reconnecting = true;
            state.resumeHandle = '';
            setCharMode('reconnecting', 'در حال تغییر گوینده و اتصال مجدد...');
            updateControlsUI();
            cleanupWsOnly();
            setTimeout(function () { if (!state.userStopped) startLiveSession({ isReconnect: true }); }, 280);
        }
    };
    window.__setLiveModelPref = function (m) {
        state.model = normalizeLiveModel(m);
        localStorage.setItem('siraj_live_model', state.model);
        syncPrefToSettings('liveModel', state.model);
        updateControlsUI();
        if (state.connected || state.connecting) {
            state.reconnecting = true;
            state.resumeHandle = '';
            setCharMode('reconnecting', 'در حال تغییر مدل و اتصال مجدد...');
            updateControlsUI();
            cleanupWsOnly();
            setTimeout(function () { if (!state.userStopped) startLiveSession({ isReconnect: true }); }, 280);
        }
    };
    window.__setLiveTalkModePref = function (mode) {
        const nextMode = (mode === 'hold') ? 'hold' : 'tap';
        const changed = nextMode !== state.talkMode;
        state.talkMode = nextMode;
        localStorage.setItem('siraj_live_talk_mode', state.talkMode);
        syncPrefToSettings('liveTalkMode', state.talkMode);
        state.holding = false;
        if (changed && (state.connected || state.connecting)) {
            state.reconnecting = true;
            setCharMode('reconnecting', 'در حال تنظیم حالت صحبت و اتصال مجدد...');
            updateControlsUI();
            cleanupWsOnly();
            setTimeout(function () { if (!state.userStopped) startLiveSession({ isReconnect: true }); }, 280);
        } else {
            updateControlsUI();
        }
    };
    window.__toggleLiveTalkMode = function () {
        const next = state.talkMode === 'hold' ? 'tap' : 'hold';
        window.__setLiveTalkModePref(next);
        if (window.toast) window.toast(next === 'hold' ? 'حالت نگهداشتنی (Push-to-Talk) فعال شد' : 'حالت کلیکی پیوسته فعال شد', 'info');
    };
    window.clearLiveTranscript = function () {
        state.transcriptTurns = [];
        renderTranscriptIntoPanel();
    };
    window.sendLiveTextHint = function () {
        ensurePlayCtxUnlocked();
        const inp = $('hsTextHintInput');
        if (!inp) return;
        const text = inp.value.trim();
        if (!text) return;
        if (!state.connected || !state.ws || state.ws.readyState !== 1 || !state.setupComplete) {
            if (window.toast) window.toast('اول هم‌صحبتی را شروع کن', 'info');
            return;
        }
        sendRealtimeFrame({
            clientContent: {
                turns: [{ role: 'user', parts: [{ text: text }] }],
                turnComplete: true
            }
        });
        appendTranscript('user', text);
        closeTranscriptTurn('user');
        inp.value = '';
        setCharMode('thinking', 'سراج در حال تأمل...');
    };
})();
