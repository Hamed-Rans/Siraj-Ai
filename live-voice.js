/* ═══════════════════════════════════════════════════════════════
   SIRAJ LIVE VOICE ENGINE — Two-Way Real-Time Audio via Gemini Live
   ═══════════════════════════════════════════════════════════════ */
(function () {
    const LIVE_WS_BASE = 'wss://siraj-proxy.hamedansarifar.workers.dev/live/ws';

    const state = {
        open: false,
        connected: false,
        connecting: false,
        setupComplete: false,
        muted: false,
        ws: null,
        micStream: null,
        micCtx: null,
        micSource: null,
        micProc: null,
        playCtx: null,
        nextPlayTime: 0,
        activeSources: new Set(),
        activeUserTurn: null,
        activeBotTurn: null,
        speakState: 'idle'
    };

    function $(id) { return document.getElementById(id); }

    function setStatus(text, dotMode) {
        const st = $('lvStatusText');
        const dot = $('lvStatusDot');
        const viz = $('lvViz');
        if (st) st.textContent = text;
        if (dot) dot.setAttribute('data-state', dotMode || 'idle');
        if (viz) viz.setAttribute('data-state', dotMode || 'idle');
    }

    function updateControlsUI() {
        const btn = $('lvConnectBtn');
        const lbl = $('lvConnectLabel');
        const muteBtn = $('lvMuteBtn');
        const muteLbl = $('lvMuteLabel');
        const hdrBtn = $('liveVoiceHeaderBtn');
        const barBtn = $('liveVoiceBtn');
        if (btn && lbl) {
            btn.classList.toggle('connected', state.connected);
            btn.disabled = state.connecting;
            lbl.textContent = state.connecting
                ? 'در حال اتصال...'
                : (state.connected ? 'پایان مکالمه' : 'شروع گفتگو');
        }
        if (muteBtn && muteLbl) {
            muteBtn.disabled = !state.connected;
            muteBtn.classList.toggle('muted', state.muted);
            muteLbl.textContent = state.muted ? 'میکروفون بسته' : 'میکروفون باز';
        }
        if (hdrBtn) hdrBtn.classList.toggle('live-active', state.connected);
        if (barBtn) barBtn.classList.toggle('active', state.connected);
    }

    function ensureTranscriptReady() {
        const box = $('lvTranscriptBox');
        if (!box) return null;
        const empty = box.querySelector('.lv-transcript-empty');
        if (empty) empty.remove();
        return box;
    }

    function appendTranscript(role, chunk, replaceMode) {
        const box = ensureTranscriptReady();
        if (!box || !chunk) return;
        const isUser = role === 'user';
        let turnEl = isUser ? state.activeUserTurn : state.activeBotTurn;
        if (!turnEl) {
            turnEl = document.createElement('div');
            turnEl.className = 'lv-turn ' + (isUser ? 'user' : 'bot');
            const label = document.createElement('span');
            label.className = 'lv-turn-who';
            label.textContent = isUser ? 'شما' : 'سراج';
            const txt = document.createElement('div');
            txt.className = 'lv-turn-txt';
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
        const txtNode = turnEl.querySelector('.lv-turn-txt');
        if (txtNode) {
            txtNode.textContent = replaceMode ? chunk : (txtNode.textContent + chunk);
        }
        box.scrollTop = box.scrollHeight;
    }

    function pulseVisualizer(rms) {
        const viz = $('lvViz');
        if (!viz) return;
        const level = Math.min(1, Math.max(0.08, rms * 6));
        viz.style.setProperty('--lv-energy', level.toFixed(3));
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
        let sumSq = 0;
        for (let i = 0; i < sampleCount; i++) {
            const v = view.getInt16(i * 2, true) / 32768.0;
            ch[i] = v;
            sumSq += v * v;
        }
        pulseVisualizer(Math.sqrt(sumSq / sampleCount));
        setStatus('سراج در حال صحبت...', 'speaking');

        const src = state.playCtx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(state.playCtx.destination);
        const now = state.playCtx.currentTime;
        const startAt = Math.max(now + 0.015, state.nextPlayTime);
        state.nextPlayTime = startAt + audioBuf.duration;
        state.activeSources.add(src);
        src.onended = function () {
            state.activeSources.delete(src);
            if (state.activeSources.size === 0 && state.connected) {
                setStatus(state.muted ? 'میکروفون بسته است' : 'گوش می‌دهم — راحت صحبت کن', state.muted ? 'muted' : 'listening');
            }
        };
        src.start(startAt);
    }

    function buildLiveSystemInstruction() {
        const base = (typeof window.getSystemPrompt === 'function') ? window.getSystemPrompt() : '';
        return (base ? base + '\n\n' : '') +
            'حالت فعلی: گفتگوی صوتی زنده دوطرفه. پاسخ‌هایت را کوتاه، گرم، خوش‌آهنگ و گفتاری بیان کن تا در مکالمه صوتی طبیعی و دلنشین باشد.';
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
            setStatus('متصل شد! گوش می‌دهم — صحبت کن', 'listening');
            return;
        }
        if (msg.error) {
            setStatus('خطا: ' + (msg.error.message || 'اتصال قطع شد'), 'error');
            if (window.toast) window.toast('گفتگوی زنده: ' + (msg.error.message || 'خطا'), 'error');
            return;
        }
        const sc = msg.serverContent;
        if (!sc) return;

        if (sc.interrupted) {
            clearPlaybackQueue();
            state.activeBotTurn = null;
            setStatus('گوش می‌دهم — ادامه بده', 'listening');
        }
        if (sc.inputTranscription && sc.inputTranscription.text) {
            appendTranscript('user', sc.inputTranscription.text, false);
        }
        if (sc.outputTranscription && sc.outputTranscription.text) {
            appendTranscript('bot', sc.outputTranscription.text, false);
        }
        if (sc.modelTurn && Array.isArray(sc.modelTurn.parts)) {
            for (const p of sc.modelTurn.parts) {
                if (p.inlineData && p.inlineData.data) {
                    playPcm24kBase64(p.inlineData.data, p.inlineData.mimeType || 'audio/pcm;rate=24000');
                } else if (p.text && !p.thought) {
                    appendTranscript('bot', p.text, false);
                }
            }
        }
        if (sc.turnComplete) {
            state.activeUserTurn = null;
            state.activeBotTurn = null;
            if (state.activeSources.size === 0 && state.connected) {
                setStatus(state.muted ? 'میکروفون بسته است' : 'گوش می‌دهم — صحبت کن', state.muted ? 'muted' : 'listening');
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
        setStatus('در حال دریافت مجوز میکروفون...', 'connecting');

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

            setStatus('در حال اتصال به جمینای زنده...', 'connecting');
            const modelSel = $('lvModelSelect');
            const voiceSel = $('lvVoiceSelect');
            const liveModel = (modelSel && modelSel.value) || 'gemini-3.8-live';
            const voiceName = (voiceSel && voiceSel.value) || 'Aoede';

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

            ws.onmessage = function (ev) {
                handleServerFrame(ev.data);
            };

            ws.onerror = function () {
                setStatus('خطا در اتصال مکالمه زنده', 'error');
            };

            ws.onclose = function () {
                const wasOpen = state.connected || state.connecting;
                stopLiveSession(true);
                if (wasOpen) setStatus('مکالمه پایان یافت', 'idle');
            };

            proc.onaudioprocess = function (ev) {
                if (!state.setupComplete || !state.ws || state.ws.readyState !== 1) return;
                const input = ev.inputBuffer.getChannelData(0);
                let sum = 0;
                for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
                const rms = Math.sqrt(sum / input.length);
                if (!state.muted && state.activeSources.size === 0) pulseVisualizer(rms);
                if (state.muted) return;

                const pcm16 = downsampleToInt16(input, state.micCtx.sampleRate, 16000);
                const b64 = int16ToBase64(pcm16);
                try {
                    state.ws.send(JSON.stringify({
                        realtimeInput: {
                            audio: { mimeType: 'audio/pcm;rate=16000', data: b64 }
                        }
                    }));
                } catch (_) {}
            };
        } catch (err) {
            stopLiveSession(true);
            setStatus('دسترسی میکروفون یا اتصال ممکن نشد', 'error');
            if (window.toast) window.toast('خطای مکالمه زنده: ' + (err.message || 'دسترسی رد شد'), 'error');
        }
    }

    function stopLiveSession(silentStatus) {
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
        pulseVisualizer(0.08);
        updateControlsUI();
        if (!silentStatus) setStatus('آماده اتصال به صدای زنده جمینای', 'idle');
    }

    window.openLiveVoiceCall = function () {
        const m = $('liveVoiceModal');
        if (!m) return;
        m.classList.remove('closing');
        m.setAttribute('aria-hidden', 'false');
        void m.offsetWidth;
        requestAnimationFrame(function () { m.classList.add('open'); });
        updateControlsUI();
    };

    window.closeLiveVoiceCall = function () {
        const m = $('liveVoiceModal');
        stopLiveSession(false);
        if (!m || !m.classList.contains('open')) return;
        m.classList.add('closing');
        m.classList.remove('open');
        m.setAttribute('aria-hidden', 'true');
        setTimeout(function () { m.classList.remove('closing'); }, 400);
    };

    window.toggleLiveConnection = function () {
        if (state.connected || state.connecting) stopLiveSession(false);
        else startLiveSession();
    };

    window.toggleLiveMute = function () {
        if (!state.connected) return;
        state.muted = !state.muted;
        updateControlsUI();
        setStatus(state.muted ? 'میکروفون بسته است' : 'گوش می‌دهم — صحبت کن', state.muted ? 'muted' : 'listening');
    };

    window.sendLiveTextHint = function () {
        const inp = $('lvTextHintInput');
        if (!inp) return;
        const text = inp.value.trim();
        if (!text) return;
        if (!state.connected || !state.ws || state.ws.readyState !== 1) {
            if (window.toast) window.toast('اول مکالمه زنده را شروع کن', 'info');
            return;
        }
        state.ws.send(JSON.stringify({ realtimeInput: { text: text } }));
        appendTranscript('user', text, false);
        state.activeUserTurn = null;
        inp.value = '';
    };

    document.addEventListener('DOMContentLoaded', function () {
        const overlay = $('liveVoiceModal');
        if (overlay) {
            overlay.addEventListener('click', function (e) {
                if (e.target === overlay) window.closeLiveVoiceCall();
            });
        }
    });
})();
