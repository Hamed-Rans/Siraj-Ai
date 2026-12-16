/* ═══════════════════════════════════════════════════════════════
   SERAJ LUMINOUS ORB (اخترکِ نورِ سراج) — Lightweight State Machine
   • Public API:
     - SerajOrb.setState('idle' | 'listening' | 'thinking' | 'speaking' | 'success')
     - SerajOrb.setAudioLevel(level) // 0..1
     - SerajOrb.getState()
     - SerajOrb.mount(hostEl, opts)
     - SerajOrb.destroy()
   • Zero external images or heavy libraries. 60fps CSS transform/opacity.
   ═══════════════════════════════════════════════════════════════ */
(function () {
    const VALID_STATES = ['idle', 'listening', 'thinking', 'speaking', 'success'];
    const SUCCESS_HOLD_MS = 1500;
    const AUDIO_FALLBACK_DELAY_MS = 280;

    const internal = {
        el: null,
        host: null,
        gazeTargetEl: null,
        state: 'idle',
        audioLevel: 0,
        lastAudioSetAt: 0,
        fallbackCheckTimer: null,
        successTimer: null,
        blinkTimer: null,
        blinkClearTimer: null,
        pointerBound: false,
        reducedMotion: false
    };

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
                    '<stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.9"/>' +
                    '<stop offset="55%" stop-color="#38BDF8" stop-opacity="0.65"/>' +
                    '<stop offset="100%" stop-color="#2563EB" stop-opacity="0.4"/>' +
                '</linearGradient>' +
                '<linearGradient id="serajHandSpecL" x1="0.5" y1="0" x2="0.5" y2="1">' +
                    '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.42"/>' +
                    '<stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>' +
                '</linearGradient>' +
            '</defs>' +
            '<path d="M22 4C30.5 4 36 10.5 36 19.5V33C36 42.2 29.8 49 21.5 49C13.2 49 8 42.2 8 33V21.5C8 14.5 11.5 8 17 5.2C18.6 4.4 20.3 4 22 4Z" fill="url(#serajHandBodyL)" stroke="url(#serajHandRimL)" stroke-width="1.4"/>' +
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
                    '<stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.9"/>' +
                    '<stop offset="55%" stop-color="#38BDF8" stop-opacity="0.65"/>' +
                    '<stop offset="100%" stop-color="#2563EB" stop-opacity="0.4"/>' +
                '</linearGradient>' +
                '<linearGradient id="serajHandSpecR" x1="0.5" y1="0" x2="0.5" y2="1">' +
                    '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.42"/>' +
                    '<stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>' +
                '</linearGradient>' +
            '</defs>' +
            '<path d="M22 4C13.5 4 8 10.5 8 19.5V33C8 42.2 14.2 49 22.5 49C30.8 49 36 42.2 36 33V21.5C36 14.5 32.5 8 27 5.2C25.4 4.4 23.7 4 22 4Z" fill="url(#serajHandBodyR)" stroke="url(#serajHandRimR)" stroke-width="1.4"/>' +
            '<ellipse cx="23" cy="14" rx="8.5" ry="5.5" fill="url(#serajHandSpecR)"/>' +
        '</svg>';

    const ORB_MARKUP =
        '<div class="seraj-orb" id="serajOrb" data-state="idle" data-audio-fallback="true" role="img" aria-label="اخترک نور سراج">' +
            '<div class="seraj-orb-halo" aria-hidden="true"></div>' +
            '<div class="seraj-orb-halo-react" aria-hidden="true"></div>' +
            '<div class="seraj-orb-ripples" aria-hidden="true">' +
                '<span class="seraj-orb-ripple seraj-orb-ripple--1"></span>' +
                '<span class="seraj-orb-ripple seraj-orb-ripple--2"></span>' +
            '</div>' +
            '<div class="seraj-orb-float">' +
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
                '<div class="seraj-orb-head">' +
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
                            '<stop offset="100%" stop-color="#BAE6FD" stop-opacity="0.52"/>' +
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

                    '<!-- Main Glass Sphere Body (Deep Eclipse Core + Luminous Rim) -->' +
                    '<circle cx="100" cy="100" r="84" fill="url(#serajSphereBody)"/>' +
                    '<circle cx="100" cy="100" r="84" fill="url(#serajEdgeBloom)"/>' +
                    '<circle class="seraj-orb-core-pulse" cx="100" cy="100" r="68" fill="url(#serajCoreGlow)"/>' +
                    '<circle cx="100" cy="100" r="83.2" stroke="url(#serajRimStroke)" stroke-width="1.6"/>' +

                    '<!-- Polished Glass Specular Highlights -->' +
                    '<ellipse cx="100" cy="50" rx="54" ry="24" fill="url(#serajSpecularTop)"/>' +
                    '<path d="M58 51 A52 52 0 0 1 142 51" stroke="#E8FAFF" stroke-opacity="0.32" stroke-width="1.4" stroke-linecap="round"/>' +
                    '<ellipse cx="100" cy="160" rx="42" ry="12" fill="url(#serajSpecularBottom)"/>' +

                    '<!-- Intelligent Geometric Capsule Eyes & Success Smile Arcs -->' +
                    '<g class="seraj-eyes-rig" id="serajEyesRig">' +
                        '<g class="seraj-eyes-glow">' +
                            '<g transform="translate(80, 96)">' +
                                '<g class="seraj-eye-unit">' +
                                    '<rect class="seraj-eye-capsule" x="-6.5" y="-12" width="13" height="24" rx="6.5" fill="#E8FAFF"/>' +
                                    '<path class="seraj-eye-smile" d="M-8.5 2 Q0 -7.5 8.5 2" stroke="#E8FAFF" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
                                '</g>' +
                            '</g>' +
                            '<g transform="translate(120, 96)">' +
                                '<g class="seraj-eye-unit">' +
                                    '<rect class="seraj-eye-capsule" x="-6.5" y="-12" width="13" height="24" rx="6.5" fill="#E8FAFF"/>' +
                                    '<path class="seraj-eye-smile" d="M-8.5 2 Q0 -7.5 8.5 2" stroke="#E8FAFF" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
                                '</g>' +
                            '</g>' +
                        '</g>' +
                    '</g>' +

                    '<!-- Minimal Luminous Voice Wave (Speaking State) -->' +
                    '<g class="seraj-voice-wave" id="serajVoiceWave">' +
                        '<rect class="seraj-wave-bar seraj-wave-bar--1" x="74" y="131" width="3.6" height="10" rx="1.8" fill="#BAE6FD"/>' +
                        '<rect class="seraj-wave-bar seraj-wave-bar--2" x="86" y="129" width="3.6" height="14" rx="1.8" fill="#E8FAFF"/>' +
                        '<rect class="seraj-wave-bar seraj-wave-bar--3" x="98.2" y="127" width="3.6" height="18" rx="1.8" fill="#E8FAFF"/>' +
                        '<rect class="seraj-wave-bar seraj-wave-bar--4" x="110.4" y="129" width="3.6" height="14" rx="1.8" fill="#E8FAFF"/>' +
                        '<rect class="seraj-wave-bar seraj-wave-bar--5" x="122.4" y="131" width="3.6" height="10" rx="1.8" fill="#BAE6FD"/>' +
                    '</g>' +
                '</svg>' +
                '</div>' +
                '<div class="seraj-hand seraj-hand--left" aria-hidden="true"><div class="seraj-hand-inner">' + HAND_SVG_L + '</div></div>' +
                '<div class="seraj-hand seraj-hand--right" aria-hidden="true"><div class="seraj-hand-inner">' + HAND_SVG_R + '</div></div>' +
            '</div>' +
            '<div class="seraj-sparkles" aria-hidden="true">' +
                '<span class="seraj-sparkle seraj-sparkle--1"><svg viewBox="0 0 24 24"><path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7Z" fill="#F5C26B"/></svg></span>' +
                '<span class="seraj-sparkle seraj-sparkle--2"><svg viewBox="0 0 24 24"><path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7Z" fill="#F5C26B"/></svg></span>' +
                '<span class="seraj-sparkle seraj-sparkle--3"><svg viewBox="0 0 24 24"><path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7Z" fill="#F5C26B"/></svg></span>' +
                '<span class="seraj-sparkle seraj-sparkle--4"><svg viewBox="0 0 24 24"><path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7Z" fill="#F5C26B"/></svg></span>' +
            '</div>' +
        '</div>';

    function checkReducedMotion() {
        try {
            return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch (_) {
            return false;
        }
    }

    function clearBlinkTimers() {
        if (internal.blinkTimer) { clearTimeout(internal.blinkTimer); internal.blinkTimer = null; }
        if (internal.blinkClearTimer) { clearTimeout(internal.blinkClearTimer); internal.blinkClearTimer = null; }
        if (internal.el) internal.el.classList.remove('is-blinking');
    }

    function scheduleNextBlink() {
        clearBlinkTimers();
        if (!internal.el || checkReducedMotion()) return;
        if (internal.state !== 'idle' && internal.state !== 'listening') return;
        const delay = 3000 + Math.random() * 2000; // 3 to 5 seconds
        internal.blinkTimer = setTimeout(function () {
            internal.blinkTimer = null;
            if (!internal.el) return;
            if (internal.state === 'idle' || internal.state === 'listening') {
                internal.el.classList.add('is-blinking');
                internal.blinkClearTimer = setTimeout(function () {
                    internal.blinkClearTimer = null;
                    if (internal.el) internal.el.classList.remove('is-blinking');
                    scheduleNextBlink();
                }, 150);
            }
        }, delay);
    }

    function clearFallbackTimer() {
        if (internal.fallbackCheckTimer) {
            clearTimeout(internal.fallbackCheckTimer);
            internal.fallbackCheckTimer = null;
        }
    }

    function refreshFallbackMode() {
        clearFallbackTimer();
        if (!internal.el) return;
        if (internal.state !== 'listening' && internal.state !== 'speaking') {
            internal.el.setAttribute('data-audio-fallback', 'false');
            return;
        }
        const elapsed = performance.now() - internal.lastAudioSetAt;
        if (!internal.lastAudioSetAt || elapsed > AUDIO_FALLBACK_DELAY_MS) {
            internal.el.setAttribute('data-audio-fallback', 'true');
        } else {
            internal.el.setAttribute('data-audio-fallback', 'false');
            internal.fallbackCheckTimer = setTimeout(refreshFallbackMode, AUDIO_FALLBACK_DELAY_MS + 40);
        }
    }

    function resetGaze() {
        if (!internal.el) return;
        internal.el.style.setProperty('--orb-gaze-x', '0');
        internal.el.style.setProperty('--orb-gaze-y', '0');
    }

    function onPointerMove(e) {
        if (!internal.el || !internal.gazeTargetEl) return;
        if (e.pointerType && e.pointerType !== 'mouse') return;
        if (checkReducedMotion()) return;
        if (internal.state !== 'idle' && internal.state !== 'listening') return;
        const rect = internal.gazeTargetEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
        internal.el.style.setProperty('--orb-gaze-x', nx.toFixed(3));
        internal.el.style.setProperty('--orb-gaze-y', ny.toFixed(3));
    }

    function onPointerLeave() {
        resetGaze();
    }

    function bindGazeEvents(targetEl) {
        if (!targetEl || targetEl.dataset.serajOrbGazeBound === '1') return;
        let canHover = true;
        try {
            canHover = !window.matchMedia || window.matchMedia('(hover: hover)').matches;
        } catch (_) {}
        if (!canHover) return;
        targetEl.dataset.serajOrbGazeBound = '1';
        targetEl.addEventListener('pointermove', onPointerMove, { passive: true });
        targetEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    function setState(nextState) {
        const normalized = VALID_STATES.indexOf(nextState) >= 0 ? nextState : 'idle';
        internal.state = normalized;

        if (internal.successTimer) {
            clearTimeout(internal.successTimer);
            internal.successTimer = null;
        }

        if (internal.el) {
            internal.el.setAttribute('data-state', normalized);
            if (normalized !== 'idle' && normalized !== 'listening') {
                resetGaze();
            }
            if (normalized !== 'listening' && normalized !== 'speaking') {
                setAudioLevel(0, true);
            }
        }

        if (normalized === 'idle' || normalized === 'listening') {
            scheduleNextBlink();
        } else {
            clearBlinkTimers();
        }

        refreshFallbackMode();

        if (normalized === 'success') {
            internal.successTimer = setTimeout(function () {
                internal.successTimer = null;
                if (internal.state === 'success') {
                    setState('idle');
                    if (typeof internal.onAutoIdle === 'function') {
                        internal.onAutoIdle();
                    }
                }
            }, SUCCESS_HOLD_MS);
        }

        return normalized;
    }

    function setAudioLevel(level, silentInternalReset) {
        const num = Number(level);
        const clamped = Number.isFinite(num) ? Math.max(0, Math.min(1, num)) : 0;
        internal.audioLevel = clamped;
        if (!silentInternalReset) {
            internal.lastAudioSetAt = performance.now();
        }
        if (internal.el) {
            internal.el.style.setProperty('--audio-level', clamped.toFixed(3));
            if (!silentInternalReset && (internal.state === 'listening' || internal.state === 'speaking')) {
                internal.el.setAttribute('data-audio-fallback', 'false');
                clearFallbackTimer();
                internal.fallbackCheckTimer = setTimeout(refreshFallbackMode, AUDIO_FALLBACK_DELAY_MS + 40);
            }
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
        bindGazeEvents(internal.gazeTargetEl);
        setState(opts.initialState || internal.state || 'idle');
        return orb;
    }

    function destroy() {
        clearBlinkTimers();
        clearFallbackTimer();
        if (internal.successTimer) { clearTimeout(internal.successTimer); internal.successTimer = null; }
        if (internal.gazeTargetEl && internal.gazeTargetEl.dataset.serajOrbGazeBound === '1') {
            internal.gazeTargetEl.removeEventListener('pointermove', onPointerMove);
            internal.gazeTargetEl.removeEventListener('pointerleave', onPointerLeave);
            delete internal.gazeTargetEl.dataset.serajOrbGazeBound;
        }
        internal.el = null;
        internal.host = null;
        internal.gazeTargetEl = null;
    }

    window.SerajOrb = {
        setState: setState,
        setAudioLevel: setAudioLevel,
        getState: function () { return internal.state; },
        mount: mount,
        destroy: destroy
    };
})();
