/* ═══════════════════════════════════════════════════════════════
   SIRAJ HAM-SOKHAN (هم‌سخن) — Live Two-Way Voice Studio & Cute Robot
   Fixed AudioContext Gesture Unlock · Hybrid VAD & AudioStreamEnd
   Tap-to-Talk & Hold-to-Talk Modes · Custom Animated Dropdowns
   60fps Cute Round Minimal Robot with Listening / Thinking / Speaking Rig
   ═══════════════════════════════════════════════════════════════ */
(function () {
    const LIVE_WS_BASE = 'wss://siraj-proxy.hamedansarifar.workers.dev/live/ws';

    const VOICE_OPTIONS = [
        { id: 'Aoede', name: 'آئوده', vibe: 'گرم و صمیمی' },
        { id: 'Puck', name: 'پاک', vibe: 'پرانرژی و زنده' },
        { id: 'Kore', name: 'کوره', vibe: 'آرام و متین' },
        { id: 'Fenrir', name: 'فنریر', vibe: 'جدی و بم' },
        { id: 'Orus', name: 'اوروس', vibe: 'رسا و استوار' },
        { id: 'Zephyr', name: 'زفیر', vibe: 'روشن و ملایم' }
    ];

    const MODEL_OPTIONS = [
        { id: 'gemini-2.5-flash-native-audio-preview-12-2025', name: 'پایدار و طبیعی', vibe: 'پاسخ‌گویی روان و مطمئن' },
        { id: 'gemini-3.1-flash-live-preview', name: 'چابک و سریع', vibe: 'پاسخ فوری و سبک' },
        { id: 'gemini-3.8-live-extended-thinking', name: 'تأمل و تحلیل عمیق', vibe: 'تحلیل چندمرحله‌ای' }
    ];

    function normalizeLiveModel(m) {
        if (!m || m === 'gemini-3.8-live') return 'gemini-2.5-flash-native-audio-preview-12-2025';
        return m;
    }

    const state = {
        rendered: false,
        connected: false,
        connecting: false,
        setupComplete: false,
        muted: false,
        talkMode: localStorage.getItem('siraj_live_talk_mode') || 'tap', // 'tap' | 'hold'
        holding: false,
        voice: localStorage.getItem('siraj_live_voice') || 'Aoede',
        model: normalizeLiveModel(localStorage.getItem('siraj_live_model')),
        charMode: 'idle', // 'idle' | 'listening' | 'thinking' | 'speaking' | 'muted' | 'error'
        ws: null,
        micStream: null,
        micCtx: null,
        micSource: null,
        micProc: null,
        playCtx: null,
        analyser: null,
        freqData: null,
        nextPlayTime: 0,
        activeSources: new Set(),
        activeUserTurn: null,
        activeBotTurn: null,
        thinkingTimer: null,
        vadSpeechActive: false,
        vadLastSpeechAt: 0,
        vadEndTimer: null,
        mouthOpenSmooth: 0,
        rafId: 0,
        rig: {
            headY: 0, headRot: 0, headScale: 1,
            gazeX: 0, gazeY: 0,
            rHandX: 214, rHandY: 190, rHandRot: 12,
            lHandY: 190, lHandRot: -12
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

    function updateControlsUI() {
        const primaryBtn = $('hsConnectBtn');
        const primaryLbl = $('hsConnectLabel');
        const secBtn = $('hsMuteBtn');
        const secLbl = $('hsMuteLabel');
        const modeBtn = $('hsTalkModeBtn');
        const modeLbl = $('hsTalkModeLabel');
        const navBtn = document.querySelector('.bottom-nav-btn[data-view="live"]');

        if (modeBtn && modeLbl) {
            modeBtn.classList.toggle('hold-active', state.talkMode === 'hold');
            modeLbl.textContent = state.talkMode === 'hold' ? 'حالت: نگهداشتنی (Hold)' : 'حالت: کلیکی (مداوم)';
        }

        if (primaryBtn && primaryLbl) {
            primaryBtn.classList.toggle('connected', state.talkMode === 'tap' && state.connected);
            primaryBtn.classList.toggle('ptt-holding', state.talkMode === 'hold' && state.holding);
            primaryBtn.disabled = state.connecting && state.talkMode === 'tap';

            if (state.talkMode === 'hold') {
                primaryLbl.textContent = state.holding
                    ? 'در حال صحبت... (رها کن)'
                    : (state.connecting ? 'در حال برقراری...' : 'نگه‌دار و صحبت کن');
            } else {
                primaryLbl.textContent = state.connecting
                    ? 'در حال برقراری...'
                    : (state.connected ? 'پایان هم‌صحبتی' : 'شروع هم‌صحبتی');
            }
        }

        if (secBtn && secLbl) {
            if (state.talkMode === 'hold') {
                secBtn.disabled = !state.connected && !state.connecting;
                secBtn.classList.toggle('muted', false);
                secLbl.textContent = state.connected ? 'قطع اتصال' : 'میکروفون آماده';
            } else {
                secBtn.disabled = !state.connected;
                secBtn.classList.toggle('muted', state.muted);
                secLbl.textContent = state.muted ? 'میکروفون بسته' : 'میکروفون باز';
            }
        }

        // Update custom dropdown labels/active items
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

        if (navBtn) navBtn.classList.toggle('live-running', state.connected);
    }

    function closeAllLiveDropdowns(exceptId) {
        document.querySelectorAll('.hs-dd.open').forEach(el => {
            if (!exceptId || el.id !== exceptId) el.classList.remove('open');
        });
    }

    /* ═══ BUILD FULL PAGE (#view-live) ═══ */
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

        container.innerHTML =
            '<div class="hamsokhan-page">' +
                '<div class="hs-stage-col">' +
                    '<div class="hs-stage" id="hsStage" data-state="idle">' +
                        '<div class="hs-stage-aura" aria-hidden="true"></div>' +
                        '<div class="hs-top-bar">' +
                            '<div class="hs-status-pill">' +
                                '<span class="hs-status-dot" id="hsStatusDot" data-state="idle"></span>' +
                                '<span id="hsStatusText">آماده هم‌صحبتی زنده با سراج</span>' +
                            '</div>' +
                            '<button type="button" class="hs-talkmode-btn" id="hsTalkModeBtn" onclick="window.__toggleLiveTalkMode()" title="تغییر شیوه صحبت با دکمه">' +
                                '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>' +
                                '<span id="hsTalkModeLabel">حالت: کلیکی (مداوم)</span>' +
                            '</button>' +
                        '</div>' +

                        '<div class="hs-avatar-wrap">' +
                            '<svg class="hs-avatar-svg" id="hsAvatarSvg" data-state="idle" viewBox="0 0 280 280" fill="none" aria-label="ربات هم‌سخن سراج">' +
                                '<defs>' +
                                    '<radialGradient id="botShellGrad" cx="38%" cy="24%" r="76%">' +
                                        '<stop offset="0%" stop-color="#FFFFFF"/>' +
                                        '<stop offset="42%" stop-color="#E6EFFB"/>' +
                                        '<stop offset="78%" stop-color="#C0D0EA"/>' +
                                        '<stop offset="100%" stop-color="#8DA3C7"/>' +
                                    '</radialGradient>' +
                                    '<radialGradient id="botBodyGrad" cx="40%" cy="22%" r="76%">' +
                                        '<stop offset="0%" stop-color="#FFFFFF"/>' +
                                        '<stop offset="48%" stop-color="#DCE7F7"/>' +
                                        '<stop offset="100%" stop-color="#8FA4C7"/>' +
                                    '</radialGradient>' +
                                    '<linearGradient id="botVisorGrad" x1="0.2" y1="0" x2="0.8" y2="1">' +
                                        '<stop offset="0%" stop-color="#0A1226"/>' +
                                        '<stop offset="55%" stop-color="#111E3C"/>' +
                                        '<stop offset="100%" stop-color="#1A2C54"/>' +
                                    '</linearGradient>' +
                                    '<linearGradient id="botVisorRim" x1="0" y1="0" x2="0" y2="1">' +
                                        '<stop offset="0%" stop-color="#93C5FD" stop-opacity="0.48"/>' +
                                        '<stop offset="100%" stop-color="#3B82F6" stop-opacity="0.12"/>' +
                                    '</linearGradient>' +
                                    '<radialGradient id="botEyeGlow" cx="46%" cy="42%" r="58%">' +
                                        '<stop offset="0%" stop-color="#F0F9FF"/>' +
                                        '<stop offset="58%" stop-color="#38BDF8"/>' +
                                        '<stop offset="100%" stop-color="#0284C7"/>' +
                                    '</radialGradient>' +
                                    '<linearGradient id="botAccentGrad" x1="0" y1="0" x2="1" y2="1">' +
                                        '<stop offset="0%" stop-color="#93C5FD"/>' +
                                        '<stop offset="50%" stop-color="#3B82F6"/>' +
                                        '<stop offset="100%" stop-color="#1D4ED8"/>' +
                                    '</linearGradient>' +
                                    '<radialGradient id="botHandGrad" cx="35%" cy="25%" r="75%">' +
                                        '<stop offset="0%" stop-color="#FFFFFF"/>' +
                                        '<stop offset="58%" stop-color="#DEE8F7"/>' +
                                        '<stop offset="100%" stop-color="#98ADCE"/>' +
                                    '</radialGradient>' +
                                    '<filter id="botDrop3d" x="-25%" y="-25%" width="150%" height="160%">' +
                                        '<feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#020617" flood-opacity="0.28"/>' +
                                    '</filter>' +
                                '</defs>' +

                                '<!-- Minimal Ambient Resonance Ring -->' +
                                '<circle class="hs-ring hs-ring-1" cx="140" cy="136" r="102" stroke="currentColor" stroke-width="0.9" stroke-dasharray="3 9"/>' +

                                '<!-- Soft Ground Contact Shadow -->' +
                                '<ellipse id="hsBotShadow" cx="140" cy="252" rx="44" ry="7.5" fill="#020617" opacity="0.26"/>' +

                                '<!-- Minimal 3D Capsule Torso -->' +
                                '<g id="hsBotBodyGroup" filter="url(#botDrop3d)">' +
                                    '<ellipse cx="140" cy="204" rx="37" ry="31" fill="url(#botBodyGrad)"/>' +
                                    '<path d="M118 186 Q140 179 162 186" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.52" fill="none"/>' +
                                    '<circle id="hsChestLed" cx="140" cy="204" r="5" fill="url(#botAccentGrad)"/>' +
                                    '<circle cx="139" cy="203" r="1.9" fill="#FFFFFF" opacity="0.88"/>' +
                                '</g>' +

                                '<!-- Left Minimal 3D Sphere-Pill Hand -->' +
                                '<g id="hsLeftHand" transform="translate(68,192) rotate(-10)" filter="url(#botDrop3d)">' +
                                    '<rect x="-11" y="-15" width="22" height="30" rx="11" fill="url(#botHandGrad)"/>' +
                                    '<ellipse cx="-3" cy="-6" rx="3.4" ry="6.5" fill="#FFFFFF" opacity="0.65"/>' +
                                '</g>' +

                                '<!-- Minimal 3D Rounded Head + Glossy Visor -->' +
                                '<g id="hsBotHeadGroup" filter="url(#botDrop3d)">' +
                                    '<line x1="140" y1="70" x2="140" y2="54" stroke="#A6B9D8" stroke-width="3.6" stroke-linecap="round"/>' +
                                    '<circle id="hsAntennaTip" cx="140" cy="49" r="6.8" fill="url(#botAccentGrad)"/>' +
                                    '<circle cx="138" cy="47" r="2.1" fill="#FFFFFF" opacity="0.85"/>' +

                                    '<!-- Smooth Ear Pods -->' +
                                    '<rect x="65" y="110" width="12" height="28" rx="6" fill="url(#botAccentGrad)"/>' +
                                    '<rect x="203" y="110" width="12" height="28" rx="6" fill="url(#botAccentGrad)"/>' +

                                    '<!-- Sculpted 3D Head Shell -->' +
                                    '<rect x="74" y="68" width="132" height="106" rx="53" fill="url(#botShellGrad)"/>' +
                                    '<path d="M100 81 Q140 70 180 81" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" opacity="0.68" fill="none"/>' +
                                    '<path d="M98 164 Q140 173 182 164" stroke="#64748B" stroke-width="2" stroke-linecap="round" opacity="0.22" fill="none"/>' +

                                    '<!-- Embedded Dark Glass Visor -->' +
                                    '<rect x="89" y="88" width="102" height="71" rx="34" fill="url(#botVisorGrad)" stroke="url(#botVisorRim)" stroke-width="1.6"/>' +
                                    '<path d="M106 96 Q140 90 174 96" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.18" fill="none"/>' +

                                    '<!-- Minimal 3D Soft-Glow Eyes -->' +
                                    '<g id="hsEyeGazeGroup">' +
                                        '<g id="hsEyeLeftWrap" transform="translate(116,119)">' +
                                            '<ellipse id="hsEyeLeft" cx="0" cy="0" rx="9.6" ry="11.6" fill="url(#botEyeGlow)"/>' +
                                            '<circle cx="-2.6" cy="-3.6" r="3" fill="#FFFFFF" opacity="0.92"/>' +
                                        '</g>' +
                                        '<g id="hsEyeRightWrap" transform="translate(164,119)">' +
                                            '<ellipse id="hsEyeRight" cx="0" cy="0" rx="9.6" ry="11.6" fill="url(#botEyeGlow)"/>' +
                                            '<circle cx="-2.6" cy="-3.6" r="3" fill="#FFFFFF" opacity="0.92"/>' +
                                        '</g>' +
                                    '</g>' +

                                    '<!-- Smooth Visor Mouth -->' +
                                    '<g id="hsBotMouthGroup">' +
                                        '<rect id="hsMouthPill" x="131" y="140" width="18" height="3" rx="1.5" fill="#7DD3FC" opacity="0"/>' +
                                        '<path id="hsMouthCurve" d="M129 142 Q140 149 151 142" stroke="#7DD3FC" stroke-width="3" stroke-linecap="round" fill="none"/>' +
                                    '</g>' +
                                '</g>' +

                                '<!-- Right Minimal 3D Sphere-Pill Hand (Listener / Thinker Pose) -->' +
                                '<g id="hsRightHand" transform="translate(212,192) rotate(10)" filter="url(#botDrop3d)">' +
                                    '<rect x="-11" y="-15" width="22" height="30" rx="11" fill="url(#botHandGrad)"/>' +
                                    '<ellipse cx="-3" cy="-6" rx="3.4" ry="6.5" fill="#FFFFFF" opacity="0.65"/>' +
                                '</g>' +
                            '</svg>' +
                        '</div>' +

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

                        '<div class="hs-config-pills">' +
                            '<div class="hs-dd" id="hsVoiceDD">' +
                                '<button type="button" class="hs-dd-trigger" onclick="window.__toggleLiveDD(\'hsVoiceDD\', event)">' +
                                    '<span class="hs-dd-lbl">گوینده:</span>' +
                                    '<span class="hs-dd-val" id="hsVoiceVal">' + vObj.name + '</span>' +
                                    '<svg class="hs-dd-caret" viewBox="0 0 24 24"><path d="m18 15-6-6-6 6"/></svg>' +
                                '</button>' +
                                '<div class="hs-dd-panel">' + voiceOptsHtml + '</div>' +
                            '</div>' +
                            '<div class="hs-dd" id="hsModelDD">' +
                                '<button type="button" class="hs-dd-trigger" onclick="window.__toggleLiveDD(\'hsModelDD\', event)">' +
                                    '<span class="hs-dd-lbl">تفکر:</span>' +
                                    '<span class="hs-dd-val" id="hsModelVal">' + mObj.name + '</span>' +
                                    '<svg class="hs-dd-caret" viewBox="0 0 24 24"><path d="m18 15-6-6-6 6"/></svg>' +
                                '</button>' +
                                '<div class="hs-dd-panel">' + modelOptsHtml + '</div>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>' +

                '<div class="hs-chat-col">' +
                    '<div class="hs-transcript-head">' +
                        '<span>متن گفتگوی زنده</span>' +
                        '<button type="button" class="hs-clear-btn" onclick="clearLiveTranscript()">پاک کردن متن</button>' +
                    '</div>' +
                    '<div class="hs-transcript-box" id="hsTranscriptBox">' +
                        '<div class="hs-transcript-empty">دکمه گفتگو را بزن یا روی حالت «نگهداشتنی» بگذار و فارسی یا عربی حرف بزن.<br>ربات هنگام شنیدن گوش تیز می‌کند، هنگام تأمل دست به چانه می‌گیرد و هم‌زمان با صدا لب می‌زند!</div>' +
                    '</div>' +
                    '<form class="hs-text-nudge" onsubmit="event.preventDefault();sendLiveTextHint()">' +
                        '<input type="text" id="hsTextHintInput" placeholder="متن یا سؤال کمکی حین صحبت بنویس..." autocomplete="off">' +
                        '<button type="submit">ارسال</button>' +
                    '</form>' +
                '</div>' +
            '</div>';

        bindTalkButtonEvents();
        updateControlsUI();
        startRigLoop();
    }

    function bindTalkButtonEvents() {
        const btn = $('hsConnectBtn');
        if (!btn || btn.dataset.boundTalk === '1') return;
        btn.dataset.boundTalk = '1';

        btn.addEventListener('pointerdown', function (e) {
            if (state.talkMode !== 'hold') return;
            e.preventDefault();
            try { btn.setPointerCapture(e.pointerId); } catch (_) {}
            beginHoldSpeak();
        });
        const onRel = function () {
            if (state.talkMode !== 'hold') return;
            endHoldSpeak();
        };
        btn.addEventListener('pointerup', onRel);
        btn.addEventListener('pointercancel', onRel);
        btn.addEventListener('click', function () {
            if (state.talkMode === 'tap') window.toggleLiveConnection();
        });
    }

    document.addEventListener('click', function (e) {
        if (!e.target.closest('.hs-dd')) closeAllLiveDropdowns();
    });

    /* Spacebar Push-to-Talk shortcut when in Hold Mode inside #view-live */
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

    /* ═══ 60FPS MINIMAL 3D ROBOT SPRING RIG + ORGANIC BLINK + LIP-SYNC ═══ */
    function startRigLoop() {
        if (state.rafId) return;
        let nextBlinkAt = performance.now() + 2600;
        let blinkStartAt = 0;
        let isBlinking = false;
        const BLINK_MS = 270;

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
            const mCurve = $('hsMouthCurve');
            const mPill = $('hsMouthPill');
            const shadow = $('hsBotShadow');
            const led = $('hsChestLed');
            const antennaTip = $('hsAntennaTip');

            // 1. Live audio analysis for smooth visor mouth animation
            let rawAmp = 0;
            if (state.charMode === 'speaking' && state.analyser && state.freqData && state.activeSources.size > 0) {
                state.analyser.getByteFrequencyData(state.freqData);
                let low = 0, mid = 0, high = 0;
                const bins = state.freqData.length;
                for (let i = 1; i < bins; i++) {
                    const v = state.freqData[i] / 255;
                    if (i < 8) low += v;
                    else if (i < 24) mid += v;
                    else high += v;
                }
                rawAmp = Math.min(1, Math.max(0, ((low * 0.35 + mid * 0.6 + high * 0.25) / 13) * 1.95));
            }
            const mRate = rawAmp > state.mouthOpenSmooth ? 0.38 : 0.22;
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
                    nextBlinkAt = now + 2900 + Math.random() * 2800;
                } else {
                    const p = elapsed / BLINK_MS;
                    // Smooth bell curve ease-in-out
                    blinkFactor = Math.pow(Math.sin(p * Math.PI), 1.55);
                }
            }
            const eyeScaleY = Math.max(0.11, 1 - blinkFactor * 0.89);
            if (eyeL) eyeL.setAttribute('transform', 'translate(116,119) scale(1,' + eyeScaleY.toFixed(3) + ')');
            if (eyeR) eyeR.setAttribute('transform', 'translate(164,119) scale(1,' + eyeScaleY.toFixed(3) + ')');

            // 3. Target poses for each state
            const floatY = Math.sin(t * 2.1) * 3.2;
            let tHeadY = floatY;
            let tHeadRot = Math.sin(t * 1.1) * 1.4;
            let tHeadScale = 1;
            let tGazeX = 0, tGazeY = 0;
            // Right hand default at resting side (cx 212, cy 192)
            let tRHX = 212, tRHY = 192 + floatY * 0.85, tRHRot = 10 + Math.sin(t * 1.8) * 2.5;
            let tLHY = 192 + floatY * 0.85, tLHRot = -10 - Math.sin(t * 1.8) * 2.5;

            if (state.charMode === 'listening') {
                // Lean forward + cute oval hand cupping right behind head / ear!
                tHeadY = floatY + 4.5;
                tHeadScale = 1.045;
                tHeadRot = -3.8 + Math.sin(t * 1.6) * 1.2;
                tGazeX = -1.2;
                tGazeY = 0.5;
                tRHX = 205;
                tRHY = 122 + Math.sin(t * 2.1) * 1.5;
                tRHRot = -26;
                tLHY = 193 + floatY * 0.6;
                tLHRot = -16;
            } else if (state.charMode === 'thinking') {
                // Lean slightly back + eyes roll UPWARD + cute oval hand smoothly under chin!
                tHeadY = floatY - 4.2;
                tHeadScale = 0.975;
                tHeadRot = 6.2 + Math.sin(t * 0.9) * 1.1;
                tGazeX = 3.2;
                tGazeY = -6.2;
                tRHX = 160;
                tRHY = 171 + floatY * 0.3;
                tRHRot = 30;
                tLHY = 194 + floatY * 0.5;
                tLHRot = -8;
            } else if (state.charMode === 'speaking') {
                // Animated speech bounce!
                tHeadY = floatY - state.mouthOpenSmooth * 3.6;
                tHeadRot = Math.sin(t * 3.2) * (1.8 + state.mouthOpenSmooth * 3.4);
                tHeadScale = 1 + state.mouthOpenSmooth * 0.025;
                tRHY = 180 - state.mouthOpenSmooth * 12;
                tRHRot = 24 + Math.sin(t * 5) * 8 * state.mouthOpenSmooth;
                tLHY = 182 - state.mouthOpenSmooth * 9;
                tLHRot = -22 - Math.sin(t * 5) * 7 * state.mouthOpenSmooth;
            }

            const sp = 0.14;
            state.rig.headY = lerp(state.rig.headY, tHeadY, sp);
            state.rig.headRot = lerp(state.rig.headRot, tHeadRot, sp);
            state.rig.headScale = lerp(state.rig.headScale, tHeadScale, sp);
            state.rig.gazeX = lerp(state.rig.gazeX, tGazeX, sp);
            state.rig.gazeY = lerp(state.rig.gazeY, tGazeY, sp);
            state.rig.rHandX = lerp(state.rig.rHandX, tRHX, sp);
            state.rig.rHandY = lerp(state.rig.rHandY, tRHY, sp);
            state.rig.rHandRot = lerp(state.rig.rHandRot, tRHRot, sp);
            state.rig.lHandY = lerp(state.rig.lHandY, tLHY, sp);
            state.rig.lHandRot = lerp(state.rig.lHandRot, tLHRot, sp);

            if (bodyG) bodyG.setAttribute('transform', 'translate(0,' + (state.rig.headY * 0.72).toFixed(2) + ')');
            if (headG) {
                const sc = state.rig.headScale.toFixed(4);
                headG.setAttribute('transform',
                    'translate(140,' + (126 + state.rig.headY).toFixed(2) + ') rotate(' + state.rig.headRot.toFixed(2) + ') scale(' + sc + ') translate(-140,-126)');
            }
            if (gazeG) gazeG.setAttribute('transform', 'translate(' + state.rig.gazeX.toFixed(2) + ',' + state.rig.gazeY.toFixed(2) + ')');
            if (rHand) rHand.setAttribute('transform', 'translate(' + state.rig.rHandX.toFixed(2) + ',' + state.rig.rHandY.toFixed(2) + ') rotate(' + state.rig.rHandRot.toFixed(2) + ')');
            if (lHand) lHand.setAttribute('transform', 'translate(68,' + state.rig.lHandY.toFixed(2) + ') rotate(' + state.rig.lHandRot.toFixed(2) + ')');
            if (shadow) shadow.setAttribute('rx', (48 - state.rig.headY * 0.7).toFixed(1));

            // 4. Color accent sync on LED / Antenna per state
            const accentCol = state.charMode === 'listening' ? '#10B981'
                : (state.charMode === 'thinking' ? '#A78BFA'
                : (state.charMode === 'speaking' ? '#60A5FA' : '#3B82F6'));
            if (led) led.setAttribute('fill', accentCol);
            if (antennaTip) antennaTip.setAttribute('fill', accentCol);

            // 5. Cute visor mouth geometry
            const o = state.mouthOpenSmooth;
            if (o > 0.045 && mPill && mCurve) {
                mCurve.style.opacity = '0';
                const mw = 16 + o * 14;
                const mh = 4.5 + o * 12.5;
                mPill.style.opacity = '0.96';
                mPill.setAttribute('x', (140 - mw / 2).toFixed(1));
                mPill.setAttribute('y', (143 - mh / 2).toFixed(1));
                mPill.setAttribute('width', mw.toFixed(1));
                mPill.setAttribute('height', mh.toFixed(1));
                mPill.setAttribute('rx', (Math.min(mw, mh) / 2).toFixed(1));
            } else if (mCurve && mPill) {
                mPill.style.opacity = '0';
                mCurve.style.opacity = '1';
                if (state.charMode === 'thinking') {
                    mCurve.setAttribute('d', 'M131 144 Q138 140 148 144');
                } else if (state.charMode === 'listening') {
                    mCurve.setAttribute('d', 'M131 142 Q140 148 149 142');
                } else {
                    mCurve.setAttribute('d', 'M128 142 Q140 150 152 142');
                }
            }
        };
        state.rafId = requestAnimationFrame(tick);
    }

    function ensureTranscriptReady() {
        const box = $('hsTranscriptBox');
        if (!box) return null;
        const empty = box.querySelector('.hs-transcript-empty');
        if (empty) empty.remove();
        return box;
    }

    function appendTranscript(role, chunk) {
        const box = ensureTranscriptReady();
        if (!box || !chunk) return;
        const isUser = role === 'user';
        let turnEl = isUser ? state.activeUserTurn : state.activeBotTurn;
        if (!turnEl) {
            turnEl = document.createElement('div');
            turnEl.className = 'hs-turn ' + (isUser ? 'user' : 'bot');
            const label = document.createElement('span');
            label.className = 'hs-turn-who';
            label.textContent = isUser ? 'شما' : 'سراج';
            const txt = document.createElement('div');
            txt.className = 'hs-turn-txt';
            turnEl.appendChild(label);
            turnEl.appendChild(txt);
            box.appendChild(turnEl);
            if (isUser) {
                state.activeUserTurn = turnEl;
                state.activeBotTurn = null;
            } else {
                state.activeBotTurn = turnEl;
                state.activeUserTurn = null;
            }
        }
        const txtNode = turnEl.querySelector('.hs-turn-txt');
        if (txtNode) txtNode.textContent += chunk;
        box.scrollTop = box.scrollHeight;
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

    /* CRITICAL FIX: Create and unlock AudioContext synchronously inside user click gesture */
    function ensurePlayCtxUnlocked() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!state.playCtx) {
            try {
                state.playCtx = new AC({ sampleRate: 24000 });
            } catch (_) {
                state.playCtx = new AC();
            }
            state.analyser = state.playCtx.createAnalyser();
            state.analyser.fftSize = 128;
            state.analyser.smoothingTimeConstant = 0.52;
            state.freqData = new Uint8Array(state.analyser.frequencyBinCount);
            state.analyser.connect(state.playCtx.destination);
            state.nextPlayTime = state.playCtx.currentTime;
        }
        if (state.playCtx.state === 'suspended') {
            state.playCtx.resume().catch(function () {});
        }
        try {
            const silent = state.playCtx.createBuffer(1, 1, state.playCtx.sampleRate);
            const sSrc = state.playCtx.createBufferSource();
            sSrc.buffer = silent;
            sSrc.connect(state.playCtx.destination);
            sSrc.start(0);
        } catch (_) {}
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
        const ctx = ensurePlayCtxUnlocked();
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
        setCharMode('speaking', 'سراج در حال پاسخ‌گویی...');

        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(state.analyser);
        const startBuf = function () {
            const now = ctx.currentTime;
            const startAt = Math.max(now + 0.02, state.nextPlayTime);
            state.nextPlayTime = startAt + audioBuf.duration;
            state.activeSources.add(src);
            src.onended = function () {
                state.activeSources.delete(src);
                if (state.activeSources.size === 0 && state.connected) {
                    if (state.talkMode === 'hold' && !state.holding) {
                        setCharMode('muted', 'برای صحبت دکمه را نگه‌دار');
                    } else {
                        setCharMode(state.muted ? 'muted' : 'listening', state.muted ? 'میکروفون بسته است' : 'گوش می‌دهم — صحبت کن');
                    }
                }
            };
            src.start(startAt);
        };
        if (ctx.state === 'suspended') {
            ctx.resume().then(startBuf).catch(startBuf);
        } else {
            startBuf();
        }
    }

    function sendAudioStreamEndSignal() {
        state.vadSpeechActive = false;
        if (state.vadEndTimer) { clearTimeout(state.vadEndTimer); state.vadEndTimer = null; }
        if (state.ws && state.ws.readyState === 1 && state.setupComplete) {
            try { state.ws.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } })); } catch (_) {}
        }
    }

    function buildLiveSystemInstruction() {
        const base = (typeof window.getSystemPrompt === 'function') ? window.getSystemPrompt() : '';
        const cleanBase = base.length > 1800 ? base.slice(0, 1800) : base;
        return (cleanBase ? cleanBase + '\n\n' : '') +
            'حالت فعلی: «هم‌سخن» (گفتگوی صوتی زنده دوطرفه فارسی و عربی). پاسخ‌هایت را کوتاه، گرم، طبیعی و گفتاری بیان کن.';
    }

    async function handleServerFrame(raw) {
        let str = '';
        if (typeof raw === 'string') str = raw;
        else if (raw instanceof Blob) str = await raw.text();
        else if (raw instanceof ArrayBuffer) str = new TextDecoder().decode(raw);
        if (!str) return;

        let msg;
        try { msg = JSON.parse(str); } catch (_) { return; }

        if (msg.setupComplete !== undefined) {
            state.setupComplete = true;
            state.connected = true;
            state.connecting = false;
            ensurePlayCtxUnlocked();
            updateControlsUI();
            if (state.talkMode === 'hold' && !state.holding) {
                state.muted = true;
                updateControlsUI();
                setCharMode('muted', 'آماده است! برای صحبت دکمه را نگه‌دار');
            } else {
                state.muted = false;
                updateControlsUI();
                setCharMode('listening', 'متصل شد! سراج خوش‌آمد می‌گوید...');
                // Immediate warm spoken greeting in Tap mode so audio channel + speaker work is heard immediately!
                try {
                    if (state.ws && state.ws.readyState === 1) {
                        state.ws.send(JSON.stringify({
                            clientContent: {
                                turns: [{ role: 'user', parts: [{ text: 'سلام سراج! خیلی کوتاه در یک جمله فارسی احوالپرسی کن و بگو آماده‌ای گوش بدی.' }] }],
                                turnComplete: true
                            }
                        }));
                    }
                } catch (_) {}
            }
            return;
        }
        if (msg.error) {
            const errMsg = msg.error.message || 'خطا در مکالمه زنده';
            setCharMode('error', 'خطا: ' + errMsg.slice(0, 60));
            if (window.toast) window.toast('هم‌سخن: ' + errMsg, 'error');
            return;
        }
        const sc = msg.serverContent;
        if (!sc) return;

        if (sc.interrupted) {
            clearPlaybackQueue();
            state.activeBotTurn = null;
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
        if (sc.turnComplete) {
            if (state.thinkingTimer) { clearTimeout(state.thinkingTimer); state.thinkingTimer = null; }
            state.activeUserTurn = null;
            state.activeBotTurn = null;
            if (state.activeSources.size === 0 && state.connected) {
                if (state.talkMode === 'hold' && !state.holding) {
                    setCharMode('muted', 'برای صحبت دوباره دکمه را نگه‌دار');
                } else {
                    setCharMode(state.muted ? 'muted' : 'listening', state.muted ? 'میکروفون بسته است' : 'گوش می‌دهم — صحبت کن');
                }
            }
        }
    }

    async function startLiveSession(opts) {
        opts = opts || {};
        if (state.connecting || state.connected) return;
        ensurePlayCtxUnlocked();

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setCharMode('error', 'میکروفون در این مرورگر در دسترس نیست');
            if (window.toast) window.toast('برای میکروفون، سایت را روی HTTPS یا localhost باز کنید', 'error');
            return;
        }
        state.connecting = true;
        state.setupComplete = false;
        state.muted = (state.talkMode === 'hold' && !state.holding);
        state.activeUserTurn = null;
        state.activeBotTurn = null;
        state.vadSpeechActive = false;
        updateControlsUI();
        setCharMode('thinking', 'در حال دریافت مجوز میکروفون...');

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    channelCount: 1,
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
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
            state.micSource.connect(proc);
            proc.connect(silentGain);
            silentGain.connect(state.micCtx.destination);

            setCharMode('thinking', 'در حال اتصال به هم‌سخن...');
            const liveModel = normalizeLiveModel(state.model);
            const voiceName = state.voice || 'Aoede';

            const ws = new WebSocket(LIVE_WS_BASE + '?model=' + encodeURIComponent(liveModel));
            state.ws = ws;

            ws.onopen = function () {
                const genCfg = {
                    responseModalities: ['AUDIO'],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: voiceName }
                        }
                    }
                };
                if (liveModel.indexOf('extended-thinking') >= 0) {
                    genCfg.thinkingConfig = { thinkingLevel: 'low' };
                }
                const setupMsg = {
                    setup: {
                        model: 'models/' + liveModel,
                        generationConfig: genCfg,
                        systemInstruction: {
                            parts: [{ text: buildLiveSystemInstruction() }]
                        },
                        inputAudioTranscription: {},
                        outputAudioTranscription: {}
                    }
                };
                ws.send(JSON.stringify(setupMsg));
            };

            ws.onmessage = function (ev) { handleServerFrame(ev.data); };
            ws.onerror = function () {
                setCharMode('error', 'خطا در اتصال به سرور هم‌سخن');
            };
            ws.onclose = function (ev) {
                const wasActive = state.connected || state.connecting;
                const abnormal = ev && ev.code && ev.code !== 1000;
                const reason = (ev && ev.reason) ? ev.reason : '';
                stopLiveSession(true);
                if (abnormal && reason) {
                    setCharMode('error', 'قطع شد: ' + reason.slice(0, 60));
                    if (window.toast) window.toast('هم‌سخن قطع شد: ' + reason, 'error');
                } else if (wasActive) {
                    setCharMode('idle', 'هم‌صحبتی پایان یافت');
                }
            };

            proc.onaudioprocess = function (ev) {
                if (!state.setupComplete || !state.ws || state.ws.readyState !== 1 || state.muted) return;
                const input = ev.inputBuffer.getChannelData(0);
                let sum = 0;
                for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
                const rms = Math.sqrt(sum / input.length);
                const stage = $('hsStage');
                if (stage && state.activeSources.size === 0) {
                    stage.style.setProperty('--hs-mic-lvl', Math.min(1, rms * 10).toFixed(3));
                    if (rms > 0.008) {
                        state.vadSpeechActive = true;
                        state.vadLastSpeechAt = performance.now();
                        if (state.charMode !== 'listening') {
                            setCharMode('listening', 'گوش می‌دهم — صحبت کن');
                        }
                    } else if (state.vadSpeechActive && state.talkMode === 'tap' && (performance.now() - state.vadLastSpeechAt > 1100)) {
                        state.vadSpeechActive = false;
                        if (state.connected && !state.muted && state.activeSources.size === 0) {
                            setCharMode('thinking', 'سراج در حال تأمل...');
                        }
                    }
                }
                const pcm16 = downsampleToInt16(input, state.micCtx.sampleRate, 16000);
                const b64 = int16ToBase64(pcm16);
                try {
                    state.ws.send(JSON.stringify({
                        realtimeInput: { audio: { mimeType: 'audio/pcm;rate=16000', data: b64 } }
                    }));
                } catch (_) {}
            };
        } catch (err) {
            stopLiveSession(true);
            setCharMode('error', 'دسترسی میکروفون یا اتصال ممکن نشد');
            if (window.toast) window.toast('خطای هم‌سخن: ' + (err.message || 'دسترسی رد شد'), 'error');
        }
    }

    function beginHoldSpeak() {
        ensurePlayCtxUnlocked();
        state.holding = true;
        if (!state.connected && !state.connecting) {
            state.muted = false;
            updateControlsUI();
            startLiveSession({ startActive: true });
            return;
        }
        state.muted = false;
        clearPlaybackQueue();
        updateControlsUI();
        setCharMode('listening', 'گوش می‌دهم — صحبت کن');
    }

    function endHoldSpeak() {
        if (!state.holding) return;
        state.holding = false;
        state.muted = true;
        sendAudioStreamEndSignal();
        updateControlsUI();
        if (state.connected) {
            setCharMode('thinking', 'سراج در حال تأمل...');
        }
    }

    function stopLiveSession(silentStatus) {
        if (state.thinkingTimer) { clearTimeout(state.thinkingTimer); state.thinkingTimer = null; }
        if (state.vadEndTimer) { clearTimeout(state.vadEndTimer); state.vadEndTimer = null; }
        clearPlaybackQueue();
        if (state.micProc) {
            try { state.micProc.disconnect(); } catch (_) {}
            state.micProc.onaudioprocess = null;
            state.micProc = null;
        }
        if (state.micSource) {
            try { state.micSource.disconnect(); } catch (_) {}
            state.micSource = null;
        }
        if (state.micCtx) {
            try { state.micCtx.close(); } catch (_) {}
            state.micCtx = null;
        }
        if (state.playCtx) {
            try { state.playCtx.close(); } catch (_) {}
            state.playCtx = null;
            state.analyser = null;
        }
        if (state.micStream) {
            try { state.micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
            state.micStream = null;
        }
        if (state.ws) {
            try {
                if (state.ws.readyState === 0 || state.ws.readyState === 1) state.ws.close(1000, 'user stop');
            } catch (_) {}
            state.ws = null;
        }
        state.connected = false;
        state.connecting = false;
        state.setupComplete = false;
        state.muted = false;
        state.holding = false;
        state.vadSpeechActive = false;
        state.activeUserTurn = null;
        state.activeBotTurn = null;
        updateControlsUI();
        if (!silentStatus) setCharMode('idle', 'آماده هم‌صحبتی زنده با سراج');
    }

    /* ═══ PUBLIC APIS + SETTINGS BIDIRECTIONAL SYNC ═══ */
    window.renderLivePage = renderLivePage;
    window.openLiveVoiceCall = function () {
        if (typeof window.switchView === 'function') window.switchView('live');
    };
    window.toggleLiveConnection = function () {
        ensurePlayCtxUnlocked();
        if (state.connected || state.connecting) stopLiveSession(false);
        else startLiveSession();
    };
    window.__handleSecondaryLiveBtn = function () {
        if (state.talkMode === 'hold') {
            if (state.connected || state.connecting) stopLiveSession(false);
        } else {
            window.toggleLiveMute();
        }
    };
    window.toggleLiveMute = function () {
        if (!state.connected) return;
        state.muted = !state.muted;
        if (state.muted) {
            sendAudioStreamEndSignal();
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
        if (state.connected) {
            if (window.toast) window.toast('برای اعمال صدای جدید، هم‌صحبتی دوباره وصل می‌شود...', 'info');
            stopLiveSession(true);
            setTimeout(startLiveSession, 250);
        }
    };
    window.__setLiveModelPref = function (m) {
        state.model = normalizeLiveModel(m);
        localStorage.setItem('siraj_live_model', state.model);
        syncPrefToSettings('liveModel', state.model);
        updateControlsUI();
        if (state.connected) {
            if (window.toast) window.toast('برای تغییر هوش مکالمه، هم‌صحبتی دوباره وصل می‌شود...', 'info');
            stopLiveSession(true);
            setTimeout(startLiveSession, 250);
        }
    };
    window.__setLiveTalkModePref = function (mode) {
        state.talkMode = (mode === 'hold') ? 'hold' : 'tap';
        localStorage.setItem('siraj_live_talk_mode', state.talkMode);
        syncPrefToSettings('liveTalkMode', state.talkMode);
        state.holding = false;
        if (state.connected) {
            state.muted = (state.talkMode === 'hold');
            if (state.muted) setCharMode('muted', 'حالت نگهداشتنی فعال شد — دکمه را نگه‌دار');
            else setCharMode('listening', 'گوش می‌دهم — صحبت کن');
        }
        updateControlsUI();
    };
    window.__toggleLiveTalkMode = function () {
        const next = state.talkMode === 'hold' ? 'tap' : 'hold';
        window.__setLiveTalkModePref(next);
        if (window.toast) window.toast(next === 'hold' ? 'حالت نگهداشتنی (Hold-to-Talk) فعال شد' : 'حالت کلیکی مداوم فعال شد', 'info');
    };
    window.clearLiveTranscript = function () {
        const box = $('hsTranscriptBox');
        state.activeUserTurn = null;
        state.activeBotTurn = null;
        if (box) {
            box.innerHTML = '<div class="hs-transcript-empty">متن گفتگوی جدید اینجا نمایش داده می‌شود.</div>';
        }
    };
    window.sendLiveTextHint = function () {
        ensurePlayCtxUnlocked();
        const inp = $('hsTextHintInput');
        if (!inp) return;
        const text = inp.value.trim();
        if (!text) return;
        if (!state.connected || !state.ws || state.ws.readyState !== 1) {
            if (window.toast) window.toast('اول هم‌صحبتی را شروع کن', 'info');
            return;
        }
        state.ws.send(JSON.stringify({
            clientContent: {
                turns: [{ role: 'user', parts: [{ text: text }] }],
                turnComplete: true
            }
        }));
        appendTranscript('user', text);
        state.activeUserTurn = null;
        inp.value = '';
        setCharMode('thinking', 'سراج در حال تأمل...');
    };
})();
