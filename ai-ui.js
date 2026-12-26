/* ==========================================================================
   AI-UI.JS — Studio Dahpat 60fps SpringValue Dynamic Island Engine
   Exact damped-harmonic-oscillator physics & 4-state single-shell morphing
   ported from the user's reference prototype for desktop (>=761px),
   connected directly to Siraj's real backend streaming & right-side AI slot.
   Mobile (<=760px) preserves the Grok half-sheet drag & back-button UX.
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
        lineStretch:   { stiffness: 165, damping: 14.8, mass: 1.04 },
        squash:        { stiffness: 295, damping: 15,   mass: 0.9 }
    };

    const islandState = {
        mode: 'idle',
        currentQuery: '',
        lastAnswerHeight: 0,
        streamWordCount: 0,
        streamDelayTimer: null,
        rafId: null,
        lastTime: 0,
        pendingText: ''
    };

    const IDLE_W = 236;
    const IDLE_H = 52;
    const IDLE_R = 26;

    const springs = {
        w: new SpringValue(IDLE_W, SPRING_PRESETS.jellyCollapse),
        h: new SpringValue(IDLE_H, SPRING_PRESETS.jellyCollapse),
        r: new SpringValue(IDLE_R, SPRING_PRESETS.jellyCollapse),
        sx: new SpringValue(1, SPRING_PRESETS.squash),
        sy: new SpringValue(1, SPRING_PRESETS.squash)
    };

    function getEls() {
        return {
            island: document.getElementById('aiDynamicIsland'),
            glow: document.getElementById('island-ambient-glow'),
            viewIdle: document.getElementById('adiPillView'),
            viewInput: document.getElementById('adiExpandedView'),
            viewThinking: document.getElementById('adiThinkingView'),
            viewAnswer: document.getElementById('adiAnswerView'),
            input: document.getElementById('aiIslandInput'),
            queryPreview: document.getElementById('answerQueryPreview'),
            streamBody: document.getElementById('adiAnswerBody'),
            plusWrap: document.getElementById('adiPlusWrap'),
            morphBtn: document.getElementById('adiMorphBtn')
        };
    }

    function applyShellInline(island, w, h, r, sx, sy) {
        if (!island) return;
        island.style.setProperty('width', Math.max(120, w).toFixed(2) + 'px', 'important');
        island.style.setProperty('height', Math.max(38, h).toFixed(2) + 'px', 'important');
        island.style.setProperty('border-radius', Math.max(14, r).toFixed(2) + 'px', 'important');
        island.style.setProperty('transform', 'scale(' + sx.toFixed(4) + ', ' + sy.toFixed(4) + ')', 'important');
    }

    function startPhysicsLoop() {
        if (isMobileVp() || islandState.rafId) return;
        const els = getEls();
        if (!els.island) return;
        islandState.lastTime = performance.now();

        const tick = function (now) {
            if (isMobileVp()) {
                islandState.rafId = null;
                return;
            }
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
            } else {
                islandState.rafId = requestAnimationFrame(tick);
            }
        };

        islandState.rafId = requestAnimationFrame(tick);
    }

    function animateShellTo(widthPx, heightPx, radiusPx, preset, jellyKick) {
        if (isMobileVp()) return;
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
            answer: els.viewAnswer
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

    function syncAnswerHeight(isInitialOpen) {
        if (isMobileVp()) return;
        if (islandState.mode !== 'streaming' && islandState.mode !== 'answer') return;
        const els = getEls();
        if (!els.viewAnswer) return;
        const targetWidth = Math.min(440, window.innerWidth - 28);
        els.viewAnswer.style.width = targetWidth + 'px';
        const maxH = Math.max(220, window.innerHeight - 130);
        const measuredH = Math.min(els.viewAnswer.offsetHeight + 4, maxH);

        if (isInitialOpen) {
            const initialH = Math.max(176, measuredH);
            islandState.lastAnswerHeight = initialH;
            animateShellTo(targetWidth, initialH, 36, SPRING_PRESETS.jellyExpand, { x: 0.42, y: 0.56 });
            return;
        }

        const desiredH = Math.max(176, measuredH);
        if (Math.abs(desiredH - islandState.lastAnswerHeight) >= 4) {
            const isGrowing = desiredH > islandState.lastAnswerHeight;
            islandState.lastAnswerHeight = desiredH;
            springs.h.setConfig(SPRING_PRESETS.lineStretch);
            springs.h.setTarget(desiredH);
            if (isGrowing) springs.sy.impulse(0.16);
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

    function transitionToIdle() {
        clearStreamTimer();
        const els = getEls();
        const wasExpanded = islandState.mode === 'streaming' || islandState.mode === 'answer';
        setIslandState('idle');
        if (els.glow) els.glow.classList.remove('is-breathing');
        if (els.island) {
            els.island.classList.remove('expanded', 'adi-closing', 'adi-answering', 'adi-prominent', 'adi-done', 'ai-busy', 'adi-tray-open', 'adi-answer-out');
        }
        if (els.plusWrap) els.plusWrap.classList.remove('open');
        if (els.input) { els.input.blur(); els.input.value = ''; }
        if (els.morphBtn) els.morphBtn.classList.remove('has-text', 'visible');
        springs.sx.setTarget(1);
        springs.sy.setTarget(1);
        showView('idle');
        animateShellTo(
            IDLE_W,
            IDLE_H,
            IDLE_R,
            SPRING_PRESETS.jellyCollapse,
            wasExpanded ? { x: -0.36, y: -0.42 } : { x: -0.16, y: -0.14 }
        );
    }

    function transitionToInput() {
        if (isMobileVp()) return;
        const els = getEls();
        if (!els.island) return;
        clearStreamTimer();
        setIslandState('input');
        els.island.classList.remove('adi-closing', 'adi-just-closed', 'adi-answering', 'adi-prominent', 'adi-tray-open');
        els.island.classList.add('expanded');
        if (els.glow) els.glow.classList.remove('is-breathing');
        springs.sx.setTarget(1);
        springs.sy.setTarget(1);
        const targetW = Math.min(375, window.innerWidth - 28);
        showView('input');
        animateShellTo(targetW, 54, 27, SPRING_PRESETS.inputMorph, { x: 0.28, y: 0.16 });
        if (typeof syncAllAiUi === 'function') syncAllAiUi();
        if (typeof window.adiRenderFileChip === 'function') window.adiRenderFileChip();
        if (typeof window.adiSyncMorphBtn === 'function') window.adiSyncMorphBtn();
        setTimeout(function () {
            if (islandState.mode === 'input' && els.input) {
                try { els.input.focus(); } catch (_) {}
            }
        }, 170);
    }

    function transitionToThinking() {
        if (isMobileVp()) return;
        const els = getEls();
        if (!els.island) return;
        clearStreamTimer();
        setIslandState('thinking');
        islandState.streamWordCount = 0;
        islandState.pendingText = '';
        els.island.classList.remove('expanded', 'adi-closing', 'adi-prominent', 'adi-done', 'adi-tray-open', 'adi-answer-out');
        els.island.classList.add('adi-answering', 'ai-busy');
        if (els.plusWrap) els.plusWrap.classList.remove('open');
        if (els.input) els.input.blur();
        if (els.glow) els.glow.classList.add('is-breathing');
        showView('thinking');
        animateShellTo(210, 44, 22, SPRING_PRESETS.jellyCollapse, { x: -0.26, y: 0.14 });
    }

    function transitionToStreaming() {
        if (isMobileVp()) return;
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

    /* ── 2) Mobile Short Phrases ── */
    const MOBILE_PILL_PHRASES = ['از سراج بپرس', 'معنی واژه؟', 'برنامه‌ریزی؟'];
    let _mobIdx = 0;
    function syncMobilePillLabel() {
        if (!isMobileVp()) return;
        const lbl = document.getElementById('adiPillLabel');
        const di = document.getElementById('aiDynamicIsland');
        if (!lbl || !di || di.classList.contains('expanded') || di.classList.contains('adi-answering')) return;
        const txt = (lbl.textContent || '').trim();
        if (!MOBILE_PILL_PHRASES.includes(txt)) lbl.textContent = MOBILE_PILL_PHRASES[0];
    }
    function observePillLabelForMobile() {
        const lbl = document.getElementById('adiPillLabel');
        if (!lbl || !window.MutationObserver) return;
        syncMobilePillLabel();
        new MutationObserver(function () {
            if (!isMobileVp()) return;
            const cur = (lbl.textContent || '').trim();
            if (!MOBILE_PILL_PHRASES.includes(cur)) {
                _mobIdx = (_mobIdx + 1) % MOBILE_PILL_PHRASES.length;
                lbl.textContent = MOBILE_PILL_PHRASES[_mobIdx];
            }
        }).observe(lbl, { childList: true, characterData: true, subtree: true });
    }

    /* ── 3) Sync Merged Desktop Header Model Badge ── */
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

    /* ── 4) History Buttons & Stage Handlers ── */
    function setHistoryBtnsActive(on) {
        ['aiDockedHistoryBtn', 'ghAiHistoryBtn'].forEach(function (id) {
            const btn = document.getElementById(id);
            if (btn) {
                btn.classList.toggle('active', !!on);
                btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            }
        });
    }

    function bindDesktopSpringHooks() {
        const els = getEls();
        if (!els.island) return;
        if (!isMobileVp()) {
            applyShellInline(els.island, IDLE_W, IDLE_H, IDLE_R, 1, 1);
            if (els.viewAnswer) els.viewAnswer.style.width = Math.min(440, window.innerWidth - 28) + 'px';
        }
        if (els.input) {
            els.input.addEventListener('input', function () {
                const has = !!(els.input.value.trim()) || (typeof currentFile !== 'undefined' && !!currentFile);
                if (els.morphBtn) {
                    els.morphBtn.classList.toggle('has-text', has);
                    els.morphBtn.classList.toggle('visible', has);
                }
            });
        }

        /* Magnetic hover on idle state (exact prototype feel) */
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

        /* Toggle overflow:visible while #adiPlusTray is open */
        if (els.plusWrap && window.MutationObserver) {
            new MutationObserver(function () {
                const open = els.plusWrap.classList.contains('open');
                els.island.classList.toggle('adi-tray-open', open && islandState.mode === 'input');
            }).observe(els.plusWrap, { attributes: true, attributeFilter: ['class'] });
        }

        /* Close input on outside click */
        document.addEventListener('mousedown', function (e) {
            if (!isMobileVp() && islandState.mode === 'input') {
                if (!els.island.contains(e.target)) transitionToIdle();
            }
        });

        /* Responsive resize sync */
        window.addEventListener('resize', function () {
            if (isMobileVp()) return;
            if (islandState.mode === 'input') {
                animateShellTo(Math.min(375, window.innerWidth - 28), 54, 27, SPRING_PRESETS.inputMorph);
            } else if (islandState.mode === 'streaming' || islandState.mode === 'answer') {
                const tw = Math.min(440, window.innerWidth - 28);
                if (els.viewAnswer) els.viewAnswer.style.width = tw + 'px';
                springs.w.setTarget(tw);
                syncAnswerHeight(false);
                startPhysicsLoop();
            }
        });

        /* Wrap handleDynamicIslandClick */
        const origClick = window.handleDynamicIslandClick;
        window.handleDynamicIslandClick = function (ev) {
            if (ev) ev.stopPropagation();
            if (isMobileVp()) return origClick ? origClick.apply(this, arguments) : undefined;
            if (islandState.mode === 'idle') transitionToInput();
        };

        /* Wrap collapseDynamicIsland */
        const origCollapse = window.collapseDynamicIsland;
        window.collapseDynamicIsland = function (skipPillStart) {
            if (isMobileVp()) return origCollapse ? origCollapse.apply(this, arguments) : undefined;
            if (islandState.mode === 'input') transitionToIdle();
        };

        /* Wrap sendFromDynamicIsland to capture query text for preview */
        const origSend = window.sendFromDynamicIsland;
        if (typeof origSend === 'function' && !origSend.__springWrapped) {
            const wrappedSend = function (ev) {
                const inp = document.getElementById('aiIslandInput');
                islandState.currentQuery = inp ? inp.value.trim() : '';
                return origSend.apply(this, arguments);
            };
            wrappedSend.__springWrapped = true;
            window.sendFromDynamicIsland = wrappedSend;
        }

        /* Wrap adiShowAnswer */
        const origShow = window.adiShowAnswer;
        window.adiShowAnswer = function () {
            const res = origShow ? origShow.apply(this, arguments) : undefined;
            if (!isMobileVp()) {
                transitionToThinking();
                /* Watch #box for streamed updates and mirror into word-by-word spring view */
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
            }
            return res;
        };

        /* Wrap adiPromoteToAnswerCard */
        const origPromote = window.adiPromoteToAnswerCard;
        window.adiPromoteToAnswerCard = function () {
            const res = origPromote ? origPromote.apply(this, arguments) : undefined;
            if (!isMobileVp()) transitionToStreaming();
            return res;
        };

        /* Wrap adiCloseAnswer */
        const origCloseAns = window.adiCloseAnswer;
        window.adiCloseAnswer = function (ev) {
            if (ev) ev.stopPropagation();
            if (isMobileVp()) return origCloseAns ? origCloseAns.apply(this, arguments) : undefined;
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

        /* Exact reverse-jelly handoff to non-overlapping Right Panel */
        window.adiDockAnswer = function (ev) {
            if (ev) ev.stopPropagation();
            if (isMobileVp()) {
                const di = document.getElementById('aiDynamicIsland');
                if (di && di.classList.contains('adi-answering')) {
                    di.classList.remove('adi-answering', 'adi-done', 'adi-prominent', 'ai-busy', 'adi-answer-out', 'adi-closing');
                    if (typeof adiResetAnswer === 'function') adiResetAnswer();
                }
                if (typeof window.setAiStage === 'function') window.setAiStage('docked');
                return;
            }
            if (typeof ADI !== 'undefined') clearInterval(ADI.__springPoll);
            transitionToIdle();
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
            window.setAiStage(window.getAiStage() === 'fullscreen' ? 'docked' : 'fullscreen');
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

    /* ── 5) Mobile Touch + Pointer Drag for Grok Sheet ── */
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

    /* ── 6) Hold "نما" Reliable Soft-Keyboard Focus ── */
    function bindMobileHoldFocus() {
        function ensureFocus() {
            if (!isMobileVp()) return;
            const island = document.getElementById('aiDynamicIsland');
            const input = document.getElementById('aiIslandInput');
            if (island && island.classList.contains('expanded') && input) {
                try { input.focus({ preventScroll: true }); } catch (_) { try { input.focus(); } catch (_) {} }
            }
        }
        document.addEventListener('touchend', function (e) { if (e.target && e.target.closest && e.target.closest('.nav-btn-chat')) ensureFocus(); }, true);
        document.addEventListener('pointerup', function (e) { if (e.target && e.target.closest && e.target.closest('.nav-btn-chat')) ensureFocus(); }, true);
    }

    /* ── 7) Mobile Back Button Guard ── */
    let _backDepth = 0;
    function hasOpenOverlay() {
        const st = typeof window.getAiStage === 'function' ? window.getAiStage() : 'island';
        if (st !== 'island') return true;
        const di = document.getElementById('aiDynamicIsland');
        if (di && (di.classList.contains('expanded') || di.classList.contains('adi-answering'))) return true;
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
        const di = document.getElementById('aiDynamicIsland');
        if (di && di.classList.contains('adi-answering') && typeof window.adiCloseAnswer === 'function') { window.adiCloseAnswer(); return true; }
        if (di && di.classList.contains('expanded') && typeof window.collapseDynamicIsland === 'function') { window.collapseDynamicIsland(); return true; }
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
        bindDesktopSpringHooks();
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
