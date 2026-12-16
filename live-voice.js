/* ═══════════════════════════════════════════════════════════════
   SIRAJ HAM-SOKHAN (هم‌سخن) — Live Voice WebSocket & Audio Engine
   • Native Audio Models & All 8 Persian-Named Voices
   • Real Manual VAD (activityStart / activityEnd) for Hold-to-Talk
   • Gain-Boosted Compressor Output + Session Resumption Auto-Reconnect
   • Feeds live input/output audio levels directly to SerajOrb
   ═══════════════════════════════════════════════════════════════ */
(function () {
    const T = window.__SirajTavan;
    if (!T) return;

    const WORKER_BASE = 'https://siraj-proxy.hamedansarifar.workers.dev';
    const LIVE_WS_BASE = 'wss://siraj-proxy.hamedansarifar.workers.dev/live/ws';

    const {
        VOICE_OPTIONS,
        normalizeLiveModel,
        state,
        $,
        setCharMode,
        syncPrefToSettings,
        updateControlsUI,
        appendTranscript,
        closeTranscriptTurn
    } = T;

    function startOutputAudioMeter() {
        if (state.meterRafId) return;
        const tick = function () {
            if (state.activeSources.size === 0 && !state.testingVoice) {
                state.meterRafId = 0;
                if (window.SerajOrb && typeof window.SerajOrb.setAudioLevel === 'function') {
                    window.SerajOrb.setAudioLevel(0);
                }
                return;
            }
            state.meterRafId = requestAnimationFrame(tick);
            if (!window.SerajOrb || typeof window.SerajOrb.setAudioLevel !== 'function') return;

            if (state.charMode === 'speaking' && state.analyser && state.freqData && state.activeSources.size > 0) {
                state.analyser.getByteFrequencyData(state.freqData);
                let sum = 0;
                for (let i = 1; i < state.freqData.length; i++) sum += state.freqData[i] / 255;
                const amp = Math.min(1, (sum / Math.max(1, state.freqData.length - 1)) * 2.5);
                window.SerajOrb.setAudioLevel(amp);
            } else if (state.testingVoice && state.testAudioEl && !state.testAudioEl.paused) {
                const t = performance.now() * 0.001;
                const amp = 0.34 + Math.abs(Math.sin(t * 8.5)) * 0.46;
                window.SerajOrb.setAudioLevel(amp);
            }
        };
        state.meterRafId = requestAnimationFrame(tick);
    }

    function stopOutputAudioMeter() {
        if (state.meterRafId) {
            cancelAnimationFrame(state.meterRafId);
            state.meterRafId = 0;
        }
        if (window.SerajOrb && typeof window.SerajOrb.setAudioLevel === 'function') {
            window.SerajOrb.setAudioLevel(0);
        }
    }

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
        stopOutputAudioMeter();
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
        startOutputAudioMeter();

        src.onended = function () {
            state.activeSources.delete(src);
            if (state.activeSources.size === 0) {
                stopOutputAudioMeter();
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
        setCharMode('reconnecting', opts.isReconnect ? 'در حال اتصال مجدد...' : 'در حال آماده‌سازی هم‌سخن...');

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
                    if (state.talkMode === 'hold' && (state.holding || state.pendingHoldFlush) && (!state.setupComplete || !state.ws || state.ws.readyState !== 1)) {
                        if (state.pendingHoldQueue.length < 75) state.pendingHoldQueue.push(int16ToBase64(pcm16));
                        if (rms > (state.pttMaxRms || 0)) state.pttMaxRms = rms;
                        return;
                    }
                    if (!state.setupComplete || !state.ws || state.ws.readyState !== 1 || state.muted) return;
                    if (state.talkMode === 'tap') {
                        const guardActive = state.greetingPlaying || (state.activeSources.size > 0) || (Date.now() < state.postSpeakEchoGuardUntil);
                        if (guardActive && rms < 0.042) return;
                        if (state.greetingPlaying && rms >= 0.055) state.greetingPlaying = false;
                    }
                    if (state.talkMode === 'hold' && state.holding) {
                        state.pttAudioFrames = (state.pttAudioFrames || 0) + 1;
                        if (rms > (state.pttMaxRms || 0)) state.pttMaxRms = rms;
                    }
                    const stage = $('hsStage');
                    if (state.activeSources.size === 0) {
                        const micLevel = Math.min(1, rms * 11);
                        if (stage) stage.style.setProperty('--hs-mic-lvl', micLevel.toFixed(3));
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
                        if (state.charMode === 'listening' && window.SerajOrb && typeof window.SerajOrb.setAudioLevel === 'function') {
                            window.SerajOrb.setAudioLevel(micLevel);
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
            ws.onclose = function () {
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
            stopOutputAudioMeter();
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
                stopOutputAudioMeter();
                if (state.testAudioUrl) { try { URL.revokeObjectURL(state.testAudioUrl); } catch (_) {} state.testAudioUrl = ''; }
                state.testAudioEl = null;
                updateControlsUI();
                if (!state.connected) setCharMode('idle', 'آماده هم‌صحبتی زنده با سراج');
                else setCharMode(state.muted ? 'muted' : 'listening', 'گوش می‌دهم — صحبت کن');
            };
            audio.onended = cleanup;
            audio.onerror = cleanup;
            startOutputAudioMeter();
            await audio.play();
        } catch (err) {
            state.testingVoice = false;
            stopOutputAudioMeter();
            updateControlsUI();
            if (!state.connected) setCharMode('idle', 'آماده هم‌صحبتی زنده با سراج');
            if (window.toast) window.toast('تست صدا ناموفق بود: ' + (err.message || 'خطا'), 'error');
        }
    };

    T.actions.beginHoldSpeak = beginHoldSpeak;
    T.actions.endHoldSpeak = endHoldSpeak;
    T.actions.ensurePlayCtxUnlocked = ensurePlayCtxUnlocked;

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
