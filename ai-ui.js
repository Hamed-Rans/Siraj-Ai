/* ==========================================================================
   AI-UI.JS — Dedicated Modular AI UX Controller (Mobile + Desktop)
   - Syncs Desktop merged header controls (#ghAiInlineControls <-> #aiWorkspace)
   - Mobile Dynamic Island short unclipped phrases + Nama hold direct keyboard focus
   - Grok bottom sheet answer-tap flow & smooth Touch+Pointer drag-to-fullscreen
   - Android / Mobile hardware Back button overlay guard
   ========================================================================== */
(function () {
    'use strict';
    window.__aiUiCssSlide = true;
    window.__aiUiCleanFs = true;

    function isMobileVp() {
        return window.matchMedia ? window.matchMedia('(max-width: 760px)').matches : window.innerWidth <= 760;
    }

    /* ── 1) Short Unclipped Pill Phrases on Mobile ── */
    const MOBILE_PILL_PHRASES = [
        'از سراج بپرس',
        'معنی واژه؟',
        'برنامه‌ریزی؟'
    ];
    let _mobIdx = 0;

    function syncMobilePillLabel() {
        if (!isMobileVp()) return;
        const lbl = document.getElementById('adiPillLabel');
        const di = document.getElementById('aiDynamicIsland');
        if (!lbl || !di) return;
        if (di.classList.contains('expanded') || di.classList.contains('adi-answering')) return;
        const txt = (lbl.textContent || '').trim();
        if (!MOBILE_PILL_PHRASES.includes(txt)) {
            lbl.textContent = MOBILE_PILL_PHRASES[0];
        }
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

    /* ── 2) Sync Merged Desktop Header Model Badge & History Button State ── */
    function syncMergedHeaderBadge() {
        const src = document.getElementById('aiWsModelPill');
        const dst = document.getElementById('ghAiModelPill');
        if (src && dst && dst.textContent !== src.textContent) {
            dst.textContent = src.textContent;
        }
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

    /* ── 3) Stage & History Handlers (Grok Sheet on Mobile, Merged Panel on Desktop) ── */
    function setHistoryBtnsActive(on) {
        ['aiDockedHistoryBtn', 'ghAiHistoryBtn'].forEach(function (id) {
            const btn = document.getElementById(id);
            if (btn) {
                btn.classList.toggle('active', !!on);
                btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            }
        });
    }

    function patchStageHandlers() {
        /* ── True iPhone FLIP Morph on Dynamic Island Open & Close ── */
        const origClick = window.handleDynamicIslandClick;
        if (typeof origClick === 'function' && !origClick.__aiUiFlip) {
            const flipOpen = function (ev) {
                const di = document.getElementById('aiDynamicIsland');
                if (isMobileVp() || !di || !di.animate || di.classList.contains('expanded') || di.classList.contains('adi-answering')) {
                    return origClick.apply(this, arguments);
                }
                const first = di.getBoundingClientRect();
                const res = origClick.apply(this, arguments);
                const last = di.getBoundingClientRect();
                if (first.width > 0 && last.width > 0) {
                    const sx = first.width / last.width;
                    const sy = first.height / last.height;
                    try {
                        if (di.__pillAnim) di.__pillAnim.cancel();
                        di.__pillAnim = di.animate([
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(' + sx + ', ' + sy + ', 1)',
                                offset: 0
                            },
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(1.045, 1.08, 1)',
                                offset: 0.56
                            },
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(0.99, 0.985, 1)',
                                offset: 0.8
                            },
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(1, 1, 1)',
                                offset: 1
                            }
                        ], { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
                    } catch (_) {}
                }
                return res;
            };
            flipOpen.__aiUiFlip = true;
            window.handleDynamicIslandClick = flipOpen;
        }

        const origCollapse = window.collapseDynamicIsland;
        if (typeof origCollapse === 'function' && !origCollapse.__aiUiFlip) {
            const flipCollapse = function () {
                const di = document.getElementById('aiDynamicIsland');
                if (!isMobileVp() && di && di.animate && di.classList.contains('expanded') && !di.classList.contains('adi-answering')) {
                    try {
                        if (di.__pillAnim) di.__pillAnim.cancel();
                        di.__pillAnim = di.animate([
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(1, 1, 1)',
                                offset: 0
                            },
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(0.76, 0.90, 1)',
                                offset: 1
                            }
                        ], { duration: 220, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
                        setTimeout(function () {
                            try {
                                di.__pillAnim = di.animate([
                                    { transformOrigin: 'top center', transform: 'scale3d(1.08, 1.04, 1)' },
                                    { transformOrigin: 'top center', transform: 'scale3d(0.98, 0.98, 1)' },
                                    { transformOrigin: 'top center', transform: 'scale3d(1, 1, 1)' }
                                ], { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
                            } catch (_) {}
                        }, 225);
                    } catch (_) {}
                }
                return origCollapse.apply(this, arguments);
            };
            flipCollapse.__aiUiFlip = true;
            window.collapseDynamicIsland = flipCollapse;
        }

        /* ── True GPU-only FLIP Morph (scale3d + opacity, ZERO layout thrash!): Thinking Pill -> Answer Card ── */
        const origPromote = window.adiPromoteToAnswerCard;
        if (typeof origPromote === 'function' && !origPromote.__aiUiFlip) {
            const flipPromote = function () {
                const di = document.getElementById('aiDynamicIsland');
                const view = document.getElementById('adiAnswerView');
                if (!di || !view || !view.animate || di.classList.contains('adi-prominent')) {
                    return origPromote.apply(this, arguments);
                }
                const firstView = view.getBoundingClientRect();
                const res = origPromote.apply(this, arguments);
                const lastView = view.getBoundingClientRect();
                if (firstView.width > 0 && lastView.width > 0) {
                    const sx = firstView.width / lastView.width;
                    const sy = firstView.height / lastView.height;
                    try {
                        view.animate([
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(' + sx + ', ' + sy + ', 1)',
                                opacity: 0.88,
                                offset: 0
                            },
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(1.045, 1.06, 1)',
                                opacity: 1,
                                offset: 0.52
                            },
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(0.99, 0.992, 1)',
                                opacity: 1,
                                offset: 0.78
                            },
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(1, 1, 1)',
                                opacity: 1,
                                offset: 1
                            }
                        ], { duration: 640, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
                    } catch (_) {}
                }
                return res;
            };
            flipPromote.__aiUiFlip = true;
            window.adiPromoteToAnswerCard = flipPromote;
        }

        /* ── True FLIP Morph: Docked Right Panel <-> Fullscreen (Desktop) ── */
        const origSetStage = window.setAiStage;
        if (typeof origSetStage === 'function' && !origSetStage.__aiUiFlip) {
            const flipSetStage = function (nextStage) {
                const ws = document.getElementById('aiWorkspace');
                const prevStage = typeof window.getAiStage === 'function' ? window.getAiStage() : 'island';
                const shouldFlip = !isMobileVp() && ws && ws.animate &&
                    ((prevStage === 'docked' && nextStage === 'fullscreen') ||
                     (prevStage === 'fullscreen' && nextStage === 'docked'));
                if (!shouldFlip) return origSetStage.apply(this, arguments);
                const first = ws.getBoundingClientRect();
                const res = origSetStage.apply(this, arguments);
                const last = ws.getBoundingClientRect();
                if (first.width > 0 && last.width > 0) {
                    const dx = first.left - last.left;
                    const dy = first.top - last.top;
                    const sx = first.width / last.width;
                    const sy = first.height / last.height;
                    try {
                        ws.classList.remove('ai-fs-minimal-in', 'ai-dock-minimal-in');
                        ws.animate([
                            {
                                transformOrigin: 'top left',
                                transform: 'translate3d(' + dx + 'px, ' + dy + 'px, 0) scale(' + sx + ', ' + sy + ')',
                                opacity: 0.92
                            },
                            {
                                transformOrigin: 'top left',
                                transform: 'translate3d(0, 0, 0) scale(1, 1)',
                                opacity: 1
                            }
                        ], { duration: 520, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
                    } catch (_) {}
                }
                return res;
            };
            flipSetStage.__aiUiFlip = true;
            window.setAiStage = flipSetStage;
        }

        window.adiDockAnswer = function (ev) {
            if (ev) ev.stopPropagation();
            const di = document.getElementById('aiDynamicIsland');
            const view = document.getElementById('adiAnswerView');
            if (di && di.classList.contains('adi-answering')) {
                if (view && view.animate) {
                    const r = view.getBoundingClientRect();
                    const sx = r.width > 0 ? (272 / r.width) : 0.52;
                    const sy = r.height > 0 ? (48 / r.height) : 0.44;
                    try {
                        view.animate([
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(1, 1, 1)',
                                opacity: 1,
                                offset: 0
                            },
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(0.985, 1.028, 1)',
                                opacity: 1,
                                offset: 0.28
                            },
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(1.025, 0.96, 1)',
                                opacity: 0.9,
                                offset: 0.62
                            },
                            {
                                transformOrigin: 'top center',
                                transform: 'scale3d(' + sx + ', ' + sy + ', 1)',
                                opacity: 0,
                                offset: 1
                            }
                        ], { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
                    } catch (_) {}
                }
                di.classList.add('adi-answer-out');
                setTimeout(function () {
                    if (typeof window.setAiStage === 'function') {
                        window.setAiStage('docked');
                    }
                }, 90);
                setTimeout(function () {
                    di.classList.remove('adi-answering', 'adi-done', 'adi-prominent', 'ai-busy', 'adi-answer-out', 'adi-closing');
                    di.classList.add('adi-just-closed');
                    if (typeof adiResetAnswer === 'function') adiResetAnswer();
                    setTimeout(function () { di.classList.remove('adi-just-closed'); }, 340);
                    if (typeof window.adiPillTypeStart === 'function') window.adiPillTypeStart();
                }, 500);
            } else {
                if (typeof window.collapseDynamicIsland === 'function') window.collapseDynamicIsland(true);
                if (typeof window.setAiStage === 'function') window.setAiStage('docked');
            }
        };

        window.handleAdiAnswerCardClick = function (ev) {
            if (ev) ev.stopPropagation();
            if (typeof ADI !== 'undefined' && !ADI.prominent) return;
            window.adiDockAnswer(ev);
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

    /* ── 4) Silky Touch + Pointer Drag-Up / Drag-Down for Mobile Grok Sheet ── */
    function bindRobustMobileDrag() {
        const ws = document.getElementById('aiWorkspace');
        const handle = document.getElementById('aiMobileDragHandle');
        const header = document.getElementById('aiWsHeader');
        if (!ws || (!handle && !header) || ws.dataset.aiDragV2) return;
        ws.dataset.aiDragV2 = '1';

        let dragging = false;
        let isTouchMode = false;
        let activePointerId = null;
        let startY = 0;
        let startT = 0;
        let startStage = 'docked';
        let startRect = null;
        let lastDy = 0;
        let rafPending = false;

        function clearStyles() {
            ws.classList.remove('ai-dragging');
            ws.style.removeProperty('transform');
            ws.style.removeProperty('opacity');
        }

        function applyFrame() {
            rafPending = false;
            if (!dragging || !startRect) return;
            const dy = lastDy;
            if (startStage === 'docked') {
                const ty = dy < 0 ? Math.round(dy * 0.55) : Math.round(dy);
                ws.style.setProperty('transform', 'translate3d(0, ' + ty + 'px, 0)', 'important');
                if (dy > 0) {
                    ws.style.setProperty('opacity', String(Math.max(0.45, 1 - dy / 300).toFixed(2)), 'important');
                } else {
                    ws.style.removeProperty('opacity');
                }
            } else if (startStage === 'fullscreen' && dy > 0) {
                ws.style.setProperty('transform', 'translate3d(0, ' + Math.round(dy * 0.65) + 'px, 0)', 'important');
            }
        }

        function beginDrag(clientY, target) {
            if (!isMobileVp()) return false;
            const st = typeof window.getAiStage === 'function' ? window.getAiStage() : 'island';
            if (st === 'island') return false;
            if (target && target.closest('button, a, input, textarea, select')) return false;
            dragging = true;
            startY = clientY;
            startT = Date.now();
            startStage = st;
            startRect = ws.getBoundingClientRect();
            lastDy = 0;
            ws.classList.add('ai-dragging');
            return true;
        }

        function moveDrag(clientY) {
            if (!dragging) return;
            lastDy = clientY - startY;
            if (!rafPending) {
                rafPending = true;
                requestAnimationFrame(applyFrame);
            }
        }

        function finishDrag() {
            if (!dragging) return;
            const dy = lastDy;
            const dt = Math.max(1, Date.now() - startT);
            const vel = dy / dt;
            const st = startStage;
            dragging = false;
            isTouchMode = false;
            activePointerId = null;
            startRect = null;
            clearStyles();

            if (typeof window.setAiStage !== 'function') return;
            if (st === 'docked') {
                if (dy < -28 || (dy < -12 && vel < -0.22)) {
                    window.setAiStage('fullscreen');
                } else if (dy > 68 || (dy > 28 && vel > 0.32)) {
                    window.setAiStage('island');
                }
            } else if (st === 'fullscreen') {
                if (dy > 56 || (dy > 24 && vel > 0.25)) {
                    window.setAiStage('docked');
                }
            }
        }

        [handle, header].forEach(function (el) {
            if (!el) return;
            el.addEventListener('touchstart', function (e) {
                if (!e.touches || !e.touches.length) return;
                if (beginDrag(e.touches[0].clientY, e.target)) isTouchMode = true;
            }, { passive: true });
            el.addEventListener('touchmove', function (e) {
                if (!dragging || !isTouchMode || !e.touches || !e.touches.length) return;
                e.preventDefault();
                moveDrag(e.touches[0].clientY);
            }, { passive: false });
            el.addEventListener('touchend', function () { if (isTouchMode) finishDrag(); }, { passive: true });
            el.addEventListener('touchcancel', function () { if (isTouchMode) finishDrag(); }, { passive: true });

            el.addEventListener('pointerdown', function (e) {
                if (isTouchMode || e.pointerType === 'touch') return;
                if (e.button !== undefined && e.button !== 0) return;
                if (beginDrag(e.clientY, e.target)) {
                    activePointerId = e.pointerId;
                    try { el.setPointerCapture(e.pointerId); } catch (_) {}
                }
            });
            el.addEventListener('pointermove', function (e) {
                if (isTouchMode || !dragging || e.pointerId !== activePointerId) return;
                moveDrag(e.clientY);
            });
            el.addEventListener('pointerup', function (e) {
                if (isTouchMode || !dragging || e.pointerId !== activePointerId) return;
                finishDrag();
            });
            el.addEventListener('pointercancel', function (e) {
                if (isTouchMode || !dragging || e.pointerId !== activePointerId) return;
                finishDrag();
            });
        });
    }

    /* ── 5) Hold "نما" Reliable Synchronous Soft-Keyboard Focus ── */
    function bindMobileHoldFocus() {
        function ensureFocusAfterNamaHold() {
            if (!isMobileVp()) return;
            const island = document.getElementById('aiDynamicIsland');
            const input = document.getElementById('aiIslandInput');
            if (island && island.classList.contains('expanded') && input) {
                island.classList.add('ai-hold-kb-entering');
                setTimeout(function () { island.classList.remove('ai-hold-kb-entering'); }, 360);
                try { input.focus({ preventScroll: true }); } catch (_) { try { input.focus(); } catch (_) {} }
            }
        }
        document.addEventListener('touchend', function (e) {
            if (e.target && e.target.closest && e.target.closest('.nav-btn-chat')) ensureFocusAfterNamaHold();
        }, true);
        document.addEventListener('pointerup', function (e) {
            if (e.target && e.target.closest && e.target.closest('.nav-btn-chat')) ensureFocusAfterNamaHold();
        }, true);
    }

    /* ── 6) Android / Mobile Back Button Guard ── */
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
            try {
                window.history.pushState({ sirajGuard: 1 }, '');
                _backDepth = 1;
            } catch (_) {}
        }
    }

    function closeTopmostOverlayOnBack() {
        const ws = document.getElementById('aiWorkspace');
        const sb = document.getElementById('aiFsSidebar');
        const st = typeof window.getAiStage === 'function' ? window.getAiStage() : 'island';

        if ((ws && ws.classList.contains('history-open')) || (sb && sb.classList.contains('mobile-open'))) {
            if (typeof window.closeAiDockedHistory === 'function') window.closeAiDockedHistory();
            syncHistoryGuard();
            return true;
        }
        if (st === 'fullscreen') {
            window.setAiStage('docked');
            syncHistoryGuard();
            return true;
        }
        if (st === 'docked') {
            window.setAiStage('island');
            return true;
        }
        const di = document.getElementById('aiDynamicIsland');
        if (di && di.classList.contains('adi-answering') && typeof window.adiCloseAnswer === 'function') {
            window.adiCloseAnswer();
            return true;
        }
        if (di && di.classList.contains('expanded') && typeof window.collapseDynamicIsland === 'function') {
            window.collapseDynamicIsland();
            return true;
        }
        const sm = document.getElementById('settingsModal');
        if (sm && sm.classList.contains('open') && typeof window.closeSettings === 'function') {
            window.closeSettings();
            return true;
        }
        const np = document.getElementById('notifPanel');
        if (np && np.classList.contains('open')) {
            np.classList.remove('open');
            return true;
        }
        const pm = document.getElementById('profileMenuPanel');
        if (pm && pm.classList.contains('open') && typeof window.closeProfileMenu === 'function') {
            window.closeProfileMenu();
            return true;
        }
        return false;
    }

    function bindBackButtonGuard() {
        window.addEventListener('popstate', function () {
            _backDepth = 0;
            if (closeTopmostOverlayOnBack() && hasOpenOverlay()) {
                syncHistoryGuard();
            }
        });
        const app = document.getElementById('appContainer');
        const di = document.getElementById('aiDynamicIsland');
        const sm = document.getElementById('settingsModal');
        const np = document.getElementById('notifPanel');
        if (window.MutationObserver) {
            const mo = new MutationObserver(syncHistoryGuard);
            [app, di, sm, np].forEach(function (el) {
                if (el) mo.observe(el, { attributes: true, attributeFilter: ['data-ai-stage', 'class'] });
            });
        }
        document.addEventListener('click', function () { setTimeout(syncHistoryGuard, 60); }, { passive: true });
    }

    function init() {
        patchStageHandlers();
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
