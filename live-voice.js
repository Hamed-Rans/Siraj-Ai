/* ═══════════════════════════════════════════════════════════════
   SIRAJ HAM-SOKHAN (هم‌سخن) — Full-Page Live Voice Studio & Avatar
   Two-Way Real-Time Audio via Gemini Live WebSocket Proxy
   Real-Time AnalyserNode Lip-Sync + Listening / Thinking / Speaking Rig
   ═══════════════════════════════════════════════════════════════ */
(function () {
    const LIVE_WS_BASE = 'wss://siraj-proxy.hamedansarifar.workers.dev/live/ws';

    const VOICE_OPTIONS = [
        { id: 'Aoede', name: 'آئوده (Aoede)', vibe: 'گرم، طبیعی و صمیمی' },
        { id: 'Puck', name: 'پاک (Puck)', vibe: 'پرانرژی و زنده' },
        { id: 'Kore', name: 'کوره (Kore)', vibe: 'آرام و متین' },
        { id: 'Fenrir', name: 'فنریر (Fenrir)', vibe: 'جدی و بم' },
        { id: 'Orus', name: 'اوروس (Orus)', vibe: 'رسا و استوار' },
        { id: 'Zephyr', name: 'زفیر (Zephyr)', vibe: 'روشن و ملایم' }
    ];

    const state = {
        rendered: false,
        connected: false,
        connecting: false,
        setupComplete: false,
        muted: false,
        voice: localStorage.getItem('siraj_live_voice') || 'Aoede',
        model: localStorage.getItem('siraj_live_model') || 'gemini-3.8-live',
        charMode: 'idle', // 'idle' | 'listening' | 'thinking' | 'speaking' | 'muted'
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
        lastSpeechEndAt: 0,
        mouthOpenSmooth: 0,
        mouthWideSmooth: 0.5,
        rafId: 0,
        blinkTimer: null
    };

    function $(id) { return document.getElementById(id); }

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
        const btn = $('hsConnectBtn');
        const lbl = $('hsConnectLabel');
        const muteBtn = $('hsMuteBtn');
        const muteLbl = $('hsMuteLabel');
        const navBtn = document.querySelector('.bottom-nav-btn[data-view="live"]');
        if (btn && lbl) {
            btn.classList.toggle('connected', state.connected);
            btn.disabled = state.connecting;
            lbl.textContent = state.connecting
                ? 'در حال برقراری...'
                : (state.connected ? 'پایان هم‌صحبتی' : 'شروع هم‌صحبتی');
        }
        if (muteBtn && muteLbl) {
            muteBtn.disabled = !state.connected;
            muteBtn.classList.toggle('muted', state.muted);
            muteLbl.textContent = state.muted ? 'میکروفون بسته' : 'میکروفون باز';
        }
        if (navBtn) navBtn.classList.toggle('live-running', state.connected);
    }

    /* ═══ BUILD FULL PAGE (#view-live) ═══ */
    function renderLivePage() {
        const container = $('view-live');
        if (!container) return;
        if (state.rendered && $('hsStage')) {
            updateControlsUI();
            return;
        }
        state.rendered = true;

        const voiceOptsHtml = VOICE_OPTIONS.map(function (v) {
            return '<option value="' + v.id + '"' + (state.voice === v.id ? ' selected' : '') + '>' + v.name + ' — ' + v.vibe + '</option>';
        }).join('');

        container.innerHTML =
            '<div class="hamsokhan-page">' +
                '<div class="hs-stage-col">' +
                    '<div class="hs-stage" id="hsStage" data-state="idle">' +
                        '<div class="hs-stage-aura" aria-hidden="true"></div>' +
                        '<div class="hs-status-pill">' +
                            '<span class="hs-status-dot" id="hsStatusDot" data-state="idle"></span>' +
                            '<span id="hsStatusText">آماده هم‌صحبتی زنده با سراج</span>' +
                        '</div>' +

                        '<div class="hs-avatar-wrap">' +
                            '<svg class="hs-avatar-svg" id="hsAvatarSvg" data-state="idle" viewBox="0 0 280 280" fill="none" aria-label="کاراکتر زنده سراج">' +
                                '<defs>' +
                                    '<radialGradient id="hsSkinGrad" cx="50%" cy="42%" r="60%">' +
                                        '<stop offset="0%" stop-color="#F8DFC9"/>' +
                                        '<stop offset="75%" stop-color="#EAC1A2"/>' +
                                        '<stop offset="100%" stop-color="#D7A482"/>' +
                                    '</radialGradient>' +
                                    '<linearGradient id="hsRobeGrad" x1="0" y1="0" x2="1" y2="1">' +
                                        '<stop offset="0%" stop-color="#2563EB"/>' +
                                        '<stop offset="55%" stop-color="#1E3A8A"/>' +
                                        '<stop offset="100%" stop-color="#0F172A"/>' +
                                    '</linearGradient>' +
                                    '<linearGradient id="hsCollarGrad" x1="0" y1="0" x2="0" y2="1">' +
                                        '<stop offset="0%" stop-color="#60A5FA"/>' +
                                        '<stop offset="100%" stop-color="#1D4ED8"/>' +
                                    '</linearGradient>' +
                                    '<linearGradient id="hsHairGrad" x1="0" y1="0" x2="1" y2="1">' +
                                        '<stop offset="0%" stop-color="#1E293B"/>' +
                                        '<stop offset="100%" stop-color="#090D16"/>' +
                                    '</linearGradient>' +
                                '</defs>' +

                                '<!-- Ambient resonance rings -->' +
                                '<circle class="hs-ring hs-ring-1" cx="140" cy="128" r="92" stroke="currentColor" stroke-width="1" stroke-dasharray="4 6"/>' +
                                '<circle class="hs-ring hs-ring-2" cx="140" cy="128" r="108" stroke="currentColor" stroke-width="0.9"/>' +

                                '<!-- Shoulders & Robe (breathing layer) -->' +
                                '<g id="hsCharTorso">' +
                                    '<path d="M52 268 C58 214, 90 192, 140 192 C190 192, 222 214, 228 268 Z" fill="url(#hsRobeGrad)"/>' +
                                    '<path d="M114 195 L140 232 L166 195" stroke="url(#hsCollarGrad)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
                                    '<path d="M126 172 H154 V200 C154 208, 126 208, 126 200 Z" fill="#DBA987"/>' +
                                '</g>' +

                                '<!-- Head Assembly (tilt & nod layer) -->' +
                                '<g id="hsCharHead">' +
                                    '<!-- Hair back -->' +
                                    '<path d="M84 114 C80 62, 108 38, 140 38 C172 38, 200 62, 196 114 C194 128, 190 135, 185 135 L95 135 C90 135, 86 128, 84 114 Z" fill="url(#hsHairGrad)"/>' +
                                    '<!-- Ears -->' +
                                    '<ellipse cx="89" cy="126" rx="8.5" ry="14" fill="#E3B391"/>' +
                                    '<ellipse cx="191" cy="126" rx="8.5" ry="14" fill="#E3B391"/>' +
                                    '<path d="M88 122 C86 126, 87 131, 90 132" stroke="#C59170" stroke-width="1.6" stroke-linecap="round"/>' +
                                    '<path d="M192 122 C194 126, 193 131, 190 132" stroke="#C59170" stroke-width="1.6" stroke-linecap="round"/>' +
                                    '<!-- Face Base & Jaw -->' +
                                    '<path id="hsFaceJaw" d="M92 104 C92 64, 114 50, 140 50 C166 50, 188 64, 188 104 C188 138, 173 167, 140 176 C107 167, 92 138, 92 104 Z" fill="url(#hsSkinGrad)"/>' +
                                    '<!-- Subtle cheek shading -->' +
                                    '<ellipse cx="109" cy="136" rx="9" ry="5" fill="#E07A5F" opacity="0.16"/>' +
                                    '<ellipse cx="171" cy="136" rx="9" ry="5" fill="#E07A5F" opacity="0.16"/>' +

                                    '<!-- Hair front fringe -->' +
                                    '<path d="M86 105 C90 60, 114 42, 142 42 C172 42, 193 62, 193 102 C182 82, 166 72, 146 76 C128 80, 118 68, 108 75 C98 82, 92 94, 86 105 Z" fill="url(#hsHairGrad)"/>' +

                                    '<!-- Eyebrows -->' +
                                    '<g id="hsBrows">' +
                                        '<path id="hsBrowLeft" d="M107 104 Q118 99 129 103" stroke="#1E293B" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
                                        '<path id="hsBrowRight" d="M151 103 Q162 99 173 104" stroke="#1E293B" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
                                    '</g>' +

                                    '<!-- Eyes & Gaze Layer -->' +
                                    '<g id="hsEyes">' +
                                        '<g class="hs-eye-socket">' +
                                            '<ellipse cx="118" cy="119" rx="10.5" ry="7.8" fill="#FFFFFF"/>' +
                                            '<g id="hsPupilLeft">' +
                                                '<circle cx="118" cy="119" r="4.9" fill="#1E293B"/>' +
                                                '<circle cx="118" cy="119" r="2.2" fill="#090D16"/>' +
                                                '<circle cx="119.8" cy="117.1" r="1.45" fill="#FFFFFF"/>' +
                                            '</g>' +
                                            '<path id="hsEyelidLeft" d="M107 119 Q118 111 129 119" stroke="#1E293B" stroke-width="2" fill="none"/>' +
                                        '</g>' +
                                        '<g class="hs-eye-socket">' +
                                            '<ellipse cx="162" cy="119" rx="10.5" ry="7.8" fill="#FFFFFF"/>' +
                                            '<g id="hsPupilRight">' +
                                                '<circle cx="162" cy="119" r="4.9" fill="#1E293B"/>' +
                                                '<circle cx="162" cy="119" r="2.2" fill="#090D16"/>' +
                                                '<circle cx="163.8" cy="117.1" r="1.45" fill="#FFFFFF"/>' +
                                            '</g>' +
                                            '<path id="hsEyelidRight" d="M151 119 Q162 111 173 119" stroke="#1E293B" stroke-width="2" fill="none"/>' +
                                        '</g>' +
                                        '<!-- Blink shutter overlays -->' +
                                        '<rect id="hsBlinkMaskLeft" x="106" y="110" width="24" height="0" rx="6" fill="#EAC1A2"/>' +
                                        '<rect id="hsBlinkMaskRight" x="150" y="110" width="24" height="0" rx="6" fill="#EAC1A2"/>' +
                                    '</g>' +

                                    '<!-- Nose -->' +
                                    '<path d="M140 120 Q143 134 136 138 Q139 141 143 139" stroke="#C59170" stroke-width="2" stroke-linecap="round" fill="none"/>' +

                                    '<!-- Dynamic Lip-Sync Mouth -->' +
                                    '<g id="hsMouthGroup">' +
                                        '<path id="hsMouthCavity" d="M128 153 Q140 155 152 153 Q140 154 128 153 Z" fill="#6B212C"/>' +
                                        '<path id="hsMouthTongue" d="M133 154 Q140 153 147 154 Q140 155 133 154 Z" fill="#C96A73" opacity="0"/>' +
                                        '<path id="hsMouthTeeth" d="M131 153 H149 Q145 154 140 154 Q135 154 131 153 Z" fill="#FFF8F3" opacity="0"/>' +
                                        '<path id="hsMouthLine" d="M127 153 Q140 157 153 153" stroke="#9B4D48" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
                                    '</g>' +
                                '</g>' +

                                '<!-- Articulated Thinking Hand & Forearm (comes smoothly to chin!) -->' +
                                '<g id="hsThinkingArm">' +
                                    '<path d="M192 266 C188 232, 178 202, 155 179" stroke="#1E3A8A" stroke-width="22" stroke-linecap="round" fill="none"/>' +
                                    '<path d="M192 266 C188 232, 178 202, 155 179" stroke="#3B82F6" stroke-width="4" stroke-linecap="round" opacity="0.35" fill="none"/>' +
                                    '<g transform="translate(136,164)">' +
                                        '<ellipse cx="14" cy="13" rx="12" ry="10" fill="#EAC1A2"/>' +
                                        '<path d="M4 11 C0 2, 5 -3, 11 5" fill="#F1CBB0" stroke="#D19D7B" stroke-width="1.2"/>' +
                                        '<path d="M11 8 C12 -2, 19 -1, 18 8" fill="#F1CBB0" stroke="#D19D7B" stroke-width="1.2"/>' +
                                        '<path d="M18 11 C22 4, 27 7, 23 15" fill="#F1CBB0" stroke="#D19D7B" stroke-width="1.2"/>' +
                                    '</g>' +
                                '</g>' +
                            '</svg>' +
                        '</div>' +

                        '<div class="hs-controls-row">' +
                            '<button type="button" class="hs-ctrl-btn mute" id="hsMuteBtn" onclick="toggleLiveMute()" disabled>' +
                                '<svg viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/></svg>' +
                                '<span id="hsMuteLabel">میکروفون باز</span>' +
                            '</button>' +
                            '<button type="button" class="hs-ctrl-btn primary" id="hsConnectBtn" onclick="toggleLiveConnection()">' +
                                '<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
                                '<span id="hsConnectLabel">شروع هم‌صحبتی</span>' +
                            '</button>' +
                        '</div>' +

                        '<div class="hs-config-pills">' +
                            '<label class="hs-cfg-pill">' +
                                '<span>گوینده:</span>' +
                                '<select id="hsVoiceSelect" onchange="window.__setLiveVoicePref(this.value)">' + voiceOptsHtml + '</select>' +
                            '</label>' +
                            '<label class="hs-cfg-pill">' +
                                '<span>نوع تفکر:</span>' +
                                '<select id="hsModelSelect" onchange="window.__setLiveModelPref(this.value)">' +
                                    '<option value="gemini-3.8-live"' + (state.model === 'gemini-3.8-live' ? ' selected' : '') + '>پاسخ طبیعی و فوری</option>' +
                                    '<option value="gemini-3.8-live-extended-thinking"' + (state.model === 'gemini-3.8-live-extended-thinking' ? ' selected' : '') + '>تأمل و تحلیل عمیق</option>' +
                                '</select>' +
                            '</label>' +
                        '</div>' +
                    '</div>' +
                '</div>' +

                '<div class="hs-chat-col">' +
                    '<div class="hs-transcript-head">' +
                        '<span>متن گفتگوی زنده</span>' +
                        '<button type="button" class="hs-clear-btn" onclick="clearLiveTranscript()">پاک کردن متن</button>' +
                    '</div>' +
                    '<div class="hs-transcript-box" id="hsTranscriptBox">' +
                        '<div class="hs-transcript-empty">دکمه «شروع هم‌صحبتی» را بزن و طبیعی فارسی یا عربی صحبت کن.<br>وقتی حرف بزنی کاراکتر گوش می‌دهد، هنگام تأمل دست به چانه می‌گیرد و هم‌زمان با صدا لب می‌زند!</div>' +
                    '</div>' +
                    '<form class="hs-text-nudge" onsubmit="event.preventDefault();sendLiveTextHint()">' +
                        '<input type="text" id="hsTextHintInput" placeholder="متن یا سؤال کمکی حین صحبت بنویس..." autocomplete="off">' +
                        '<button type="submit">ارسال</button>' +
                    '</form>' +
                '</div>' +
            '</div>';

        updateControlsUI();
        startRigLoop();
    }

    /* ═══ REAL-TIME 60FPS CHARACTER ANIMATION & LIP-SYNC RIG ═══ */
    function startRigLoop() {
        if (state.rafId) return;
        let nextBlinkAt = performance.now() + 2600;
        let blinkProgress = 0;

        const tick = function (now) {
            state.rafId = requestAnimationFrame(tick);
            const svg = $('hsAvatarSvg');
            if (!svg) return;

            const t = now * 0.001;
            const torso = $('hsCharTorso');
            const head = $('hsCharHead');
            const arm = $('hsThinkingArm');
            const pLeft = $('hsPupilLeft');
            const pRight = $('hsPupilRight');
            const bLeft = $('hsBlinkMaskLeft');
            const bRight = $('hsBlinkMaskRight');
            const browL = $('hsBrowLeft');
            const browR = $('hsBrowRight');
            const mCavity = $('hsMouthCavity');
            const mTongue = $('hsMouthTongue');
            const mTeeth = $('hsMouthTeeth');
            const mLine = $('hsMouthLine');
            const jaw = $('hsFaceJaw');

            // 1. Subtle natural breathing on torso
            if (torso) {
                const breathY = Math.sin(t * 1.9) * 1.6;
                torso.setAttribute('transform', 'translate(0,' + breathY.toFixed(2) + ')');
            }

            // 2. Analyze live 24kHz audio output for realistic lip-sync
            let rawAmp = 0;
            let rawSpread = 0.55;
            if (state.charMode === 'speaking' && state.analyser && state.freqData && state.activeSources.size > 0) {
                state.analyser.getByteFrequencyData(state.freqData);
                let lowBand = 0, midBand = 0, highBand = 0;
                const bins = state.freqData.length;
                for (let i = 1; i < bins; i++) {
                    const val = state.freqData[i] / 255;
                    if (i < 8) lowBand += val;
                    else if (i < 24) midBand += val;
                    else highBand += val;
                }
                const voiceAvg = (lowBand * 0.35 + midBand * 0.55 + highBand * 0.25) / 14;
                rawAmp = Math.min(1, Math.max(0, voiceAvg * 1.85));
                rawSpread = 0.35 + Math.min(0.65, (highBand / Math.max(0.05, lowBand + midBand)) * 0.8);
            }
            const smoothRate = rawAmp > state.mouthOpenSmooth ? 0.38 : 0.24;
            state.mouthOpenSmooth += (rawAmp - state.mouthOpenSmooth) * smoothRate;
            state.mouthWideSmooth += (rawSpread - state.mouthWideSmooth) * 0.2;

            // 3. Natural blinking
            if (now >= nextBlinkAt) {
                blinkProgress += 0.16;
                if (blinkProgress >= 2) {
                    blinkProgress = 0;
                    nextBlinkAt = now + 2600 + Math.random() * 2800;
                }
            }
            const blinkFactor = blinkProgress > 0 ? Math.sin(Math.min(1, blinkProgress) * Math.PI) : 0;
            const blinkH = (blinkFactor * 16.5).toFixed(2);
            if (bLeft && bRight) {
                bLeft.setAttribute('height', blinkH);
                bRight.setAttribute('height', blinkH);
            }

            // 4. Head tilt + Pupils gaze + Eyebrows + Thinking Arm to Chin
            let headRot = Math.sin(t * 0.9) * 1.1;
            let headY = Math.sin(t * 1.9 + 0.4) * 1.2;
            let pupilX = 0, pupilY = 0;
            let browLift = 0;
            let armLift = 0; // 0 = resting down off-canvas; 1 = hand gently under chin

            if (state.charMode === 'listening') {
                headRot = -2.6 + Math.sin(t * 1.3) * 0.8;
                browLift = -1.8;
                pupilX = -0.8;
            } else if (state.charMode === 'thinking') {
                headRot = 4.2 + Math.sin(t * 0.8) * 0.9;
                headY -= 2.0;
                pupilX = 2.4;
                pupilY = -4.2;
                browLift = -2.6;
                armLift = 1;
            } else if (state.charMode === 'speaking') {
                headRot = Math.sin(t * 2.4) * (1.2 + state.mouthOpenSmooth * 2.5);
                headY -= state.mouthOpenSmooth * 1.8;
                browLift = -state.mouthOpenSmooth * 2.2;
            }

            if (head) head.setAttribute('transform', 'translate(0,' + headY.toFixed(2) + ') rotate(' + headRot.toFixed(2) + ' 140 165)');
            if (pLeft) pLeft.setAttribute('transform', 'translate(' + pupilX.toFixed(2) + ',' + pupilY.toFixed(2) + ')');
            if (pRight) pRight.setAttribute('transform', 'translate(' + pupilX.toFixed(2) + ',' + pupilY.toFixed(2) + ')');
            if (browL && browR) {
                browL.setAttribute('transform', 'translate(0,' + browLift.toFixed(2) + ')');
                browR.setAttribute('transform', 'translate(0,' + (state.charMode === 'thinking' ? browLift * 0.4 : browLift).toFixed(2) + ')');
            }

            if (arm) {
                const curLift = parseFloat(arm.dataset.lift || '0');
                const nextLift = curLift + (armLift - curLift) * 0.1;
                arm.dataset.lift = nextLift.toFixed(4);
                const armDy = (1 - nextLift) * 125;
                const armDx = (1 - nextLift) * 26;
                arm.setAttribute('transform', 'translate(' + armDx.toFixed(2) + ',' + armDy.toFixed(2) + ')');
                arm.style.opacity = nextLift > 0.04 ? Math.min(1, nextLift * 1.25).toFixed(2) : '0';
            }

            // 5. Continuous Mouth & Jaw Lip-Sync Geometry
            const openAmt = state.mouthOpenSmooth; // 0..1
            const halfW = 11.5 - (1 - state.mouthWideSmooth) * 4.2 + (openAmt * 1.2);
            const drop = openAmt * 13.5;
            const lx = (140 - halfW).toFixed(2);
            const rx = (140 + halfW).toFixed(2);
            const topY = (152.5 - openAmt * 1.8).toFixed(2);
            const botY = (153.5 + drop).toFixed(2);
            const midCavityY = (153 + drop * 1.15).toFixed(2);

            if (openAmt > 0.035) {
                if (mCavity) mCavity.setAttribute('d', 'M' + lx + ' ' + topY + ' Q140 ' + (parseFloat(topY) - 1.5).toFixed(2) + ' ' + rx + ' ' + topY + ' Q140 ' + midCavityY + ' ' + lx + ' ' + topY + ' Z');
                if (mLine) mLine.setAttribute('d', 'M' + lx + ' ' + topY + ' Q140 ' + (parseFloat(topY) - 1.5).toFixed(2) + ' ' + rx + ' ' + topY + ' Q140 ' + midCavityY + ' ' + lx + ' ' + topY);
                if (mTeeth) {
                    mTeeth.style.opacity = Math.min(0.95, openAmt * 2.2).toFixed(2);
                    mTeeth.setAttribute('d', 'M' + (140 - halfW * 0.68).toFixed(1) + ' ' + topY + ' H' + (140 + halfW * 0.68).toFixed(1) + ' Q140 ' + (parseFloat(topY) + Math.min(3.5, drop * 0.35)).toFixed(1) + ' ' + (140 - halfW * 0.68).toFixed(1) + ' ' + topY + ' Z');
                }
                if (mTongue) {
                    mTongue.style.opacity = Math.min(0.85, Math.max(0, (openAmt - 0.18) * 1.6)).toFixed(2);
                    mTongue.setAttribute('d', 'M' + (140 - halfW * 0.48).toFixed(1) + ' ' + (parseFloat(botY) - 1).toFixed(1) + ' Q140 ' + (parseFloat(botY) - 4.8).toFixed(1) + ' ' + (140 + halfW * 0.48).toFixed(1) + ' ' + (parseFloat(botY) - 1).toFixed(1) + ' Z');
                }
                if (jaw) {
                    const jawDrop = (176 + drop * 0.24).toFixed(2);
                    jaw.setAttribute('d', 'M92 104 C92 64, 114 50, 140 50 C166 50, 188 64, 188 104 C188 138, 173 ' + (167 + drop * 0.12).toFixed(1) + ', 140 ' + jawDrop + ' C107 ' + (167 + drop * 0.12).toFixed(1) + ', 92 138, 92 104 Z');
                }
            } else {
                const restSmile = state.charMode === 'thinking' ? 153.5 : 156.5;
                if (mCavity) mCavity.setAttribute('d', 'M128 153 Q140 153 152 153 Q140 153 128 153 Z');
                if (mLine) mLine.setAttribute('d', 'M127 153 Q140 ' + restSmile + ' 153 153');
                if (mTeeth) mTeeth.style.opacity = '0';
                if (mTongue) mTongue.style.opacity = '0';
                if (jaw) jaw.setAttribute('d', 'M92 104 C92 64, 114 50, 140 50 C166 50, 188 64, 188 104 C188 138, 173 167, 140 176 C107 167, 92 138, 92 104 Z');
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

    function clearPlaybackQueue() {
        state.activeSources.forEach(function (src) {
            try { src.stop(); } catch (_) {}
        });
        state.activeSources.clear();
        if (state.playCtx) state.nextPlayTime = state.playCtx.currentTime;
    }

    function playPcm24kBase64(b64, mimeType) {
        if (!b64) return;
        if (!state.playCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            state.playCtx = new AC({ sampleRate: 24000 });
            state.analyser = state.playCtx.createAnalyser();
            state.analyser.fftSize = 128;
            state.analyser.smoothingTimeConstant = 0.55;
            state.freqData = new Uint8Array(state.analyser.frequencyBinCount);
            state.analyser.connect(state.playCtx.destination);
            state.nextPlayTime = state.playCtx.currentTime;
        }
        if (state.playCtx.state === 'suspended') {
            state.playCtx.resume().catch(function () {});
        }
        const rateMatch = String(mimeType || '').match(/rate=(\d+)/i);
        const rate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
        const bin = atob(b64);
        const len = bin.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
        const view = new DataView(bytes.buffer);
        const sampleCount = Math.floor(len / 2);
        if (!sampleCount) return;

        const audioBuf = state.playCtx.createBuffer(1, sampleCount, rate);
        const ch = audioBuf.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
            ch[i] = view.getInt16(i * 2, true) / 32768.0;
        }

        if (state.thinkingTimer) { clearTimeout(state.thinkingTimer); state.thinkingTimer = null; }
        setCharMode('speaking', 'سراج در حال سخن گفتن...');

        const src = state.playCtx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(state.analyser);
        const now = state.playCtx.currentTime;
        const startAt = Math.max(now + 0.015, state.nextPlayTime);
        state.nextPlayTime = startAt + audioBuf.duration;
        state.activeSources.add(src);
        src.onended = function () {
            state.activeSources.delete(src);
            if (state.activeSources.size === 0 && state.connected) {
                setCharMode(state.muted ? 'muted' : 'listening', state.muted ? 'میکروفون بسته است' : 'گوش می‌دهم — صحبت کن');
            }
        };
        src.start(startAt);
    }

    function buildLiveSystemInstruction() {
        const base = (typeof window.getSystemPrompt === 'function') ? window.getSystemPrompt() : '';
        return (base ? base + '\n\n' : '') +
            'حالت فعلی: «هم‌سخن» (گفتگوی صوتی زنده دوطرفه). پاسخ‌هایت را کوتاه، گرم، خوش‌آهنگ، طبیعی و گفتاری بیان کن.';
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
            setCharMode('listening', 'متصل شد! گوش می‌دهم — راحت صحبت کن');
            return;
        }
        if (msg.error) {
            setCharMode('error', 'خطا: ' + (msg.error.message || 'اتصال قطع شد'));
            if (window.toast) window.toast('هم‌سخن: ' + (msg.error.message || 'خطا'), 'error');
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
            // User finished/paused a phrase -> enter thinking state shortly until model audio arrives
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
                    setCharMode('thinking', 'سراج در حال اندیشیدن...');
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
                setCharMode(state.muted ? 'muted' : 'listening', state.muted ? 'میکروفون بسته است' : 'گوش می‌دهم — صحبت کن');
            }
        }
    }

    async function startLiveSession() {
        if (state.connecting || state.connected) return;
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            if (window.toast) window.toast('مرورگر دسترسی میکروفون را پشتیبانی نمی‌کند', 'error');
            return;
        }
        state.connecting = true;
        state.setupComplete = false;
        state.muted = false;
        state.activeUserTurn = null;
        state.activeBotTurn = null;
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
            const liveModel = state.model || 'gemini-3.8-live';
            const voiceName = state.voice || 'Aoede';

            const ws = new WebSocket(LIVE_WS_BASE + '?model=' + encodeURIComponent(liveModel));
            state.ws = ws;

            ws.onopen = function () {
                const setupMsg = {
                    setup: {
                        model: 'models/' + liveModel,
                        generationConfig: {
                            responseModalities: ['AUDIO'],
                            speechConfig: {
                                voiceConfig: {
                                    prebuiltVoiceConfig: { voiceName: voiceName }
                                }
                            }
                        },
                        systemInstruction: {
                            parts: [{ text: buildLiveSystemInstruction() }]
                        },
                        inputAudioTranscription: {},
                        outputAudioTranscription: {}
                    }
                };
                ws.send(JSON.stringify(setupMsg));
                state.connected = true;
                state.connecting = false;
                updateControlsUI();
            };

            ws.onmessage = function (ev) { handleServerFrame(ev.data); };
            ws.onerror = function () { setCharMode('error', 'خطا در اتصال هم‌سخن'); };
            ws.onclose = function () {
                const wasOpen = state.connected || state.connecting;
                stopLiveSession(true);
                if (wasOpen) setCharMode('idle', 'هم‌صحبتی پایان یافت');
            };

            proc.onaudioprocess = function (ev) {
                if (!state.setupComplete || !state.ws || state.ws.readyState !== 1 || state.muted) return;
                const input = ev.inputBuffer.getChannelData(0);
                let sum = 0;
                for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
                const rms = Math.sqrt(sum / input.length);
                const stage = $('hsStage');
                if (stage && state.activeSources.size === 0) {
                    stage.style.setProperty('--hs-mic-lvl', Math.min(1, rms * 6).toFixed(3));
                    if (rms > 0.035 && state.charMode === 'thinking') {
                        setCharMode('listening', 'گوش می‌دهم — صحبت کن');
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

    function stopLiveSession(silentStatus) {
        if (state.thinkingTimer) { clearTimeout(state.thinkingTimer); state.thinkingTimer = null; }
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
        state.activeUserTurn = null;
        state.activeBotTurn = null;
        updateControlsUI();
        if (!silentStatus) setCharMode('idle', 'آماده هم‌صحبتی زنده با سراج');
    }

    window.renderLivePage = renderLivePage;
    window.openLiveVoiceCall = function () {
        if (typeof window.switchView === 'function') window.switchView('live');
    };
    window.toggleLiveConnection = function () {
        if (state.connected || state.connecting) stopLiveSession(false);
        else startLiveSession();
    };
    window.toggleLiveMute = function () {
        if (!state.connected) return;
        state.muted = !state.muted;
        updateControlsUI();
        setCharMode(state.muted ? 'muted' : 'listening', state.muted ? 'میکروفون بسته است' : 'گوش می‌دهم — صحبت کن');
    };
    window.__setLiveVoicePref = function (v) {
        state.voice = v || 'Aoede';
        localStorage.setItem('siraj_live_voice', state.voice);
        if (state.connected) {
            if (window.toast) window.toast('برای اعمال صدای جدید، هم‌صحبتی دوباره وصل می‌شود...', 'info');
            stopLiveSession(true);
            setTimeout(startLiveSession, 250);
        }
    };
    window.__setLiveModelPref = function (m) {
        state.model = m || 'gemini-3.8-live';
        localStorage.setItem('siraj_live_model', state.model);
        if (state.connected) {
            if (window.toast) window.toast('برای تغییر هوش مکالمه، هم‌صحبتی دوباره وصل می‌شود...', 'info');
            stopLiveSession(true);
            setTimeout(startLiveSession, 250);
        }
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
        const inp = $('hsTextHintInput');
        if (!inp) return;
        const text = inp.value.trim();
        if (!text) return;
        if (!state.connected || !state.ws || state.ws.readyState !== 1) {
            if (window.toast) window.toast('اول هم‌صحبتی را شروع کن', 'info');
            return;
        }
        state.ws.send(JSON.stringify({ realtimeInput: { text: text } }));
        appendTranscript('user', text);
        state.activeUserTurn = null;
        inp.value = '';
        setCharMode('thinking', 'سراج در حال تأمل...');
    };
})();
