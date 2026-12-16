/* ═══════════════════════════════════════════════════════════════
   SERAJ LUMINOUS ORB (اخترکِ نورِ سراج) — 60fps Living Spring Engine
   • Zero lag: 100% GPU transform & opacity, no SVG drop-shadow filter repaints
   • Breathing: upward oval stretch (no vertical bobbing lag)
   • Strong natural mouse gaze + 3D head parallax
   • Organic non-repetitive speaking choreography
   • Full human emotions & localized click/poke/tickle/startle reactions
   • Public API:
     - SerajOrb.setState('idle'|'listening'|'thinking'|'speaking'|'success'|'sad'|'scared'|'hurt'|'tickle'|'laugh')
     - SerajOrb.react(emotion, { x, y })
     - SerajOrb.setAudioLevel(level)
     - SerajOrb.getState()
     - SerajOrb.mount(hostEl, opts)
     - SerajOrb.resume()
     - SerajOrb.destroy()
   ═══════════════════════════════════════════════════════════════ */
(function () {
    const VALID_STATES = [
        'idle', 'listening', 'thinking', 'speaking', 'success',
        'sad', 'scared', 'hurt', 'tickle', 'laugh'
    ];
    const TRANSIENT_DURATIONS = {
        success: 1500,
        hurt: 1350,
        tickle: 1450,
        laugh: 1500,
        scared: 1250
    };
    const AUDIO_FALLBACK_DELAY_MS = 280;

    const HAND_SVG_L =
        '<svg viewBox="0 0 44 54" fill="none" aria-hidden="true">' +
            '<defs>' +
                '<radialGradient id="serajHandBodyL" cx="38%" cy="30%" r="70%">' +
                    '<stop offset="0%" stop-color="#0B2259"/>' +
                    '<stop offset="52%" stop-color="#061028"/>' +
                    '<stop offset="86%" stop-color="#1D4ED8"/>' +
                    '<stop offset="100%" stop-color="#38BDF8"/>' +
                '</radialGradient>' +
                '<linearGradient id="serajHandRimL" x1="0" y1="0" x2="1" y2="1">' +
                    '<stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.92"/>' +
                    '<stop offset="55%" stop-color="#38BDF8" stop-opacity="0.65"/>' +
                    '<stop offset="100%" stop-color="#2563EB" stop-opacity="0.4"/>' +
                '</linearGradient>' +
                '<linearGradient id="serajHandSpecL" x1="0.5" y1="0" x2="0.5" y2="1">' +
                    '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.44"/>' +
                    '<stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>' +
                '</linearGradient>' +
            '</defs>' +
            '<path d="M22 4C30.5 4 36 10.5 36 19.5V33C36 42.2 29.8 49 21.5 49C13.2 49 8 42.2 8 33V21.5C8 14.5 11.5 8 17 5.2C18.6 4.4 20.3 4 22 4Z" fill="url(#serajHandBodyL)" stroke="url(#serajHandRimL)" stroke-width="1.45"/>' +
            '<ellipse cx="21" cy="14" rx="8.5" ry="5.5" fill="url(#serajHandSpecL)"/>' +
        '</svg>';

    const HAND_SVG_R =
        '<svg viewBox="0 0 44 54" fill="none" aria-hidden="true">' +
            '<defs>' +
                '<radialGradient id="serajHandBodyR" cx="62%" cy="30%" r="70%">' +
                    '<stop offset="0%" stop-color="#0B2259"/>' +
                    '<stop offset="52%" stop-color="#061028"/>' +
                    '<stop offset="86%" stop-color="#1D4ED8"/>' +
                    '<stop offset="100%" stop-color="#38BDF8"/>' +
                '</radialGradient>' +
                '<linearGradient id="serajHandRimR" x1="1" y1="0" x2="0" y2="1">' +
                    '<stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.92"/>' +
                    '<stop offset="55%" stop-color="#38BDF8" stop-opacity="0.65"/>' +
                    '<stop offset="100%" stop-color="#2563EB" stop-opacity="0.4"/>' +
                '</linearGradient>' +
                '<linearGradient id="serajHandSpecR" x1="0.5" y1="0" x2="0.5" y2="1">' +
                    '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.44"/>' +
                    '<stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>' +
                '</linearGradient>' +
            '</defs>' +
            '<path d="M22 4C13.5 4 8 10.5 8 19.5V33C8 42.2 14.2 49 22.5 49C30.8 49 36 42.2 36 33V21.5C36 14.5 32.5 8 27 5.2C25.4 4.4 23.7 4 22 4Z" fill="url(#serajHandBodyR)" stroke="url(#serajHandRimR)" stroke-width="1.45"/>' +
            '<ellipse cx="23" cy="14" rx="8.5" ry="5.5" fill="url(#serajHandSpecR)"/>' +
        '</svg>';

    const ORB_MARKUP =
        '<div class="seraj-orb" id="serajOrb" data-state="idle" role="img" aria-label="اخترک نور سراج">' +
            '<div class="seraj-orb-ground-shadow" aria-hidden="true"></div>' +
            '<div class="seraj-orb-halo" aria-hidden="true"></div>' +
            '<div class="seraj-orb-halo-react" aria-hidden="true"></div>' +
            '<div class="seraj-orb-emotion-tint" aria-hidden="true"></div>' +
            '<div class="seraj-orb-ripples" aria-hidden="true">' +
                '<span class="seraj-orb-ripple seraj-orb-ripple--1"></span>' +
                '<span class="seraj-orb-ripple seraj-orb-ripple--2"></span>' +
            '</div>' +
            '<div class="seraj-orb-stage-rig" id="serajOrbRig">' +
                '<div class="seraj-orb-orbit-plane seraj-orb-orbit-plane--b" aria-hidden="true">' +
                    '<div class="seraj-orb-orbit-ring seraj-orb-orbit-ring--b">' +
                        '<span class="seraj-orb-orbit-glint"></span>' +
                    '</div>' +
                '</div>' +
                '<div class="seraj-orb-orbit-plane seraj-orb-orbit-plane--a" aria-hidden="true">' +
                    '<div class="seraj-orb-orbit-ring seraj-orb-orbit-ring--a">' +
                        '<span class="seraj-orb-orbit-glint"></span>' +
                    '</div>' +
                '</div>' +
                '<div class="seraj-think-spark" aria-hidden="true">' +
                    '<svg viewBox="0 0 24 24"><path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8Z" fill="#F5C26B"/></svg>' +
                '</div>' +
                '<div class="seraj-orb-head" id="serajOrbHead">' +
                    '<svg class="seraj-orb-svg" viewBox="0 0 200 200" fill="none" aria-hidden="true">' +
                        '<defs>' +
                            '<radialGradient id="serajSphereBody" cx="50%" cy="46%" r="54%">' +
                                '<stop offset="0%" stop-color="#030816"/>' +
                                '<stop offset="46%" stop-color="#061028"/>' +
                                '<stop offset="72%" stop-color="#0B2259"/>' +
                                '<stop offset="88%" stop-color="#1D4ED8"/>' +
                                '<stop offset="96%" stop-color="#2563EB"/>' +
                                '<stop offset="100%" stop-color="#38BDF8"/>' +
                            '</radialGradient>' +
                            '<radialGradient id="serajCoreGlow" cx="50%" cy="50%" r="50%">' +
                                '<stop offset="0%" stop-color="#38BDF8" stop-opacity="0.45"/>' +
                                '<stop offset="48%" stop-color="#1D4ED8" stop-opacity="0.22"/>' +
                                '<stop offset="100%" stop-color="#030816" stop-opacity="0"/>' +
                            '</radialGradient>' +
                            '<radialGradient id="serajEdgeBloom" cx="50%" cy="50%" r="50%">' +
                                '<stop offset="76%" stop-color="#38BDF8" stop-opacity="0"/>' +
                                '<stop offset="93%" stop-color="#38BDF8" stop-opacity="0.24"/>' +
                                '<stop offset="100%" stop-color="#BAE6FD" stop-opacity="0.54"/>' +
                            '</radialGradient>' +
                            '<radialGradient id="serajEyeAura" cx="50%" cy="50%" r="50%">' +
                                '<stop offset="0%" stop-color="#38BDF8" stop-opacity="0.45"/>' +
                                '<stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>' +
                            '</radialGradient>' +
                            '<linearGradient id="serajRimStroke" x1="0.18" y1="0.06" x2="0.82" y2="0.94">' +
                                '<stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.92"/>' +
                                '<stop offset="48%" stop-color="#38BDF8" stop-opacity="0.68"/>' +
                                '<stop offset="100%" stop-color="#2563EB" stop-opacity="0.52"/>' +
                            '</linearGradient>' +
                            '<linearGradient id="serajSpecularTop" x1="0.5" y1="0" x2="0.5" y2="1">' +
                                '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34"/>' +
                                '<stop offset="52%" stop-color="#BAE6FD" stop-opacity="0.09"/>' +
                                '<stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>' +
                            '</linearGradient>' +
                            '<linearGradient id="serajSpecularBottom" x1="0.5" y1="1" x2="0.5" y2="0">' +
                                '<stop offset="0%" stop-color="#38BDF8" stop-opacity="0.26"/>' +
                                '<stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>' +
                            '</linearGradient>' +
                        '</defs>' +

                        '<circle cx="100" cy="100" r="84" fill="url(#serajSphereBody)"/>' +
                        '<circle cx="100" cy="100" r="84" fill="url(#serajEdgeBloom)"/>' +
                        '<circle class="seraj-orb-core-pulse" cx="100" cy="100" r="68" fill="url(#serajCoreGlow)"/>' +
                        '<circle cx="100" cy="100" r="83.2" stroke="url(#serajRimStroke)" stroke-width="1.6"/>' +

                        '<ellipse cx="100" cy="50" rx="54" ry="24" fill="url(#serajSpecularTop)"/>' +
                        '<path d="M58 51 A52 52 0 0 1 142 51" stroke="#E8FAFF" stroke-opacity="0.32" stroke-width="1.4" stroke-linecap="round"/>' +
                        '<ellipse cx="100" cy="160" rx="42" ry="12" fill="url(#serajSpecularBottom)"/>' +

                        '<g class="seraj-eyes-rig" id="serajEyesRig">' +
                            '<g transform="translate(80, 96)">' +
                                '<circle cx="0" cy="0" r="20" fill="url(#serajEyeAura)"/>' +
                                '<g class="seraj-eye-unit" id="serajEyeUnitL">' +
                                    '<rect class="seraj-eye-capsule" id="serajEyeCapL" x="-6.5" y="-12" width="13" height="24" rx="6.5" fill="#E8FAFF"/>' +
                                    '<path class="seraj-eye-smile" id="serajEyeSmileL" d="M-8.5 2 Q0 -7.5 8.5 2" stroke="#E8FAFF" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
                                '</g>' +
                            '</g>' +
                            '<g transform="translate(120, 96)">' +
                                '<circle cx="0" cy="0" r="20" fill="url(#serajEyeAura)"/>' +
                                '<g class="seraj-eye-unit" id="serajEyeUnitR">' +
                                    '<rect class="seraj-eye-capsule" id="serajEyeCapR" x="-6.5" y="-12" width="13" height="24" rx="6.5" fill="#E8FAFF"/>' +
                                    '<path class="seraj-eye-smile" id="serajEyeSmileR" d="M-8.5 2 Q0 -7.5 8.5 2" stroke="#E8FAFF" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
                                '</g>' +
                            '</g>' +
                        '</g>' +

                        '<g class="seraj-voice-wave" id="serajVoiceWave">' +
                            '<rect class="seraj-wave-bar" id="serajWaveBar0" x="74" y="131" width="3.6" height="10" rx="1.8" fill="#BAE6FD"/>' +
                            '<rect class="seraj-wave-bar" id="serajWaveBar1" x="86" y="129" width="3.6" height="14" rx="1.8" fill="#E8FAFF"/>' +
                            '<rect class="seraj-wave-bar" id="serajWaveBar2" x="98.2" y="127" width="3.6" height="18" rx="1.8" fill="#E8FAFF"/>' +
                            '<rect class="seraj-wave-bar" id="serajWaveBar3" x="110.4" y="129" width="3.6" height="14" rx="1.8" fill="#E8FAFF"/>' +
                            '<rect class="seraj-wave-bar" id="serajWaveBar4" x="122.4" y="131" width="3.6" height="10" rx="1.8" fill="#BAE6FD"/>' +
                        '</g>' +
                    '</svg>' +
                '</div>' +
                '<div class="seraj-hand seraj-hand--left" id="serajHandL" aria-hidden="true">' + HAND_SVG_L + '</div>' +
                '<div class="seraj-hand seraj-hand--right" id="serajHandR" aria-hidden="true">' + HAND_SVG_R + '</div>' +
            '</div>' +
            '<div class="seraj-sparkles" aria-hidden="true">' +
                '<span class="seraj-sparkle seraj-sparkle--1"><svg viewBox="0 0 24 24"><path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7Z" fill="#F5C26B"/></svg></span>' +
                '<span class="seraj-sparkle seraj-sparkle--2"><svg viewBox="0 0 24 24"><path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7Z" fill="#F5C26B"/></svg></span>' +
                '<span class="seraj-sparkle seraj-sparkle--3"><svg viewBox="0 0 24 24"><path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7Z" fill="#F5C26B"/></svg></span>' +
                '<span class="seraj-sparkle seraj-sparkle--4"><svg viewBox="0 0 24 24"><path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7Z" fill="#F5C26B"/></svg></span>' +
            '</div>' +
        '</div>';

    const internal = {
        el: null,
        host: null,
        gazeTargetEl: null,
        refs: {},
        state: 'idle',
        baseState: 'idle',
        orbSizePx: 170,
        audioLevel: 0,
        smoothAudio: 0,
        prevAudio: 0,
        audioAccent: 0,
        lastAudioSetAt: 0,
        cursorX: 0,
        cursorY: 0,
        lastPointerX: 0,
        lastPointerY: 0,
        lastPointerT: 0,
        hitX: 0,
        hitY: 0,
        hitSide: 1,
        clickStreak: 0,
        lastClickAt: 0,
        clickCycle: 0,
        transientTimer: null,
        nextBlinkAt: 0,
        blinkStartAt: 0,
        isBlinking: false,
        rafId: 0,
        lastFrameT: 0,
        onAutoIdle: null,
        rig: {
            rigX: 0, rigY: 0, rigZ: 0, rigRX: 0, rigRY: 0, rigRZ: 0, rigS: 1,
            headSX: 1, headSY: 1, headRZ: 0,
            gazeX: 0, gazeY: 0,
            eyeSX: 1, eyeSY: 1, eyeTiltL: 0, eyeTiltR: 0, smileMix: 0,
            handLX: 0, handLY: 0, handLR: 10, handLS: 1,
            handRX: 0, handRY: 0, handRR: -10, handRS: 1,
            haloS: 1, haloO: 0.65, reactS: 0.94, reactO: 0
        }
    };

    function checkReducedMotion() {
        try {
            return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch (_) {
            return false;
        }
    }

    function cacheRefs(orb) {
        internal.refs = {
            rig: orb.querySelector('#serajOrbRig'),
            head: orb.querySelector('#serajOrbHead'),
            halo: orb.querySelector('.seraj-orb-halo'),
            haloReact: orb.querySelector('.seraj-orb-halo-react'),
            shadow: orb.querySelector('.seraj-orb-ground-shadow'),
            eyesRig: orb.querySelector('#serajEyesRig'),
            eyeUnitL: orb.querySelector('#serajEyeUnitL'),
            eyeUnitR: orb.querySelector('#serajEyeUnitR'),
            eyeCapL: orb.querySelector('#serajEyeCapL'),
            eyeCapR: orb.querySelector('#serajEyeCapR'),
            eyeSmileL: orb.querySelector('#serajEyeSmileL'),
            eyeSmileR: orb.querySelector('#serajEyeSmileR'),
            handL: orb.querySelector('#serajHandL'),
            handR: orb.querySelector('#serajHandR'),
            bars: [
                orb.querySelector('#serajWaveBar0'),
                orb.querySelector('#serajWaveBar1'),
                orb.querySelector('#serajWaveBar2'),
                orb.querySelector('#serajWaveBar3'),
                orb.querySelector('#serajWaveBar4')
            ]
        };
        internal.orbSizePx = orb.clientWidth || 170;
    }

    function stopLoop() {
        if (internal.rafId) {
            cancelAnimationFrame(internal.rafId);
            internal.rafId = 0;
        }
        internal.lastFrameT = 0;
    }

    function startLoop() {
        if (internal.rafId || !internal.el) return;
        internal.lastFrameT = performance.now();
        if (!internal.nextBlinkAt) internal.nextBlinkAt = internal.lastFrameT + 2600;
        internal.rafId = requestAnimationFrame(tick);
    }

    function tick(now) {
        internal.rafId = 0;
        const el = internal.el;
        if (!el || !el.isConnected) return;
        if (el.offsetParent === null) return; // Paused automatically when view is hidden!

        internal.rafId = requestAnimationFrame(tick);

        const dtMs = Math.min(48, Math.max(4, now - (internal.lastFrameT || now)));
        internal.lastFrameT = now;
        const dt = dtMs * 0.001;
        const t = now * 0.001;
        const reduced = checkReducedMotion();

        // Smooth frame-rate independent spring factor
        const damp = (speed) => 1 - Math.exp(-speed * dt);
        const lerp = (a, b, f) => a + (b - a) * f;

        const st = internal.state;
        const W = internal.orbSizePx || 170;
        const handW = W * 0.19;
        const handH = W * 0.24;

        // 1. Live vs organic fallback audio envelope
        const hasRecentAudio = internal.lastAudioSetAt && (now - internal.lastAudioSetAt < AUDIO_FALLBACK_DELAY_MS);
        let liveAudio = internal.audioLevel;
        if (!hasRecentAudio && (st === 'speaking' || st === 'listening')) {
            if (st === 'speaking') {
                // Organic multi-syllable speech cadence fallback (never robotic)
                const cadence = 0.44
                    + 0.28 * Math.sin(t * 6.3 + Math.sin(t * 1.9) * 1.4)
                    + 0.18 * Math.sin(t * 10.7 + 0.8);
                liveAudio = Math.max(0.08, Math.min(0.95, cadence));
            } else {
                liveAudio = 0.22 + 0.24 * Math.sin(t * 2.7);
            }
        }
        internal.smoothAudio = lerp(internal.smoothAudio, liveAudio, damp(16));
        const deltaA = Math.max(0, internal.smoothAudio - internal.prevAudio);
        internal.prevAudio = internal.smoothAudio;
        internal.audioAccent = lerp(internal.audioAccent, Math.min(1, deltaA * 7.5), damp(14));
        const a = internal.smoothAudio;

        // 2. Natural random blink (3s..5s) in calm/attentive states
        let blinkClose = 0;
        if (!reduced && (st === 'idle' || st === 'listening' || st === 'sad')) {
            if (!internal.isBlinking && now >= internal.nextBlinkAt) {
                internal.isBlinking = true;
                internal.blinkStartAt = now;
            }
            if (internal.isBlinking) {
                const elapsed = now - internal.blinkStartAt;
                if (elapsed >= 210) {
                    internal.isBlinking = false;
                    internal.nextBlinkAt = now + 3000 + Math.random() * 2000;
                } else {
                    blinkClose = Math.pow(Math.sin((elapsed / 210) * Math.PI), 1.5);
                }
            }
        } else {
            internal.isBlinking = false;
        }

        // 3. Upward oval breathing (replaces vertical float bobbing!)
        const breath = reduced ? 0 : (Math.sin(t * 1.85) + 1) * 0.5;
        let tHeadSX = 1 - breath * 0.017;
        let tHeadSY = 1 + breath * 0.036;
        let tHeadRZ = 0;

        // Default target pose (idle)
        let tRigX = internal.cursorX * 3.5;
        let tRigY = internal.cursorY * 2.5;
        let tRigZ = 0;
        let tRigRX = -internal.cursorY * 6.5;
        let tRigRY = internal.cursorX * 9.5;
        let tRigRZ = internal.cursorX * 1.8;
        let tRigS = 1;

        // Stronger cursor tracking with eyes!
        let tGazeX = internal.cursorX * 11.2;
        let tGazeY = internal.cursorY * 8.4;
        let tEyeSX = 1;
        let tEyeSY = 1;
        let tEyeTiltL = 0;
        let tEyeTiltR = 0;
        let tSmileMix = 0;

        // Calm idle hand hover (relative px)
        const idleBreathH = reduced ? 0 : Math.sin(t * 1.85 - 0.5) * 3.8;
        let tHandLX = 0;
        let tHandLY = -idleBreathH;
        let tHandLR = 10 + (reduced ? 0 : Math.sin(t * 1.3) * 2.5);
        let tHandLS = 1;
        let tHandRX = 0;
        let tHandRY = -idleBreathH * 0.92;
        let tHandRR = -10 - (reduced ? 0 : Math.sin(t * 1.3 + 0.6) * 2.5);
        let tHandRS = 1;

        let tHaloS = 0.97 + breath * 0.06;
        let tHaloO = 0.56 + breath * 0.2;
        let tReactS = 0.92;
        let tReactO = 0;

        // 4. State-specific human choreography
        if (st === 'listening') {
            // Lean forward out of the screen toward the user!
            tRigX = -3 + internal.cursorX * 2.5;
            tRigY = 2 + internal.cursorY * 2;
            tRigZ = 44;
            tRigRX = 9 - internal.cursorY * 3;
            tRigRY = -4 + internal.cursorX * 5;
            tRigRZ = -5.5;
            tRigS = 1.13 + a * 0.025;

            tHeadSX = 1 - breath * 0.012 + a * 0.018;
            tHeadSY = 1 + breath * 0.028 + a * 0.022;

            tGazeX = internal.cursorX * 7.5 - 1.5;
            tGazeY = internal.cursorY * 5.5 - 1.5;
            tEyeSX = 1.1;
            tEyeSY = 1.19;

            // Right hand cups behind ear ("سراپا گوشم")
            tHandRX = -handW * 0.14;
            tHandRY = -handH * 1.06 + (reduced ? 0 : Math.sin(t * 2.4) * 2.5);
            tHandRR = -28 + (reduced ? 0 : Math.sin(t * 2.4) * 3);
            tHandRS = 1.04;

            tHandLX = -handW * 0.05;
            tHandLY = handH * 0.14 - idleBreathH * 0.6;
            tHandLR = 14;

            tHaloS = 1.02 + a * 0.16;
            tHaloO = 0.58 + a * 0.4;
            tReactS = 0.96 + a * 0.36;
            tReactO = 0.24 + a * 0.72;
        } else if (st === 'thinking') {
            tRigX = 1;
            tRigY = -2;
            tRigZ = 6;
            tRigRX = -4;
            tRigRY = 5;
            tRigRZ = 6.5;
            tRigS = 0.99;

            // Eyes look up-right thoughtfully
            tGazeX = 7.2 + (reduced ? 0 : Math.sin(t * 1.3) * 1.6);
            tGazeY = -6.8 + (reduced ? 0 : Math.cos(t * 1.1) * 0.9);
            tEyeSX = 1.06;
            tEyeSY = 0.58;

            // Right hand moves right under the chin and taps gently!
            const tap = reduced ? 0 : Math.pow(Math.max(0, Math.sin(t * 4.2)), 2) * -4.2;
            tHandRX = -handW * 2.45;
            tHandRY = handH * 0.72 + tap;
            tHandRR = 36 + tap * 1.2;

            tHandLX = handW * 0.08;
            tHandLY = handH * 0.24 - idleBreathH * 0.5;
            tHandLR = 6;

            tHaloS = 1.0 + breath * 0.08;
            tHaloO = 0.68 + breath * 0.22;
        } else if (st === 'speaking') {
            // Organic non-repetitive living conversation (incommensurate frequencies + voice energy)
            const sway1 = reduced ? 0 : Math.sin(t * 2.17);
            const sway2 = reduced ? 0 : Math.sin(t * 3.63 + 1.3);
            const sway3 = reduced ? 0 : Math.cos(t * 5.41 + 2.7);
            const emphasis = a * 0.7 + internal.audioAccent * 0.6;

            tRigX = sway1 * (3.2 + a * 3.5);
            tRigY = -2 - emphasis * 3.5 + sway2 * 1.6;
            tRigZ = 14 + a * 18;
            tRigRX = 3 + emphasis * 5.5 + sway2 * 2.5;
            tRigRY = sway1 * (7 + a * 6);
            tRigRZ = sway1 * (3.2 + a * 2.8) + sway3 * 1.2;
            tRigS = 1.02 + a * 0.035;

            // Subtle organic oval emphasis with syllables
            tHeadSX = 1 - emphasis * 0.024 + sway2 * 0.008;
            tHeadSY = 1 + emphasis * 0.048 - sway2 * 0.006;

            tGazeX = sway1 * 3.8 + internal.cursorX * 3.5;
            tGazeY = -2.2 - emphasis * 2.4 + sway3 * 1.2;
            tEyeSX = 1.04 + a * 0.04;
            tEyeSY = 0.96 + a * 0.16;

            // Improvised natural hand gestures (asymmetrical, living, never robotic!)
            const gShift = reduced ? 0 : Math.sin(t * 1.37); // shifts lead between left & right hand
            const leadL = Math.max(0.25, 0.65 + gShift * 0.45);
            const leadR = Math.max(0.25, 0.65 - gShift * 0.45);

            tHandLX = -handW * (0.14 + 0.18 * leadL * (0.4 + a)) + sway2 * 4.5;
            tHandLY = -handH * (0.18 + 0.48 * leadL * (0.35 + a)) + sway3 * 3.5;
            tHandLR = 18 + leadL * (12 + a * 18) + sway2 * 9;
            tHandLS = 1 + leadL * a * 0.08;

            tHandRX = handW * (0.14 + 0.18 * leadR * (0.4 + a)) - sway1 * 4.5;
            tHandRY = -handH * (0.16 + 0.48 * leadR * (0.35 + a)) - sway3 * 3.5;
            tHandRR = -18 - leadR * (12 + a * 18) + sway1 * 9;
            tHandRS = 1 + leadR * a * 0.08;

            tHaloS = 1.02 + a * 0.18;
            tHaloO = 0.62 + a * 0.38;
            tReactS = 0.96 + a * 0.38;
            tReactO = 0.25 + a * 0.72;
        } else if (st === 'success' || st === 'laugh') {
            const hop = reduced ? 0 : Math.sin(t * 7.2) * 3.5;
            tRigY = -6 + hop * 0.4;
            tRigZ = 20;
            tRigRX = 4;
            tRigRZ = reduced ? 0 : Math.sin(t * 6.4) * 3.2;
            tRigS = 1.06;

            tHeadSX = 1.03;
            tHeadSY = 0.97 + (reduced ? 0 : Math.abs(Math.sin(t * 6.4)) * 0.05);
            tGazeX = 0;
            tGazeY = -1.5;
            tSmileMix = 1;

            // Both hands shoot up cheerfully!
            const cheer = reduced ? 0 : Math.sin(t * 9.5) * 6;
            tHandLX = -handW * 0.18;
            tHandLY = -handH * 1.24 + cheer;
            tHandLR = -26 + cheer * 1.4;
            tHandLS = 1.07;

            tHandRX = handW * 0.18;
            tHandRY = -handH * 1.24 - cheer;
            tHandRR = 26 + cheer * 1.4;
            tHandRS = 1.07;

            tHaloS = 1.14;
            tHaloO = 0.92;
        } else if (st === 'tickle') {
            // Squirm & giggle + hand rushes to exact clicked spot!
            const wiggle = reduced ? 0 : Math.sin(t * 21);
            tRigX = wiggle * 4.5;
            tRigY = -3;
            tRigZ = 14;
            tRigRZ = wiggle * 7.5;
            tRigS = 1.03;

            tHeadSX = 1.04 - Math.abs(wiggle) * 0.03;
            tHeadSY = 0.96 + Math.abs(wiggle) * 0.06;
            tGazeX = internal.hitX * 5 + wiggle * 2.5;
            tGazeY = internal.hitY * 4;
            tSmileMix = 1;

            const px = 50 + internal.hitX * 42;
            const py = 50 + internal.hitY * 42;
            if (internal.hitSide <= 0) {
                tHandLX = ((px - (-4.5)) / 100) * W;
                tHandLY = ((py - 66) / 100) * W + wiggle * 2.5;
                tHandLR = 22 + internal.hitY * -14 + wiggle * 12;
                tHandLS = 1.05;
                tHandRX = handW * 0.16;
                tHandRY = -handH * 0.9 - wiggle * 4;
                tHandRR = 24;
            } else {
                tHandRX = ((px - 104.5) / 100) * W;
                tHandRY = ((py - 66) / 100) * W + wiggle * 2.5;
                tHandRR = -22 + internal.hitY * 14 + wiggle * 12;
                tHandRS = 1.05;
                tHandLX = -handW * 0.16;
                tHandLY = -handH * 0.9 + wiggle * 4;
                tHandLR = -24;
            }

            tHaloS = 1.12;
            tHaloO = 0.88;
        } else if (st === 'hurt') {
            // Flinch away from poked spot, wince eyes ><, nearest hand holds exact poked spot!
            const flinchDir = internal.hitSide <= 0 ? 1 : -1;
            const tremble = reduced ? 0 : Math.sin(t * 28) * 1.6;
            tRigX = flinchDir * 8 + tremble;
            tRigY = 4;
            tRigZ = -26;
            tRigRX = -7;
            tRigRY = flinchDir * -10;
            tRigRZ = flinchDir * 8.5;
            tRigS = 0.93;

            tHeadSX = 1.04;
            tHeadSY = 0.94;
            tGazeX = internal.hitX * 3;
            tGazeY = 1.5;
            // Tight >< wince!
            tEyeSX = 1.24;
            tEyeSY = 0.17;
            tEyeTiltL = 18;
            tEyeTiltR = -18;

            const px = 50 + internal.hitX * 42;
            const py = 50 + internal.hitY * 42;
            if (internal.hitSide <= 0) {
                tHandLX = ((px - (-4.5)) / 100) * W;
                tHandLY = ((py - 66) / 100) * W;
                tHandLR = 18 + internal.hitY * -16;
                tHandLS = 1.06;
                tHandRX = handW * 0.1;
                tHandRY = -handH * 0.35;
                tHandRR = -24;
            } else {
                tHandRX = ((px - 104.5) / 100) * W;
                tHandRY = ((py - 66) / 100) * W;
                tHandRR = -18 + internal.hitY * 16;
                tHandRS = 1.06;
                tHandLX = -handW * 0.1;
                tHandLY = -handH * 0.35;
                tHandLR = 24;
            }

            tHaloS = 0.92;
            tHaloO = 0.5;
        } else if (st === 'scared') {
            // Startled gasp recoil + quick shiver + both hands up defensively!
            const shiver = reduced ? 0 : Math.sin(t * 36) * 2.2;
            tRigX = shiver;
            tRigY = -2;
            tRigZ = -34;
            tRigRX = -6;
            tRigRZ = shiver * 1.1;
            tRigS = 0.91;

            tHeadSX = 0.96;
            tHeadSY = 1.05;
            tGazeX = internal.cursorX * 4;
            tGazeY = -2.5;
            tEyeSX = 1.2;
            tEyeSY = 1.28;

            // Both hands jump in front defensively near cheeks
            tHandLX = handW * 0.65;
            tHandLY = -handH * 0.58 + shiver;
            tHandLR = -14;
            tHandLS = 1.04;

            tHandRX = -handW * 0.65;
            tHandRY = -handH * 0.58 - shiver;
            tHandRR = 14;
            tHandRS = 1.04;

            tHaloS = 1.15;
            tHaloO = 0.85;
        } else if (st === 'sad') {
            // Drooping empathetic sadness (e.g., wrong answer or error)
            tRigX = 0;
            tRigY = 8;
            tRigZ = -14;
            tRigRX = -11;
            tRigRY = -4;
            tRigRZ = 6;
            tRigS = 0.96;

            tHeadSX = 1.02;
            tHeadSY = 0.95;
            tGazeX = -4.5;
            tGazeY = 6.2;
            tEyeSX = 1.04;
            tEyeSY = 0.58;
            tEyeTiltL = -15;
            tEyeTiltR = 15;

            // Both hands droop low & inward gently
            tHandLX = handW * 0.25;
            tHandLY = handH * 0.42 - idleBreathH * 0.4;
            tHandLR = 24;
            tHandLS = 0.96;

            tHandRX = -handW * 0.25;
            tHandRY = handH * 0.42 - idleBreathH * 0.4;
            tHandRR = -24;
            tHandRS = 0.96;

            tHaloS = 0.88;
            tHaloO = 0.36;
        }

        // Apply natural blink on top of eye scaleY
        const finalEyeSY = Math.max(0.08, tEyeSY * (1 - blinkClose * 0.92));

        // 5. Spring-interpolate all channels
        const fRig = damp(st === 'hurt' || st === 'scared' ? 18 : 11);
        const fEye = damp(st === 'hurt' || st === 'scared' ? 22 : 16);
        const fHand = damp(st === 'hurt' || st === 'tickle' || st === 'scared' ? 19 : 12);

        const r = internal.rig;
        r.rigX = lerp(r.rigX, tRigX, fRig);
        r.rigY = lerp(r.rigY, tRigY, fRig);
        r.rigZ = lerp(r.rigZ, tRigZ, fRig);
        r.rigRX = lerp(r.rigRX, tRigRX, fRig);
        r.rigRY = lerp(r.rigRY, tRigRY, fRig);
        r.rigRZ = lerp(r.rigRZ, tRigRZ, fRig);
        r.rigS = lerp(r.rigS, tRigS, fRig);

        r.headSX = lerp(r.headSX, tHeadSX, damp(12));
        r.headSY = lerp(r.headSY, tHeadSY, damp(12));
        r.headRZ = lerp(r.headRZ, tHeadRZ, damp(12));

        r.gazeX = lerp(r.gazeX, tGazeX, fEye);
        r.gazeY = lerp(r.gazeY, tGazeY, fEye);
        r.eyeSX = lerp(r.eyeSX, tEyeSX, fEye);
        r.eyeSY = lerp(r.eyeSY, finalEyeSY, damp(28));
        r.eyeTiltL = lerp(r.eyeTiltL, tEyeTiltL, fEye);
        r.eyeTiltR = lerp(r.eyeTiltR, tEyeTiltR, fEye);
        r.smileMix = lerp(r.smileMix, tSmileMix, damp(18));

        r.handLX = lerp(r.handLX, tHandLX, fHand);
        r.handLY = lerp(r.handLY, tHandLY, fHand);
        r.handLR = lerp(r.handLR, tHandLR, fHand);
        r.handLS = lerp(r.handLS, tHandLS, fHand);

        r.handRX = lerp(r.handRX, tHandRX, fHand);
        r.handRY = lerp(r.handRY, tHandRY, fHand);
        r.handRR = lerp(r.handRR, tHandRR, fHand);
        r.handRS = lerp(r.handRS, tHandRS, fHand);

        r.haloS = lerp(r.haloS, tHaloS, damp(10));
        r.haloO = lerp(r.haloO, tHaloO, damp(10));
        r.reactS = lerp(r.reactS, tReactS, damp(15));
        r.reactO = lerp(r.reactO, tReactO, damp(15));

        // 6. Commit GPU transforms & opacities (zero layout thrash!)
        const refs = internal.refs;
        if (refs.rig) {
            refs.rig.style.transform =
                'translate3d(' + r.rigX.toFixed(2) + 'px,' + r.rigY.toFixed(2) + 'px,' + r.rigZ.toFixed(1) + 'px) ' +
                'rotateX(' + r.rigRX.toFixed(2) + 'deg) rotateY(' + r.rigRY.toFixed(2) + 'deg) rotateZ(' + r.rigRZ.toFixed(2) + 'deg) ' +
                'scale(' + r.rigS.toFixed(4) + ')';
        }
        if (refs.head) {
            refs.head.style.transform =
                'scale(' + r.headSX.toFixed(4) + ',' + r.headSY.toFixed(4) + ') rotate(' + r.headRZ.toFixed(2) + 'deg)';
        }
        if (refs.shadow) {
            const shScale = (0.94 + (r.rigS - 1) * 0.5) * r.headSX;
            refs.shadow.style.transform = 'translate3d(' + (r.rigX * 0.6).toFixed(2) + 'px,0,0) scale(' + shScale.toFixed(3) + ')';
        }
        if (refs.halo) {
            refs.halo.style.transform = 'scale(' + r.haloS.toFixed(3) + ')';
            refs.halo.style.opacity = r.haloO.toFixed(3);
        }
        if (refs.haloReact) {
            refs.haloReact.style.transform = 'scale(' + r.reactS.toFixed(3) + ')';
            refs.haloReact.style.opacity = r.reactO.toFixed(3);
        }
        if (refs.eyesRig) {
            refs.eyesRig.setAttribute('transform', 'translate(' + r.gazeX.toFixed(2) + ',' + r.gazeY.toFixed(2) + ')');
        }
        if (refs.eyeUnitL) {
            refs.eyeUnitL.style.transform = 'rotate(' + r.eyeTiltL.toFixed(2) + 'deg) scale(' + r.eyeSX.toFixed(3) + ',' + r.eyeSY.toFixed(3) + ')';
        }
        if (refs.eyeUnitR) {
            refs.eyeUnitR.style.transform = 'rotate(' + r.eyeTiltR.toFixed(2) + 'deg) scale(' + r.eyeSX.toFixed(3) + ',' + r.eyeSY.toFixed(3) + ')';
        }
        if (refs.eyeCapL && refs.eyeCapR && refs.eyeSmileL && refs.eyeSmileR) {
            const capOp = Math.max(0, 1 - r.smileMix * 1.15);
            const smOp = Math.min(1, r.smileMix * 1.15);
            refs.eyeCapL.style.opacity = capOp.toFixed(3);
            refs.eyeCapR.style.opacity = capOp.toFixed(3);
            refs.eyeSmileL.style.opacity = smOp.toFixed(3);
            refs.eyeSmileR.style.opacity = smOp.toFixed(3);
            const smScale = 0.78 + r.smileMix * 0.22;
            refs.eyeSmileL.style.transform = 'scale(' + smScale.toFixed(3) + ')';
            refs.eyeSmileR.style.transform = 'scale(' + smScale.toFixed(3) + ')';
        }
        if (refs.handL) {
            refs.handL.style.transform =
                'translate3d(' + r.handLX.toFixed(2) + 'px,' + r.handLY.toFixed(2) + 'px,0) rotate(' + r.handLR.toFixed(2) + 'deg) scale(' + r.handLS.toFixed(3) + ')';
        }
        if (refs.handR) {
            refs.handR.style.transform =
                'translate3d(' + r.handRX.toFixed(2) + 'px,' + r.handRY.toFixed(2) + 'px,0) rotate(' + r.handRR.toFixed(2) + 'deg) scale(' + r.handRS.toFixed(3) + ')';
        }

        // 7. Organic voice equalizer bars when speaking
        if (st === 'speaking' && refs.bars && refs.bars.length) {
            const weights = [0.68, 1.05, 1.35, 1.05, 0.68];
            for (let i = 0; i < refs.bars.length; i++) {
                const bar = refs.bars[i];
                if (!bar) continue;
                const jitter = reduced ? 0 : Math.sin(t * (7.2 + i * 2.1) + i * 1.3) * 0.22;
                const sy = Math.max(0.28, 0.34 + (a * weights[i]) + jitter * (0.35 + a));
                const op = Math.min(1, 0.52 + a * 0.48);
                bar.style.transform = 'scaleY(' + sy.toFixed(3) + ')';
                bar.style.opacity = op.toFixed(3);
            }
        }
    }

    function onStagePointerMove(e) {
        if (!internal.el || !internal.gazeTargetEl) return;
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const rect = internal.gazeTargetEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        internal.cursorX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
        internal.cursorY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    }

    function onStagePointerLeave() {
        internal.cursorX = 0;
        internal.cursorY = 0;
    }

    function onOrbPointerMove(e) {
        if (!internal.el || (e.pointerType && e.pointerType !== 'mouse')) return;
        const now = performance.now();
        if (internal.lastPointerT > 0) {
            const dt = Math.max(8, now - internal.lastPointerT);
            const dist = Math.hypot(e.clientX - internal.lastPointerX, e.clientY - internal.lastPointerY);
            const speed = dist / dt; // px per ms
            if (speed > 2.9 && internal.state === 'idle' && !checkReducedMotion()) {
                react('scared');
            }
        }
        internal.lastPointerX = e.clientX;
        internal.lastPointerY = e.clientY;
        internal.lastPointerT = now;
    }

    function onOrbClick(e) {
        if (!internal.el) return;
        if (internal.baseState === 'listening' || internal.baseState === 'speaking' || internal.baseState === 'thinking') {
            return; // Never interrupt active live voice state on accidental tap
        }
        const rect = internal.el.getBoundingClientRect();
        internal.orbSizePx = rect.width || internal.orbSizePx;
        const nx = rect.width ? Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1)) : 0;
        const ny = rect.height ? Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1)) : 0;

        const now = performance.now();
        if (now - internal.lastClickAt < 1300) internal.clickStreak++;
        else internal.clickStreak = 1;
        internal.lastClickAt = now;

        // Eye/upper-face poke or rapid repeated clicks -> hurt ("آخ! دردش اومد")
        const nearEyes = ny > -0.35 && ny < 0.2 && Math.abs(nx) > 0.12 && Math.abs(nx) < 0.65;
        if (internal.clickStreak >= 3 || (nearEyes && internal.clickStreak >= 2)) {
            react('hurt', { x: nx, y: ny });
            return;
        }
        // Sides/cheeks/belly -> tickle ("قلقلک")
        if (Math.abs(nx) > 0.32 || ny > 0.26) {
            react('tickle', { x: nx, y: ny });
            return;
        }
        // Rotate cheerfully among laugh, success, tickle
        internal.clickCycle = (internal.clickCycle + 1) % 3;
        const pick = internal.clickCycle === 0 ? 'laugh' : (internal.clickCycle === 1 ? 'success' : 'tickle');
        react(pick, { x: nx, y: ny });
    }

    function bindEvents(orb, targetEl) {
        if (targetEl && targetEl.dataset.serajOrbGazeBound !== '1') {
            let canHover = true;
            try { canHover = !window.matchMedia || window.matchMedia('(hover: hover)').matches; } catch (_) {}
            if (canHover) {
                targetEl.dataset.serajOrbGazeBound = '1';
                targetEl.addEventListener('pointermove', onStagePointerMove, { passive: true });
                targetEl.addEventListener('pointerleave', onStagePointerLeave, { passive: true });
            }
        }
        if (orb && orb.dataset.serajOrbInteractive !== '1') {
            orb.dataset.serajOrbInteractive = '1';
            orb.addEventListener('pointermove', onOrbPointerMove, { passive: true });
            orb.addEventListener('click', onOrbClick);
        }
    }

    function setState(nextState, opts) {
        opts = opts || {};
        const normalized = VALID_STATES.indexOf(nextState) >= 0 ? nextState : 'idle';
        const isTransient = Object.prototype.hasOwnProperty.call(TRANSIENT_DURATIONS, normalized);

        if (internal.transientTimer) {
            clearTimeout(internal.transientTimer);
            internal.transientTimer = null;
        }

        if (!isTransient) {
            internal.baseState = normalized;
        } else if (normalized === 'success' && !opts.keepBase) {
            internal.baseState = 'idle';
        }

        internal.state = normalized;
        if (internal.el) {
            internal.orbSizePx = internal.el.clientWidth || internal.orbSizePx;
            internal.el.setAttribute('data-state', normalized);
            startLoop();
        }

        if (isTransient) {
            const holdMs = Number(opts.durationMs) || TRANSIENT_DURATIONS[normalized] || 1400;
            internal.transientTimer = setTimeout(function () {
                internal.transientTimer = null;
                if (internal.state === normalized) {
                    const restoreTo = (normalized === 'success' && !opts.keepBase) ? 'idle' : (internal.baseState || 'idle');
                    setState(restoreTo);
                    if (restoreTo === 'idle' && typeof internal.onAutoIdle === 'function') {
                        internal.onAutoIdle();
                    }
                }
            }, holdMs);
        }

        return normalized;
    }

    function react(emotion, coords) {
        coords = coords || {};
        const nx = Number.isFinite(Number(coords.x)) ? Math.max(-1, Math.min(1, Number(coords.x))) : 0.35;
        const ny = Number.isFinite(Number(coords.y)) ? Math.max(-1, Math.min(1, Number(coords.y))) : 0.05;
        internal.hitX = nx;
        internal.hitY = ny;
        internal.hitSide = nx <= 0 ? -1 : 1;
        return setState(emotion, { keepBase: true });
    }

    function setAudioLevel(level) {
        const num = Number(level);
        const clamped = Number.isFinite(num) ? Math.max(0, Math.min(1, num)) : 0;
        internal.audioLevel = clamped;
        internal.lastAudioSetAt = performance.now();
        if (internal.el) {
            internal.el.style.setProperty('--audio-level', clamped.toFixed(3));
        }
        return clamped;
    }

    function mount(hostEl, opts) {
        opts = opts || {};
        if (!hostEl) return null;
        internal.host = hostEl;
        internal.onAutoIdle = typeof opts.onAutoIdle === 'function' ? opts.onAutoIdle : null;
        internal.gazeTargetEl = opts.gazeTarget || hostEl.closest('.hs-stage') || hostEl;

        let orb = hostEl.querySelector('#serajOrb');
        if (!orb) {
            hostEl.innerHTML = ORB_MARKUP;
            orb = hostEl.querySelector('#serajOrb');
        }
        internal.el = orb;
        cacheRefs(orb);
        bindEvents(orb, internal.gazeTargetEl);
        setState(opts.initialState || internal.state || 'idle');
        startLoop();
        return orb;
    }

    function resume() {
        if (internal.el) {
            internal.orbSizePx = internal.el.clientWidth || internal.orbSizePx;
            startLoop();
        }
    }

    function destroy() {
        stopLoop();
        if (internal.transientTimer) { clearTimeout(internal.transientTimer); internal.transientTimer = null; }
        if (internal.gazeTargetEl && internal.gazeTargetEl.dataset.serajOrbGazeBound === '1') {
            internal.gazeTargetEl.removeEventListener('pointermove', onStagePointerMove);
            internal.gazeTargetEl.removeEventListener('pointerleave', onStagePointerLeave);
            delete internal.gazeTargetEl.dataset.serajOrbGazeBound;
        }
        if (internal.el && internal.el.dataset.serajOrbInteractive === '1') {
            internal.el.removeEventListener('pointermove', onOrbPointerMove);
            internal.el.removeEventListener('click', onOrbClick);
            delete internal.el.dataset.serajOrbInteractive;
        }
        internal.el = null;
        internal.host = null;
        internal.gazeTargetEl = null;
        internal.refs = {};
    }

    window.SerajOrb = {
        setState: setState,
        react: react,
        setAudioLevel: setAudioLevel,
        getState: function () { return internal.state; },
        mount: mount,
        resume: resume,
        destroy: destroy
    };
})();
