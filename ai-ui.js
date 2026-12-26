/* ==========================================================================
   AI-UI.JS — Studio Dahpat 60fps SpringValue Dynamic Island Engine
   Unified across Desktop (>=761px) and Mobile (<=760px):
   - Damped harmonic oscillator physics (5 independent springs: w, h, r, sx, sy)
   - Mobile collision-push header exit/return (#ghTitleIsland & #ghLeftIslands)
   - Integrated in-app notifications inside the Dynamic Island (view-notif)
   - Smooth plus-tray open & close animation (delayed overflow clipping)
   - Hold "نما" shortcut stays on current tab (برنامه / توان / نما)
   - Mobile Grok half-sheet drag & back-button guard preserved
   ========================================================================== */
(function () {
    'use strict';
    window.__aiUiCssSlide = true;
    window.__aiUiCleanFs = true;
    window.__aiUiSpringEngine = true;

    function isMobileVp() {
        return window.matchMedia ? window.matchMedia('(max-width: 760px)').matches : window.innerWidth <= 760;
    }

    /* ── 1) Damped Harmonic Oscillator (Exact Reference Prototype Spring Engine) ── */
    class SpringValue {
        constructor(initial, config = {}) {
            this.value = initial;
            this.target = initial;
            this.velocity = 0;
            this.stiffness = config.stiffness !== undefined ? config.stiffness : 250;
            this.damping = config.damping !== undefined ? config.damping : 19;
            this.mass = config.mass !== undefined ? config.mass : 1;
        }
        setConfig(cfg) {
            if (cfg.stiffness !== undefined) this.stiffness = cfg.stiffness;
            if (cfg.damping !== undefined) this.damping = cfg.damping;
            if (cfg.mass !== undefined) this.mass = cfg.mass;
        }
        setTarget(nextTarget) {
            this.target = nextTarget;
        }
        impulse(kick) {
            this.velocity += kick;
        }
        step(dt) {
            const safeDt = Math.min(dt, 0.032);
            const force = -this.stiffness * (this.value - this.target);
            const dampingForce = -this.damping * this.velocity;
            const acceleration = (force + dampingForce) / this.mass;
            this.velocity += acceleration * safeDt;
            this.value += this.velocity * safeDt;
        }
        isSettled() {
            return Math.abs(this.target - this.value) < 0.05 && Math.abs(this.velocity) < 0.05;
        }
    }

    const SPRING_PRESETS = {
        jellyExpand:   { stiffness: 215, damping: 15.2, mass: 1.06 },
        jellyCollapse: { stiffness: 255, damping: 19.2, mass: 1.0 },
        inputMorph:    { stiffness: 270, damping: 19.5, mass: 1.0 },
        notifMorph:    { stiffness: 245, damping: 18.0, mass: 1.0 },
        lineStretch:   { stiffness: 165, damping: 14.8, mass: 1.04 },
        squash:        { stiffness: 295, damping: 15,   mass: 0.9 },
        fsExpand:      { stiffness: 215, damping: 21.5, mass: 1.0 },
        fsCollapse:    { stiffness: 240, damping: 23.5, mass: 1.0 }
    };

    /* Exact SpringValue rect morph between docked right panel <-> fullscreen AI (desktop) */
    function getDockedWsRect() {
        return {
            top: 86,
            right: 14,
            width: Math.min(426, Math.round(window.innerWidth * 0.43)),
            height: Math.max(360, window.innerHeight - 100),
            radius: 32
        };
    }
    function getFsWsRect() {
        return {
            top: 14,
            right: 14,
            width: Math.max(360, window.innerWidth - 28),
            height: Math.max(360, window.innerHeight - 28),
            radius: 30
        };
    }
    const wsRect = {
        top: new SpringValue(86, SPRING_PRESETS.fsExpand),
        right: new SpringValue(14, SPRING_PRESETS.fsExpand),
        width: new SpringValue(426, SPRING_PRESETS.fsExpand),
        height: new SpringValue(700, SPRING_PRESETS.fsExpand),
        radius: new SpringValue(32, SPRING_PRESETS.fsExpand),
        rafId: null,
        lastTime: 0
    };
    function clearWsInlineRect() {
        const ws = document.getElementById('aiWorkspace');
        if (!ws) return;
        ws.classList.remove('ai-spring-rect');
        ['top', 'right', 'width', 'height', 'border-radius'].forEach(function (p) { ws.style.removeProperty(p); });
    }
    function applyWsRect(ws) {
        ws.style.setProperty('top', wsRect.top.value.toFixed(2) + 'px', 'important');
        ws.style.setProperty('right', wsRect.right.value.toFixed(2) + 'px', 'important');
        ws.style.setProperty('width', Math.max(280, wsRect.width.value).toFixed(2) + 'px', 'important');
        ws.style.setProperty('height', Math.max(300, wsRect.height.value).toFixed(2) + 'px', 'important');
        ws.style.setProperty('border-radius', Math.max(18, wsRect.radius.value).toFixed(2) + 'px', 'important');
    }
    function animateWsRectTo(fromRect, toRect, preset) {
        const ws = document.getElementById('aiWorkspace');
        if (!ws || isMobileVp()) return;
        ws.classList.add('ai-spring-rect');
        ['top', 'right', 'width', 'height', 'radius'].forEach(function (k) {
            wsRect[k].value = fromRect[k];
            wsRect[k].velocity = 0;
            wsRect[k].setConfig(preset);
            wsRect[k].setTarget(toRect[k]);
        });
        applyWsRect(ws);
        if (wsRect.rafId) return;
        wsRect.lastTime = performance.now();
        const tick = function (now) {
            const dt = (now - wsRect.lastTime) / 1000;
            wsRect.lastTime = now;
            wsRect.top.step(dt); wsRect.right.step(dt); wsRect.width.step(dt); wsRect.height.step(dt); wsRect.radius.step(dt);
            applyWsRect(ws);
            const done = wsRect.top.isSettled() && wsRect.right.isSettled() && wsRect.width.isSettled() && wsRect.height.isSettled() && wsRect.radius.isSettled();
            if (done) {
                wsRect.rafId = null;
                clearWsInlineRect();
            } else {
                wsRect.rafId = requestAnimationFrame(tick);
            }
        };
        wsRect.rafId = requestAnimationFrame(tick);
    }

    function getIdleDims() {
        if (isMobileVp()) {
            const w = Math.min(168, Math.max(136, window.innerWidth - 210));
            return { w: w, h: 46, r: 23 };
        }
        return { w: 236, h: 52, r: 26 };
    }
    function getInputDims() {
        if (isMobileVp()) {
            return { w: Math.min(368, window.innerWidth - 20), h: 52, r: 26 };
        }
        return { w: Math.min(375, window.innerWidth - 28), h: 54, r: 27 };
    }
    function getThinkingDims() {
        if (isMobileVp()) {
            return { w: Math.min(208, window.innerWidth - 40), h: 46, r: 23 };
        }
        return { w: 210, h: 44, r: 22 };
    }
    function getAnswerWidth() {
        return isMobileVp() ? Math.min(372, window.innerWidth - 20) : Math.min(440, window.innerWidth - 28);
    }
    function getNotifDims(text) {
        const len = (text || '').length;
        if (isMobileVp()) {
            const w = Math.min(window.innerWidth - 22, Math.max(236, Math.round(len * 6.8 + 84)));
            return { w: w, h: 48, r: 24 };
        }
        const w = Math.min(410, Math.max(286, Math.round(len * 7.2 + 96)));
        return { w: w, h: 52, r: 26 };
    }

    const islandState = {
        mode: 'idle',           // 'idle' | 'input' | 'thinking' | 'streaming' | 'answer' | 'notif'
        currentQuery: '',
        lastAnswerHeight: 0,
        streamWordCount: 0,
        streamDelayTimer: null,
        notifTimer: null,
        notifDrainTimer: null,
        notifQueue: [],
        trayCloseTimer: null,
        rafId: null,
        lastTime: 0,
        pendingText: ''
    };

    const initDims = getIdleDims();
    const springs = {
        w: new SpringValue(initDims.w, SPRING_PRESETS.jellyCollapse),
        h: new SpringValue(initDims.h, SPRING_PRESETS.jellyCollapse),
        r: new SpringValue(initDims.r, SPRING_PRESETS.jellyCollapse),
        sx: new SpringValue(1, SPRING_PRESETS.squash),
        sy: new SpringValue(1, SPRING_PRESETS.squash)
    };

    function getEls() {
        return {
            header: document.getElementById('sirajGlobalHeader'),
            island: document.getElementById('aiDynamicIsland'),
            glow: document.getElementById('island-ambient-glow'),
            viewIdle: document.getElementById('adiPillView'),
            viewInput: document.getElementById('adiExpandedView'),
            viewThinking: document.getElementById('adiThinkingView'),
            viewAnswer: document.getElementById('adiAnswerView'),
            viewNotif: document.getElementById('adiNotifView'),
            notifIcon: document.getElementById('adiNotifIcon'),
            notifText: document.getElementById('adiNotifText'),
            input: document.getElementById('aiIslandInput'),
            queryPreview: document.getElementById('answerQueryPreview'),
            streamBody: document.getElementById('adiAnswerBody'),
            plusWrap: document.getElementById('adiPlusWrap'),
            morphBtn: document.getElementById('adiMorphBtn')
        };
    }

    /* Push mobile logo (right) & profile/notif pill (left) outward in real-time lockstep
       with the expanding Dynamic Island, and bring them smoothly back on collapse */
    function applyMobileHeaderPush(curW) {
        const header = document.getElementById('sirajGlobalHeader');
        if (!header) return;
        if (!isMobileVp()) {
            header.style.removeProperty('--adi-push-rx');
            header.style.removeProperty('--adi-push-lx');
            header.style.removeProperty('--adi-push-op');
            header.style.removeProperty('--adi-push-sc');
            header.classList.remove('adi-mob-header-pushed');
            return;
        }
        const idleW = getIdleDims().w;
        const delta = Math.max(0, (curW - idleW) / 2);
        if (delta <= 1 && islandState.mode === 'idle') {
            header.style.setProperty('--adi-push-rx', '0px');
            header.style.setProperty('--adi-push-lx', '0px');
            header.style.setProperty('--adi-push-op', '1');
            header.style.setProperty('--adi-push-sc', '1');
            header.classList.remove('adi-mob-header-pushed');
            return;
        }
        const progress = Math.min(1, delta / 52);
        const pushPx = Math.round(delta * 1.15 + progress * 28);
        const op = Math.max(0, 1 - progress * 1.45);
        const sc = Math.max(0.84, 1 - progress * 0.14);
        header.style.setProperty('--adi-push-rx', pushPx + 'px');
        header.style.setProperty('--adi-push-lx', (-pushPx) + 'px');
        header.style.setProperty('--adi-push-op', op.toFixed(3));
        header.style.setProperty('--adi-push-sc', sc.toFixed(3));
        header.classList.toggle('adi-mob-header-pushed', progress > 0.22);
    }

    function applyShellInline(island, w, h, r, sx, sy) {
        if (!island) return;
        const safeW = Math.max(120, w);
        const safeH = Math.max(38, h);
        const safeR = Math.max(14, r);
        island.style.setProperty('width', safeW.toFixed(2) + 'px', 'important');
        island.style.setProperty('height', safeH.toFixed(2) + 'px', 'important');
        island.style.setProperty('border-radius', safeR.toFixed(2) + 'px', 'important');
        island.style.setProperty('transform', 'scale(' + sx.toFixed(4) + ', ' + sy.toFixed(4) + ')', 'important');
        applyMobileHeaderPush(safeW);
    }

    function startPhysicsLoop() {
        if (islandState.rafId) return;
        const els = getEls();
        if (!els.island) return;
        islandState.lastTime = performance.now();

        const tick = function (now) {
            const dt = (now - islandState.lastTime) / 1000;
            islandState.lastTime = now;

            springs.w.step(dt);
            springs.h.step(dt);
            springs.r.step(dt);
            springs.sx.step(dt);
            springs.sy.step(dt);

            applyShellInline(els.island, springs.w.value, springs.h.value, springs.r.value, springs.sx.value, springs.sy.value);

            const settled =
                springs.w.isSettled() &&
                springs.h.isSettled() &&
                springs.r.isSettled() &&
                springs.sx.isSettled() &&
                springs.sy.isSettled();

            if (settled) {
                islandState.rafId = null;
                applyMobileHeaderPush(springs.w.target);
            } else {
                islandState.rafId = requestAnimationFrame(tick);
            }
        };

        islandState.rafId = requestAnimationFrame(tick);
    }

    function animateShellTo(widthPx, heightPx, radiusPx, preset, jellyKick) {
        const p = preset || SPRING_PRESETS.jellyExpand;
        springs.w.setConfig(p);
        springs.h.setConfig(p);
        springs.r.setConfig(p);
        springs.w.setTarget(widthPx);
        springs.h.setTarget(heightPx);
        springs.r.setTarget(radiusPx);
        if (jellyKick) {
            springs.sx.impulse(jellyKick.x || 0);
            springs.sy.impulse(jellyKick.y || 0);
        }
        startPhysicsLoop();
    }

    function showView(key) {
        const els = getEls();
        const map = {
            idle: els.viewIdle,
            input: els.viewInput,
            thinking: els.viewThinking,
            answer: els.viewAnswer,
            notif: els.viewNotif
        };
        Object.keys(map).forEach(function (k) {
            if (map[k]) map[k].classList.toggle('is-active', k === key);
        });
    }

    function setIslandState(nextMode) {
        const els = getEls();
        islandState.mode = nextMode;
        if (els.island) els.island.setAttribute('data-state', nextMode);
    }

    function clearStreamTimer() {
        if (islandState.streamDelayTimer) {
            clearTimeout(islandState.streamDelayTimer);
            islandState.streamDelayTimer = null;
        }
    }

    function clearNotifTimer() {
        if (islandState.notifTimer) {
            clearTimeout(islandState.notifTimer);
            islandState.notifTimer = null;
        }
    }

    function scheduleNotifDrain() {
        if (islandState.notifDrainTimer) clearTimeout(islandState.notifDrainTimer);
        if (!islandState.notifQueue.length) return;
        islandState.notifDrainTimer = setTimeout(function () {
            islandState.notifDrainTimer = null;
            if (islandState.mode === 'idle' && islandState.notifQueue.length) {
                const next = islandState.notifQueue.shift();
                presentNotif(next.msg, next.type, next.durationMs);
            }
        }, 280);
    }

    function syncAnswerHeight(isInitialOpen) {
        if (islandState.mode !== 'streaming' && islandState.mode !== 'answer') return;
        const els = getEls();
        if (!els.viewAnswer) return;
        const targetWidth = getAnswerWidth();
        els.viewAnswer.style.width = targetWidth + 'px';
        const maxH = Math.max(200, window.innerHeight - (isMobileVp() ? 150 : 130));
        const minH = isMobileVp() ? 148 : 176;
        const measuredH = Math.min(els.viewAnswer.offsetHeight + 4, maxH);

        if (isInitialOpen) {
            const initialH = Math.max(minH, measuredH);
            islandState.lastAnswerHeight = initialH;
            animateShellTo(targetWidth, initialH, isMobileVp() ? 28 : 36, SPRING_PRESETS.jellyExpand, { x: 0.38, y: 0.52 });
            return;
        }

        const desiredH = Math.max(minH, measuredH);
        if (Math.abs(desiredH - islandState.lastAnswerHeight) >= 4) {
            const isGrowing = desiredH > islandState.lastAnswerHeight;
            islandState.lastAnswerHeight = desiredH;
            springs.h.setConfig(SPRING_PRESETS.lineStretch);
            springs.h.setTarget(desiredH);
            if (isGrowing) springs.sy.impulse(0.14);
            startPhysicsLoop();
        }
    }

    function renderStreamWords(rawText, isDone) {
        const els = getEls();
        if (!els.streamBody) return;
        const words = (rawText || '').trim() ? rawText.trim().split(/\s+/) : [];
        let cursor = els.streamBody.querySelector('.stream-cursor');
        if (!cursor && !isDone) {
            cursor = document.createElement('span');
            cursor.className = 'stream-cursor';
            els.streamBody.appendChild(cursor);
        }
        while (islandState.streamWordCount < words.length) {
            const w = words[islandState.streamWordCount++];
            const sp = document.createElement('span');
            sp.className = 'stream-word';
            sp.textContent = (islandState.streamWordCount > 1 ? ' ' : '') + w;
            if (cursor && cursor.parentNode === els.streamBody) {
                els.streamBody.insertBefore(sp, cursor);
            } else {
                els.streamBody.appendChild(sp);
            }
        }
        if (isDone && cursor) cursor.remove();
        syncAnswerHeight(false);
    }

    function closePlusTraySmooth() {
        const els = getEls();
        if (els.plusWrap) els.plusWrap.classList.remove('open');
    }

    function transitionToIdle(skipNotifDrain) {
        clearStreamTimer();
        clearNotifTimer();
        const els = getEls();
        const wasExpanded = islandState.mode === 'streaming' || islandState.mode === 'answer';
        setIslandState('idle');
        if (els.glow) els.glow.classList.remove('is-breathing');
        if (els.island) {
            els.island.classList.remove('expanded', 'adi-closing', 'adi-answering', 'adi-prominent', 'adi-done', 'ai-busy', 'adi-answer-out', 'adi-notif-on');
            els.island.removeAttribute('data-notif-type');
        }
        closePlusTraySmooth();
        if (els.input) { els.input.blur(); els.input.value = ''; }
        if (els.morphBtn) els.morphBtn.classList.remove('has-text', 'visible');
        springs.sx.setTarget(1);
        springs.sy.setTarget(1);
        showView('idle');
        const idle = getIdleDims();
        animateShellTo(
            idle.w,
            idle.h,
            idle.r,
            SPRING_PRESETS.jellyCollapse,
            wasExpanded ? { x: -0.34, y: -0.38 } : { x: -0.14, y: -0.12 }
        );
        if (!skipNotifDrain) scheduleNotifDrain();
    }

    function transitionToInput() {
        const els = getEls();
        if (!els.island) return;
        clearStreamTimer();
        clearNotifTimer();
        if (islandState.notifDrainTimer) { clearTimeout(islandState.notifDrainTimer); islandState.notifDrainTimer = null; }
        setIslandState('input');
        els.island.classList.remove('adi-closing', 'adi-just-closed', 'adi-answering', 'adi-prominent', 'adi-notif-on');
        els.island.removeAttribute('data-notif-type');
        els.island.classList.add('expanded');
        if (els.glow) els.glow.classList.remove('is-breathing');
        springs.sx.setTarget(1);
        springs.sy.setTarget(1);
        const dims = getInputDims();
        showView('input');
        animateShellTo(dims.w, dims.h, dims.r, SPRING_PRESETS.inputMorph, { x: 0.26, y: 0.14 });
        if (typeof syncAllAiUi === 'function') syncAllAiUi();
        if (typeof window.adiRenderFileChip === 'function') window.adiRenderFileChip();
        if (typeof window.adiSyncMorphBtn === 'function') window.adiSyncMorphBtn();
        if (isMobileVp() && typeof window.adiShowFastTip === 'function') window.adiShowFastTip();
        setTimeout(function () {
            if (islandState.mode === 'input' && els.input) {
                try { els.input.focus({ preventScroll: true }); } catch (_) { try { els.input.focus(); } catch (_) {} }
            }
        }, 120);
    }

    function transitionToThinking() {
        const els = getEls();
        if (!els.island) return;
        clearStreamTimer();
        clearNotifTimer();
        setIslandState('thinking');
        islandState.streamWordCount = 0;
        islandState.pendingText = '';
        els.island.classList.remove('expanded', 'adi-closing', 'adi-prominent', 'adi-done', 'adi-answer-out', 'adi-notif-on');
        els.island.removeAttribute('data-notif-type');
        els.island.classList.add('adi-answering', 'ai-busy');
        closePlusTraySmooth();
        if (els.input) els.input.blur();
        if (els.glow) els.glow.classList.add('is-breathing');
        showView('thinking');
        const dims = getThinkingDims();
        animateShellTo(dims.w, dims.h, dims.r, SPRING_PRESETS.jellyCollapse, { x: -0.24, y: 0.14 });
    }

    function transitionToStreaming() {
        const els = getEls();
        if (!els.island || (islandState.mode === 'streaming' || islandState.mode === 'answer')) return;
        setIslandState('streaming');
        els.island.classList.add('adi-prominent');
        if (els.glow) els.glow.classList.remove('is-breathing');
        const titleEl = document.getElementById('adiAnswerTitle');
        if (titleEl) titleEl.textContent = 'پاسخ سراج';
        if (els.queryPreview) {
            els.queryPreview.textContent = islandState.currentQuery ? ('• ' + islandState.currentQuery) : '';
        }
        if (els.streamBody) {
            els.streamBody.innerHTML = '<span class="stream-cursor"></span>';
        }
        islandState.streamWordCount = 0;
        showView('answer');
        requestAnimationFrame(function () { syncAnswerHeight(true); });
        clearStreamTimer();
        islandState.streamDelayTimer = setTimeout(function () {
            islandState.streamDelayTimer = null;
            if (islandState.pendingText) {
                renderStreamWords(islandState.pendingText, typeof ADI !== 'undefined' && ADI.done);
            }
        }, 230);
    }

    /* ── 2) Integrated Dynamic Island In-App Notifications ── */
    const NOTIF_ICONS = {
        success: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>',
        error:   '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16h.01"/></svg>',
        warning: '<svg viewBox="0 0 24 24"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4M12 17h.01"/></svg>',
        info:    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>'
    };

    function presentNotif(msg, type, durationMs) {
        const els = getEls();
        if (!els.island || !els.viewNotif || !els.notifText || !els.notifIcon) return false;
        const kind = NOTIF_ICONS[type] ? type : 'info';
        const cleanMsg = String(msg || '').replace(/\s+/g, ' ').trim();
        if (!cleanMsg) return false;
        clearNotifTimer();
        setIslandState('notif');
        els.island.classList.add('adi-notif-on');
        els.island.setAttribute('data-notif-type', kind);
        els.notifIcon.innerHTML = NOTIF_ICONS[kind];
        els.notifText.textContent = cleanMsg;
        showView('notif');
        const dims = getNotifDims(cleanMsg);
        animateShellTo(dims.w, dims.h, dims.r, SPRING_PRESETS.notifMorph, { x: 0.22, y: 0.12 });
        islandState.notifTimer = setTimeout(function () {
            islandState.notifTimer = null;
            if (islandState.mode === 'notif') transitionToIdle();
        }, Math.max(1800, durationMs || 3200));
        return true;
    }

    window.showIslandNotif = function (msg, type, durationMs) {
        const els = getEls();
        if (!els.island || !els.viewNotif) return false;
        // If AI workspace is covering the screen (fullscreen), let fallback toast display
        const stage = typeof window.getAiStage === 'function' ? window.getAiStage() : 'island';
        if (stage === 'fullscreen') return false;
        if (islandState.mode === 'idle') {
            return presentNotif(msg, type, durationMs);
        }
        if (islandState.mode === 'notif') {
            return presentNotif(msg, type, durationMs);
        }
        if (islandState.notifQueue.length < 5) {
            islandState.notifQueue.push({ msg: msg, type: type, durationMs: durationMs });
        }
        return true;
    };

    window.dismissIslandNotif = function (ev) {
        if (ev) ev.stopPropagation();
        if (islandState.mode === 'notif') transitionToIdle();
    };

    /* Public hook for mobile hold "نما" button (stays on current page!) */
    window.adiExpandForHold = function () {
        transitionToInput();
        const inp = document.getElementById('aiIslandInput');
        if (inp) {
            try { inp.focus({ preventScroll: true }); } catch (_) { try { inp.focus(); } catch (_) {} }
        }
    };

    /* ── 3) Mobile Short Phrases ── */
    const MOBILE_PILL_PHRASES = ['از سراج بپرس', 'معنی واژه؟', 'برنامه‌ریزی؟'];
    let _mobIdx = 0;
    function syncMobilePillLabel() {
        if (!isMobileVp()) return;
        const lbl = document.getElementById('adiPillLabel');
        const di = document.getElementById('aiDynamicIsland');
        if (!lbl || !di || islandState.mode !== 'idle') return;
        const txt = (lbl.textContent || '').trim();
        if (!MOBILE_PILL_PHRASES.includes(txt)) lbl.textContent = MOBILE_PILL_PHRASES[0];
    }
    function observePillLabelForMobile() {
        const lbl = document.getElementById('adiPillLabel');
        if (!lbl || !window.MutationObserver) return;
        syncMobilePillLabel();
        new MutationObserver(function () {
            if (!isMobileVp() || islandState.mode !== 'idle') return;
            const cur = (lbl.textContent || '').trim();
            if (!MOBILE_PILL_PHRASES.includes(cur)) {
                _mobIdx = (_mobIdx + 1) % MOBILE_PILL_PHRASES.length;
                lbl.textContent = MOBILE_PILL_PHRASES[_mobIdx];
            }
        }).observe(lbl, { childList: true, characterData: true, subtree: true });
    }

    /* ── 4) Sync Merged Desktop Header Model Badge ── */
    function syncMergedHeaderBadge() {
        const src = document.getElementById('aiWsModelPill');
        const dst = document.getElementById('ghAiModelPill');
        if (src && dst && dst.textContent !== src.textContent) dst.textContent = src.textContent;
    }
    function bindMergedHeaderSync() {
        const src = document.getElementById('aiWsModelPill');
        syncMergedHeaderBadge();
        if (src && window.MutationObserver) {
            new MutationObserver(syncMergedHeaderBadge).observe(src, { childList: true, characterData: true, subtree: true });
        }
        const origSync = window.syncAllAiUi;
        if (typeof origSync === 'function' && !origSync.__aiUiWrapped) {
            const wrapped = function () {
                const res = origSync.apply(this, arguments);
                syncMergedHeaderBadge();
                return res;
            };
            wrapped.__aiUiWrapped = true;
            window.syncAllAiUi = wrapped;
        }
    }

    /* ── 5) History Buttons & Unified Spring Hooks (Desktop + Mobile) ── */
    function setHistoryBtnsActive(on) {
        ['aiDockedHistoryBtn', 'ghAiHistoryBtn'].forEach(function (id) {
            const btn = document.getElementById(id);
            if (btn) {
                btn.classList.toggle('active', !!on);
                btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            }
        });
    }

    function bindSpringHooks() {
        const els = getEls();
        if (!els.island) return;
        const idle = getIdleDims();
        applyShellInline(els.island, idle.w, idle.h, idle.r, 1, 1);
        if (els.viewAnswer) els.viewAnswer.style.width = getAnswerWidth() + 'px';

        if (els.input) {
            els.input.addEventListener('input', function () {
                const has = !!(els.input.value.trim()) || (typeof currentFile !== 'undefined' && !!currentFile);
                if (els.morphBtn) {
                    els.morphBtn.classList.toggle('has-text', has);
                    els.morphBtn.classList.toggle('visible', has);
                }
            });
        }

        /* Magnetic hover on desktop idle state */
        els.island.addEventListener('mouseenter', function () {
            if (!isMobileVp() && islandState.mode === 'idle') {
                springs.sx.setTarget(1.028);
                springs.sy.setTarget(1.028);
                startPhysicsLoop();
            }
        });
        els.island.addEventListener('mouseleave', function () {
            if (!isMobileVp() && islandState.mode === 'idle') {
                springs.sx.setTarget(1);
                springs.sy.setTarget(1);
                startPhysicsLoop();
            }
        });

        /* Smooth open AND close animation for #adiPlusTray:
           keep .adi-tray-open (overflow: visible) for 360ms after .open is removed so closing isn't clipped! */
        if (els.plusWrap && window.MutationObserver) {
            new MutationObserver(function () {
                const open = els.plusWrap.classList.contains('open');
                if (open && islandState.mode === 'input') {
                    if (islandState.trayCloseTimer) { clearTimeout(islandState.trayCloseTimer); islandState.trayCloseTimer = null; }
                    els.island.classList.add('adi-tray-open');
                } else {
                    if (islandState.trayCloseTimer) clearTimeout(islandState.trayCloseTimer);
                    islandState.trayCloseTimer = setTimeout(function () {
                        islandState.trayCloseTimer = null;
                        if (!els.plusWrap.classList.contains('open')) {
                            els.island.classList.remove('adi-tray-open');
                        }
                    }, 360);
                }
            }).observe(els.plusWrap, { attributes: true, attributeFilter: ['class'] });
        }

        /* Close input on outside click / tap */
        document.addEventListener('mousedown', function (e) {
            if (islandState.mode === 'input' && !els.island.contains(e.target)) {
                transitionToIdle();
            }
        });
        document.addEventListener('touchstart', function (e) {
            if (isMobileVp() && islandState.mode === 'input' && !els.island.contains(e.target)) {
                if (!e.target.closest || !e.target.closest('.nav-btn-chat')) {
                    transitionToIdle();
                }
            }
        }, { passive: true });

        /* Responsive resize sync */
        window.addEventListener('resize', function () {
            if (islandState.mode === 'idle') {
                const d = getIdleDims();
                animateShellTo(d.w, d.h, d.r, SPRING_PRESETS.jellyCollapse);
            } else if (islandState.mode === 'input') {
                const d = getInputDims();
                animateShellTo(d.w, d.h, d.r, SPRING_PRESETS.inputMorph);
            } else if (islandState.mode === 'thinking') {
                const d = getThinkingDims();
                animateShellTo(d.w, d.h, d.r, SPRING_PRESETS.jellyCollapse);
            } else if (islandState.mode === 'streaming' || islandState.mode === 'answer') {
                const tw = getAnswerWidth();
                if (els.viewAnswer) els.viewAnswer.style.width = tw + 'px';
                springs.w.setTarget(tw);
                syncAnswerHeight(false);
                startPhysicsLoop();
            }
            applyMobileHeaderPush(springs.w.value);
        });

        /* Wrap handleDynamicIslandClick */
        window.handleDynamicIslandClick = function (ev) {
            if (ev) ev.stopPropagation();
            if (islandState.mode === 'idle') transitionToInput();
            else if (islandState.mode === 'notif') transitionToIdle();
        };

        /* Wrap collapseDynamicIsland */
        window.collapseDynamicIsland = function () {
            if (islandState.mode === 'input') transitionToIdle();
        };

        /* Wrap sendFromDynamicIsland to capture query text for preview */
        const origSend = window.sendFromDynamicIsland;
        if (typeof origSend === 'function' && !origSend.__springWrapped) {
            const wrappedSend = function () {
                const inp = document.getElementById('aiIslandInput');
                islandState.currentQuery = inp ? inp.value.trim() : '';
                return origSend.apply(this, arguments);
            };
            wrappedSend.__springWrapped = true;
            window.sendFromDynamicIsland = wrappedSend;
        }

        /* Wrap adiShowAnswer (both desktop AND mobile!) */
        const origShow = window.adiShowAnswer;
        window.adiShowAnswer = function () {
            const res = origShow ? origShow.apply(this, arguments) : undefined;
            transitionToThinking();
            if (typeof ADI !== 'undefined') {
                clearInterval(ADI.__springPoll);
                ADI.__springPoll = setInterval(function () {
                    if (islandState.mode !== 'thinking' && islandState.mode !== 'streaming') {
                        clearInterval(ADI.__springPoll);
                        return;
                    }
                    const box = document.getElementById('box');
                    const bots = box ? box.querySelectorAll('.msg-wrap.bot') : [];
                    const last = bots.length ? bots[bots.length - 1] : null;
                    if (!last || last === ADI.prevBot) return;
                    const isThinking = last.classList.contains('siraj-thinking-wrap') || !!last.querySelector('.siraj-thinking-msg');
                    if (isThinking) return;
                    const msg = last.querySelector('.msg');
                    if (!msg) return;
                    const streamSpan = msg.querySelector('.stream-text');
                    const txt = (streamSpan ? streamSpan.textContent : msg.textContent) || '';
                    if (txt.trim().length > 0 || !chatInFlight) {
                        islandState.pendingText = txt;
                        if (islandState.mode === 'thinking') {
                            transitionToStreaming();
                        } else if (!islandState.streamDelayTimer) {
                            renderStreamWords(txt, !!ADI.done || !chatInFlight);
                            if (ADI.done || !chatInFlight) {
                                setIslandState('answer');
                                clearInterval(ADI.__springPoll);
                            }
                        }
                    }
                }, 60);
            }
            return res;
        };

        /* Wrap adiPromoteToAnswerCard */
        const origPromote = window.adiPromoteToAnswerCard;
        window.adiPromoteToAnswerCard = function () {
            const res = origPromote ? origPromote.apply(this, arguments) : undefined;
            transitionToStreaming();
            return res;
        };

        /* Wrap adiCloseAnswer */
        window.adiCloseAnswer = function (ev) {
            if (ev) ev.stopPropagation();
            if (typeof ADI !== 'undefined') clearInterval(ADI.__springPoll);
            if (typeof chatInFlight !== 'undefined' && chatInFlight && typeof activeChatId !== 'undefined' && activeChatId && pendingRequests && pendingRequests[activeChatId]) {
                try { pendingRequests[activeChatId].abort(); } catch (_) {}
                delete pendingRequests[activeChatId];
                chatInFlight = false;
                if (typeof isStreaming !== 'undefined') isStreaming = false;
                if (typeof setSirajAiBusy === 'function') setSirajAiBusy(false);
                if (typeof stopThinkingStageCycler === 'function') stopThinkingStageCycler();
                if (typeof setSendButton === 'function') setSendButton();
                const t = document.getElementById('typing-indicator');
                if (t) t.remove();
            }
            if (typeof adiResetAnswer === 'function') adiResetAnswer();
            transitionToIdle();
        };

        /* Exact reverse-jelly handoff to right panel (desktop) or Grok half-sheet (mobile) */
        window.adiDockAnswer = function (ev) {
            if (ev) ev.stopPropagation();
            if (typeof ADI !== 'undefined') clearInterval(ADI.__springPoll);
            transitionToIdle(true);
            setTimeout(function () {
                if (typeof window.setAiStage === 'function') window.setAiStage('docked');
            }, 80);
        };

        window.openAiDockedFromIsland = function (ev) {
            if (ev) ev.stopPropagation();
            window.adiDockAnswer(ev);
        };

        window.handleAdiAnswerCardClick = function (ev) {
            if (ev) ev.stopPropagation();
            if (islandState.mode === 'thinking') return;
            window.adiDockAnswer(ev);
        };

        /* Wrap adiSyncMorphBtn so .visible mirrors .has-text for smart-send-btn */
        const origSyncMorph = window.adiSyncMorphBtn;
        window.adiSyncMorphBtn = function () {
            const res = origSyncMorph ? origSyncMorph.apply(this, arguments) : undefined;
            const btn = document.getElementById('adiMorphBtn');
            const inp = document.getElementById('aiIslandInput');
            if (btn) {
                const has = !!(inp && inp.value.trim()) || (typeof currentFile !== 'undefined' && !!currentFile);
                btn.classList.toggle('visible', has);
            }
            return res;
        };

        window.toggleAiFullscreen = function () {
            if (typeof window.getAiStage !== 'function' || typeof window.setAiStage !== 'function') return;
            const prev = window.getAiStage();
            const next = prev === 'fullscreen' ? 'docked' : 'fullscreen';
            if (!isMobileVp() && (prev === 'docked' || prev === 'fullscreen')) {
                const fromR = prev === 'fullscreen' ? getFsWsRect() : getDockedWsRect();
                const toR = next === 'fullscreen' ? getFsWsRect() : getDockedWsRect();
                window.setAiStage(next);
                const ws = document.getElementById('aiWorkspace');
                if (ws) ws.classList.remove('ai-fs-minimal-in', 'ai-dock-minimal-in');
                animateWsRectTo(fromR, toR, next === 'fullscreen' ? SPRING_PRESETS.fsExpand : SPRING_PRESETS.fsCollapse);
                return;
            }
            window.setAiStage(next);
        };

        window.toggleAiDockedHistory = function (ev) {
            if (ev) ev.stopPropagation();
            const ws = document.getElementById('aiWorkspace');
            const sb = document.getElementById('aiFsSidebar');
            if (!ws) return;
            const stage = typeof window.getAiStage === 'function' ? window.getAiStage() : 'island';
            let willOpen = false;
            if (stage === 'fullscreen' && isMobileVp() && sb) {
                willOpen = !sb.classList.contains('mobile-open');
                sb.classList.toggle('mobile-open', willOpen);
            } else {
                willOpen = !ws.classList.contains('history-open');
                ws.classList.toggle('history-open', willOpen);
            }
            setHistoryBtnsActive(willOpen);
            if (willOpen && typeof renderHistory === 'function') renderHistory();
            syncHistoryGuard();
        };

        window.closeAiDockedHistory = function () {
            const ws = document.getElementById('aiWorkspace');
            const sb = document.getElementById('aiFsSidebar');
            if (ws) ws.classList.remove('history-open');
            if (sb) sb.classList.remove('mobile-open');
            setHistoryBtnsActive(false);
        };
    }

    /* ── 6) Mobile Touch + Pointer Drag for Grok Sheet ── */
    function bindRobustMobileDrag() {
        const ws = document.getElementById('aiWorkspace');
        const handle = document.getElementById('aiMobileDragHandle');
        const header = document.getElementById('aiWsHeader');
        if (!ws || (!handle && !header) || ws.dataset.aiDragV2) return;
        ws.dataset.aiDragV2 = '1';
        let dragging = false, isTouchMode = false, activePointerId = null, startY = 0, startT = 0, startStage = 'docked', startRect = null, lastDy = 0, rafPending = false;
        function clearStyles() { ws.classList.remove('ai-dragging'); ws.style.removeProperty('transform'); ws.style.removeProperty('opacity'); }
        function applyFrame() {
            rafPending = false;
            if (!dragging || !startRect) return;
            const dy = lastDy;
            if (startStage === 'docked') {
                const ty = dy < 0 ? Math.round(dy * 0.55) : Math.round(dy);
                ws.style.setProperty('transform', 'translate3d(0, ' + ty + 'px, 0)', 'important');
                if (dy > 0) ws.style.setProperty('opacity', String(Math.max(0.45, 1 - dy / 300).toFixed(2)), 'important');
                else ws.style.removeProperty('opacity');
            } else if (startStage === 'fullscreen' && dy > 0) {
                ws.style.setProperty('transform', 'translate3d(0, ' + Math.round(dy * 0.65) + 'px, 0)', 'important');
            }
        }
        function beginDrag(clientY, target) {
            if (!isMobileVp()) return false;
            const st = typeof window.getAiStage === 'function' ? window.getAiStage() : 'island';
            if (st === 'island' || (target && target.closest('button, a, input, textarea, select'))) return false;
            dragging = true; startY = clientY; startT = Date.now(); startStage = st; startRect = ws.getBoundingClientRect(); lastDy = 0; ws.classList.add('ai-dragging'); return true;
        }
        function moveDrag(clientY) { if (!dragging) return; lastDy = clientY - startY; if (!rafPending) { rafPending = true; requestAnimationFrame(applyFrame); } }
        function finishDrag() {
            if (!dragging) return;
            const dy = lastDy, dt = Math.max(1, Date.now() - startT), vel = dy / dt, st = startStage;
            dragging = false; isTouchMode = false; activePointerId = null; startRect = null; clearStyles();
            if (typeof window.setAiStage !== 'function') return;
            if (st === 'docked') { if (dy < -28 || (dy < -12 && vel < -0.22)) window.setAiStage('fullscreen'); else if (dy > 68 || (dy > 28 && vel > 0.32)) window.setAiStage('island'); }
            else if (st === 'fullscreen' && (dy > 56 || (dy > 24 && vel > 0.25))) window.setAiStage('docked');
        }
        [handle, header].forEach(function (el) {
            if (!el) return;
            el.addEventListener('touchstart', function (e) { if (e.touches && e.touches.length && beginDrag(e.touches[0].clientY, e.target)) isTouchMode = true; }, { passive: true });
            el.addEventListener('touchmove', function (e) { if (dragging && isTouchMode && e.touches && e.touches.length) { e.preventDefault(); moveDrag(e.touches[0].clientY); } }, { passive: false });
            el.addEventListener('touchend', function () { if (isTouchMode) finishDrag(); }, { passive: true });
            el.addEventListener('touchcancel', function () { if (isTouchMode) finishDrag(); }, { passive: true });
            el.addEventListener('pointerdown', function (e) { if (isTouchMode || e.pointerType === 'touch' || (e.button !== undefined && e.button !== 0)) return; if (beginDrag(e.clientY, e.target)) { activePointerId = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (_) {} } });
            el.addEventListener('pointermove', function (e) { if (!isTouchMode && dragging && e.pointerId === activePointerId) moveDrag(e.clientY); });
            el.addEventListener('pointerup', function (e) { if (!isTouchMode && dragging && e.pointerId === activePointerId) finishDrag(); });
            el.addEventListener('pointercancel', function (e) { if (!isTouchMode && dragging && e.pointerId === activePointerId) finishDrag(); });
        });
    }

    /* ── 7) Hold "نما" Reliable Soft-Keyboard Focus ── */
    function bindMobileHoldFocus() {
        function ensureFocus() {
            if (!isMobileVp()) return;
            const input = document.getElementById('aiIslandInput');
            if (islandState.mode === 'input' && input) {
                try { input.focus({ preventScroll: true }); } catch (_) { try { input.focus(); } catch (_) {} }
            }
        }
        document.addEventListener('touchend', function (e) { if (e.target && e.target.closest && e.target.closest('.nav-btn-chat')) ensureFocus(); }, true);
        document.addEventListener('pointerup', function (e) { if (e.target && e.target.closest && e.target.closest('.nav-btn-chat')) ensureFocus(); }, true);
    }

    /* ── 8) Mobile Back Button Guard ── */
    let _backDepth = 0;
    function hasOpenOverlay() {
        const st = typeof window.getAiStage === 'function' ? window.getAiStage() : 'island';
        if (st !== 'island') return true;
        if (islandState.mode === 'input' || islandState.mode === 'thinking' || islandState.mode === 'streaming' || islandState.mode === 'answer') return true;
        const sm = document.getElementById('settingsModal');
        if (sm && sm.classList.contains('open')) return true;
        const np = document.getElementById('notifPanel');
        if (np && np.classList.contains('open')) return true;
        const pm = document.getElementById('profileMenuPanel');
        if (pm && pm.classList.contains('open')) return true;
        return false;
    }
    function syncHistoryGuard() {
        if (!window.history || typeof window.history.pushState !== 'function') return;
        if (hasOpenOverlay() && _backDepth === 0) {
            try { window.history.pushState({ sirajGuard: 1 }, ''); _backDepth = 1; } catch (_) {}
        }
    }
    function closeTopmostOverlayOnBack() {
        const ws = document.getElementById('aiWorkspace');
        const sb = document.getElementById('aiFsSidebar');
        const st = typeof window.getAiStage === 'function' ? window.getAiStage() : 'island';
        if ((ws && ws.classList.contains('history-open')) || (sb && sb.classList.contains('mobile-open'))) { if (typeof window.closeAiDockedHistory === 'function') window.closeAiDockedHistory(); syncHistoryGuard(); return true; }
        if (st === 'fullscreen') { window.setAiStage('docked'); syncHistoryGuard(); return true; }
        if (st === 'docked') { window.setAiStage('island'); return true; }
        if (islandState.mode === 'thinking' || islandState.mode === 'streaming' || islandState.mode === 'answer') { window.adiCloseAnswer(); return true; }
        if (islandState.mode === 'input') { transitionToIdle(); return true; }
        if (islandState.mode === 'notif') { transitionToIdle(); return true; }
        const sm = document.getElementById('settingsModal');
        if (sm && sm.classList.contains('open') && typeof window.closeSettings === 'function') { window.closeSettings(); return true; }
        const np = document.getElementById('notifPanel');
        if (np && np.classList.contains('open')) { np.classList.remove('open'); return true; }
        const pm = document.getElementById('profileMenuPanel');
        if (pm && pm.classList.contains('open') && typeof window.closeProfileMenu === 'function') { window.closeProfileMenu(); return true; }
        return false;
    }
    function bindBackButtonGuard() {
        window.addEventListener('popstate', function () { _backDepth = 0; if (closeTopmostOverlayOnBack() && hasOpenOverlay()) syncHistoryGuard(); });
        if (window.MutationObserver) {
            const mo = new MutationObserver(syncHistoryGuard);
            ['appContainer', 'aiDynamicIsland', 'settingsModal', 'notifPanel'].forEach(function (id) {
                const el = document.getElementById(id);
                if (el) mo.observe(el, { attributes: true, attributeFilter: ['data-ai-stage', 'class'] });
            });
        }
        document.addEventListener('click', function () { setTimeout(syncHistoryGuard, 60); }, { passive: true });
    }

    function init() {
        bindSpringHooks();
        bindMergedHeaderSync();
        observePillLabelForMobile();
        bindRobustMobileDrag();
        bindMobileHoldFocus();
        bindBackButtonGuard();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

/* ── 9) Persistent Notebooks (دفترچه‌ها), Vocabulary Vault (گنجینه واژگان) & Collapsible Rail ── */
(function () {
    'use strict';
    const NB_KEY = 'siraj_notebooks_v1';
    const VAULT_KEY = 'siraj_vocab_vault_v1';

    const DEFAULT_NOTEBOOKS = [
        { id: 'all', name: 'همه گفتگوها', system: true },
        { id: 'nb-poetry', name: 'متون و اشعار', system: true },
        { id: 'nb-talk', name: 'باشگاه مکالمه', system: true },
        { id: 'nb-grammar', name: 'قواعد و صرف‌ونحو', system: true },
        { id: 'nb-zharfa', name: 'جزوه‌های ژرفا', system: true }
    ];

    const DEFAULT_GEMS = [
        { id: 'g-1', term: 'العَزائِمُ', note: 'همت‌های بزرگ' },
        { id: 'g-2', term: 'شلونَك اليَوم؟', note: 'امروز چطوری؟' },
        { id: 'g-3', term: 'باب إفعال', note: 'متعدی‌ساز فعل لازم' }
    ];

    window.__sirajActiveNb = 'all';

    function esc(s) {
        return String(s || '').replace(/[&<>"']/g, function (c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
        });
    }

    function loadNotebooks() {
        try {
            const raw = JSON.parse(localStorage.getItem(NB_KEY) || 'null');
            if (Array.isArray(raw) && raw.length) return raw;
        } catch (_) {}
        return DEFAULT_NOTEBOOKS.slice();
    }
    function saveNotebooks(list) {
        try { localStorage.setItem(NB_KEY, JSON.stringify(list)); } catch (_) {}
    }

    function loadGems() {
        try {
            const raw = JSON.parse(localStorage.getItem(VAULT_KEY) || 'null');
            if (Array.isArray(raw)) return raw;
        } catch (_) {}
        return DEFAULT_GEMS.slice();
    }
    function saveGems(list) {
        try { localStorage.setItem(VAULT_KEY, JSON.stringify(list)); } catch (_) {}
    }

    function getChatsList() {
        if (typeof loadHistory !== 'function') return [];
        const all = loadHistory() || {};
        return Object.values(all).filter(function (c) { return c && c.messages && c.messages.length > 0; });
    }

    window.sirajRenderNotebooks = function () {
        const listEl = document.getElementById('sirajNotebooksList');
        if (!listEl) return;
        const nbs = loadNotebooks();
        const chats = getChatsList();
        const activeId = window.__sirajActiveNb || 'all';
        listEl.innerHTML = nbs.map(function (nb) {
            const count = nb.id === 'all'
                ? chats.length
                : chats.filter(function (c) { return (c.notebookId || 'nb-general') === nb.id; }).length;
            const act = nb.id === activeId ? ' active' : '';
            const delBtn = nb.system
                ? ''
                : '<button type="button" class="siraj-nb-del" onclick="deleteSirajNotebook(\'' + esc(nb.id) + '\', event)" title="حذف دفترچه">×</button>';
            return (
                '<div role="button" tabindex="0" class="siraj-nb-row' + act + '" onclick="selectSirajNotebook(\'' + esc(nb.id) + '\')">' +
                    '<span class="siraj-nb-name">' + esc(nb.name) + '</span>' +
                    '<span class="siraj-nb-meta">' + delBtn + '<span>' + count + '</span></span>' +
                '</div>'
            );
        }).join('');
    };

    window.selectSirajNotebook = function (nbId) {
        window.__sirajActiveNb = nbId || 'all';
        window.sirajRenderNotebooks();
        if (typeof renderHistory === 'function') renderHistory();
    };

    window.toggleSirajNbForm = function (ev) {
        if (ev) ev.stopPropagation();
        const form = document.getElementById('sirajNewNbForm');
        const inp = document.getElementById('sirajNewNbInput');
        if (!form) return;
        const opening = !form.classList.contains('open');
        form.classList.toggle('open', opening);
        if (opening && inp) setTimeout(function () { inp.focus(); }, 40);
    };

    window.createSirajNotebook = function (ev) {
        if (ev) ev.preventDefault();
        const inp = document.getElementById('sirajNewNbInput');
        const form = document.getElementById('sirajNewNbForm');
        if (!inp) return;
        const name = inp.value.trim();
        if (!name) return;
        const nbs = loadNotebooks();
        const newNb = { id: 'nb-' + Date.now(), name: name, system: false };
        nbs.push(newNb);
        saveNotebooks(nbs);
        inp.value = '';
        if (form) form.classList.remove('open');
        window.__sirajActiveNb = newNb.id;
        window.sirajRenderNotebooks();
        if (typeof renderHistory === 'function') renderHistory();
        if (typeof window.showIslandNotif === 'function') {
            window.showIslandNotif('دفترچه «' + name + '» ساخته شد', 'success', 2800);
        }
    };

    window.deleteSirajNotebook = function (nbId, ev) {
        if (ev) ev.stopPropagation();
        const nbs = loadNotebooks().filter(function (n) { return n.id !== nbId || n.system; });
        saveNotebooks(nbs);
        if (window.__sirajActiveNb === nbId) window.__sirajActiveNb = 'all';
        window.sirajRenderNotebooks();
        if (typeof renderHistory === 'function') renderHistory();
    };

    window.toggleSirajRail = function () {
        const ws = document.getElementById('aiWorkspace');
        if (!ws) return;
        ws.classList.toggle('rail-collapsed');
    };

    window.sirajRenderVault = function () {
        const listEl = document.getElementById('sirajVaultList');
        const countEl = document.getElementById('sirajVaultCount');
        if (!listEl) return;
        const gems = loadGems();
        if (countEl) countEl.textContent = String(gems.length);
        if (!gems.length) {
            listEl.innerHTML = '<div class="siraj-gem-empty">هنوز نکته‌ای ذخیره نشده</div>';
            return;
        }
        listEl.innerHTML = gems.map(function (g) {
            return (
                '<div role="button" tabindex="0" class="siraj-gem-row" onclick="reviewSirajGem(\'' + esc(g.id) + '\')">' +
                    '<span class="siraj-gem-term">' + esc(g.term) + '</span>' +
                    '<button type="button" class="siraj-gem-del" onclick="deleteSirajGem(\'' + esc(g.id) + '\', event)" title="حذف">×</button>' +
                '</div>'
            );
        }).join('');
    };

    window.toggleSirajVault = function () {
        const panel = document.getElementById('sirajVaultPanel');
        if (panel) panel.classList.toggle('open');
    };

    window.reviewSirajGem = function (gemId) {
        const g = loadGems().find(function (x) { return x.id === gemId; });
        if (!g) return;
        const inp = document.getElementById('input');
        if (inp) {
            inp.value = 'نکته‌ی «' + g.term + '» رو با یه مثال تازه مرور کن';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.focus();
        }
    };

    window.deleteSirajGem = function (gemId, ev) {
        if (ev) ev.stopPropagation();
        saveGems(loadGems().filter(function (g) { return g.id !== gemId; }));
        window.sirajRenderVault();
    };

    window.saveSirajGemFromMsg = function (btn, rawText) {
        const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
        if (!clean) return;
        const term = clean.length > 36 ? clean.slice(0, 36) + '...' : clean;
        const gems = loadGems();
        gems.unshift({ id: 'g-' + Date.now(), term: term, note: 'ذخیره‌شده از چت' });
        saveGems(gems.slice(0, 40));
        window.sirajRenderVault();
        if (btn) {
            btn.classList.add('saved');
            btn.textContent = 'ذخیره شد ★';
        }
        if (typeof window.showIslandNotif === 'function') {
            window.showIslandNotif('در گنجینه واژگان ذخیره شد', 'success', 2800);
        }
    };

    /* Inject quiet "ذخیره در گنجینه" micro-button beneath every real bot message in #box */
    function decorateBotMessages() {
        const box = document.getElementById('box');
        if (!box) return;
        box.querySelectorAll('.msg-wrap.bot:not(.siraj-thinking-wrap)').forEach(function (wrap) {
            if (wrap.querySelector('.siraj-save-gem-btn')) return;
            const msg = wrap.querySelector('.msg');
            if (!msg) return;
            const txt = (msg.textContent || '').trim();
            if (txt.length < 8) return;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'siraj-save-gem-btn';
            btn.textContent = '✦ ذخیره در گنجینه';
            btn.onclick = function (e) {
                e.stopPropagation();
                window.saveSirajGemFromMsg(btn, (msg.textContent || '').trim());
            };
            wrap.appendChild(btn);
        });
    }

    function bootFeatures() {
        window.sirajRenderNotebooks();
        window.sirajRenderVault();
        decorateBotMessages();
        const box = document.getElementById('box');
        if (box && window.MutationObserver) {
            new MutationObserver(decorateBotMessages).observe(box, { childList: true });
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootFeatures);
    else bootFeatures();
})();
