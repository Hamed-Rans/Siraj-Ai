/* ==========================================================================
   AI-UI.JS — Dedicated Modular AI UX Controller (Mobile + Desktop)
   Isolates Dynamic Island mobile phrases, Grok bottom sheet answer-tap flow,
   smooth Touch+Pointer drag-to-fullscreen, History sync, & Android Back guard.
   ========================================================================== */
(function () {
    'use strict';
    window.__aiUiCssSlide = true;

    function isMobileVp() {
        return window.matchMedia ? window.matchMedia('(max-width: 760px)').matches : window.innerWidth <= 760;
    }

    /* ── 1) Short Unclipped Pill Phrases on Mobile + Sync Immediately ── */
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
        const obs = new MutationObserver(function () {
            if (!isMobileVp()) return;
            const cur = (lbl.textContent || '').trim();
            if (!MOBILE_PILL_PHRASES.includes(cur)) {
                _mobIdx = (_mobIdx + 1) % MOBILE_PILL_PHRASES.length;
                lbl.textContent = MOBILE_PILL_PHRASES[_mobIdx];
            }
        });
        obs.observe(lbl, { childList: true, characterData: true, subtree: true });
    }

    /* ── 2) Answer Card Click: Mobile opens Grok Half-Sheet ('docked'), Desktop opens Right Panel ── */
    function patchStageHandlers() {
        window.adiDockAnswer = function (ev) {
            if (ev) ev.stopPropagation();
            const di = document.getElementById('aiDynamicIsland');
            if (di && di.classList.contains('adi-answering')) {
                di.classList.add('adi-answer-out');
                setTimeout(function () {
                    di.classList.remove('adi-answering', 'adi-done', 'adi-prominent', 'ai-busy', 'adi-answer-out', 'adi-closing');
                    if (typeof adiResetAnswer === 'function') adiResetAnswer();
                    if (typeof window.adiPillTypeStart === 'function') window.adiPillTypeStart();
                }, 240);
            } else if (typeof window.collapseDynamicIsland === 'function') {
                window.collapseDynamicIsland(true);
            }
            if (typeof window.setAiStage === 'function') {
                window.setAiStage('docked');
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
            const btn = document.getElementById('aiDockedHistoryBtn');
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
            if (btn) {
                btn.classList.toggle('active', willOpen);
                btn.setAttribute('aria-pressed', willOpen ? 'true' : 'false');
            }
            if (willOpen && typeof renderHistory === 'function') renderHistory();
            syncHistoryGuard();
        };

        window.closeAiDockedHistory = function () {
            const ws = document.getElementById('aiWorkspace');
            const btn = document.getElementById('aiDockedHistoryBtn');
            const sb = document.getElementById('aiFsSidebar');
            if (ws) ws.classList.remove('history-open');
            if (sb) sb.classList.remove('mobile-open');
            if (btn) {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            }
        };
    }

    /* ── 3) Silky Touch + Pointer Drag-Up / Drag-Down for Mobile Grok Sheet ── */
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
            ['height', 'bottom', 'left', 'right', 'border-radius', 'transform', 'opacity'].forEach(function (p) {
                ws.style.removeProperty(p);
            });
        }

        function applyFrame() {
            rafPending = false;
            if (!dragging || !startRect) return;
            const dy = lastDy;
            if (startStage === 'docked') {
                if (dy < 0) {
                    const maxExpand = Math.max(40, window.innerHeight - startRect.height);
                    const up = Math.min(maxExpand, -dy);
                    const p = Math.min(1, up / maxExpand);
                    const side = Math.round(10 * (1 - p));
                    const rTop = Math.round(28 * (1 - p));
                    ws.style.removeProperty('transform');
                    ws.style.removeProperty('opacity');
                    ws.style.setProperty('left', side + 'px', 'important');
                    ws.style.setProperty('right', side + 'px', 'important');
                    ws.style.setProperty('bottom', side + 'px', 'important');
                    ws.style.setProperty('height', Math.round(startRect.height + up) + 'px', 'important');
                    ws.style.setProperty('border-radius', rTop + 'px', 'important');
                } else {
                    ws.style.removeProperty('height');
                    ws.style.removeProperty('left');
                    ws.style.removeProperty('right');
                    ws.style.removeProperty('bottom');
                    ws.style.removeProperty('border-radius');
                    ws.style.setProperty('transform', 'translateY(' + Math.round(dy) + 'px)', 'important');
                    ws.style.setProperty('opacity', String(Math.max(0.45, 1 - dy / 300).toFixed(2)), 'important');
                }
            } else if (startStage === 'fullscreen' && dy > 0) {
                const p = Math.min(1, dy / 220);
                const side = Math.round(p * 10);
                const rad = Math.round(p * 28);
                ws.style.setProperty('transform', 'translateY(' + Math.round(dy * 0.72) + 'px)', 'important');
                ws.style.setProperty('left', side + 'px', 'important');
                ws.style.setProperty('right', side + 'px', 'important');
                ws.style.setProperty('border-radius', rad + 'px', 'important');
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
                if (dy < -36 || (dy < -16 && vel < -0.24)) {
                    window.setAiStage('fullscreen');
                } else if (dy > 68 || (dy > 28 && vel > 0.32)) {
                    window.setAiStage('island');
                }
            } else if (st === 'fullscreen') {
                if (dy > 60 || (dy > 26 && vel > 0.28)) {
                    window.setAiStage('docked');
                }
            }
        }

        [handle, header].forEach(function (el) {
            if (!el) return;
            el.addEventListener('touchstart', function (e) {
                if (!e.touches || !e.touches.length) return;
                if (beginDrag(e.touches[0].clientY, e.target)) {
                    isTouchMode = true;
                }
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

    /* ── 4) Android / Mobile Back Button Guard (closes overlays instead of exiting app) ── */
    let _backDepth = 0;
    let _ignoringPop = false;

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

        if (ws && ws.classList.contains('history-open') || (sb && sb.classList.contains('mobile-open'))) {
            if (typeof window.closeAiDockedHistory === 'function') window.closeAiDockedHistory();
            syncHistoryGuard();
            return true;
        }
        if (st === 'fullscreen') {
            window.setAiStage(isMobileVp() ? 'docked' : 'docked');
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
            if (_ignoringPop) { _ignoringPop = false; return; }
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

    /* ── 5) Mobile Hold-to-Keyboard Smooth Focus + Keyboard-Top Minimal Send Button ── */
    function syncMobileKbSendBtn() {
        const btn = document.getElementById('aiMobileKbSendBtn');
        const di = document.getElementById('aiDynamicIsland');
        const inp = document.getElementById('aiIslandInput');
        if (!btn) return;
        const show = !!(
            isMobileVp() &&
            di && di.classList.contains('expanded') &&
            !di.classList.contains('adi-closing') &&
            inp && (inp.value || '').trim().length > 0
        );
        btn.classList.toggle('visible', show);
    }

    function updateVisualViewportKb() {
        if (!isMobileVp()) {
            document.documentElement.classList.remove('ai-kb-open');
            document.documentElement.style.removeProperty('--ai-kb-bottom');
            return;
        }
        const vv = window.visualViewport;
        if (!vv) return;
        const kbH = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
        document.documentElement.style.setProperty('--ai-kb-bottom', kbH + 'px');
        const inp = document.getElementById('aiIslandInput');
        const isTypingFocused = !!(inp && document.activeElement === inp);
        document.documentElement.classList.toggle('ai-kb-open', kbH > 80 || isTypingFocused);
    }

    function bindMobileKbAndHoldFocus() {
        const sendBtn = document.getElementById('aiMobileKbSendBtn');
        const inp = document.getElementById('aiIslandInput');
        const di = document.getElementById('aiDynamicIsland');

        if (sendBtn && !sendBtn.dataset.boundKbSend) {
            sendBtn.dataset.boundKbSend = '1';
            sendBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); });
            sendBtn.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
            sendBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                if (typeof window.sendDynamicIsland === 'function') {
                    window.sendDynamicIsland(e);
                }
                syncMobileKbSendBtn();
            });
        }

        if (inp && !inp.dataset.boundKbInput) {
            inp.dataset.boundKbInput = '1';
            inp.addEventListener('input', syncMobileKbSendBtn);
            inp.addEventListener('focus', function () {
                updateVisualViewportKb();
                syncMobileKbSendBtn();
            });
            inp.addEventListener('blur', function () {
                setTimeout(function () {
                    updateVisualViewportKb();
                    syncMobileKbSendBtn();
                }, 90);
            });
        }

        if (di && window.MutationObserver) {
            new MutationObserver(function () {
                syncMobileKbSendBtn();
                updateVisualViewportKb();
            }).observe(di, { attributes: true, attributeFilter: ['class'] });
        }

        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', updateVisualViewportKb, { passive: true });
            window.visualViewport.addEventListener('scroll', updateVisualViewportKb, { passive: true });
        }

        /* Ensure OS soft keyboard opens reliably on mobile touch release after holding "نما" */
        function ensureFocusAfterNamaHold() {
            if (!isMobileVp()) return;
            const island = document.getElementById('aiDynamicIsland');
            const input = document.getElementById('aiIslandInput');
            if (island && island.classList.contains('expanded') && input) {
                island.classList.add('ai-hold-kb-entering');
                setTimeout(function () { island.classList.remove('ai-hold-kb-entering'); }, 360);
                try { input.focus({ preventScroll: true }); } catch (_) { try { input.focus(); } catch (_) {} }
                updateVisualViewportKb();
                syncMobileKbSendBtn();
            }
        }

        document.addEventListener('touchend', function (e) {
            if (e.target && e.target.closest && e.target.closest('.nav-btn-chat')) {
                ensureFocusAfterNamaHold();
            }
        }, true);
        document.addEventListener('pointerup', function (e) {
            if (e.target && e.target.closest && e.target.closest('.nav-btn-chat')) {
                ensureFocusAfterNamaHold();
            }
        }, true);
    }

    function init() {
        patchStageHandlers();
        observePillLabelForMobile();
        bindRobustMobileDrag();
        bindBackButtonGuard();
        bindMobileKbAndHoldFocus();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
