const DEFAULT_MODEL = 'gemini-4-hydrogen';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept',
  'Access-Control-Max-Age': '86400',
};

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet({ env }) {
  const key = (env.GEMINI_KEY || env.GEMINI_API_KEY || '').trim();
  return jsonResp({
    ok: true,
    service: 'siraj-chat',
    defaultModel: DEFAULT_MODEL,
    keyConfigured: key.length >= 20,
  }, 200);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
    if (!body || typeof body !== 'object') throw new Error('Body must be a JSON object');
  } catch (e) {
    return jsonResp({
      error: { message: 'JSON بدنه معتبر نیست', status: 'BAD_JSON', hint: e.message },
    }, 400);
  }

  if (Array.isArray(body.messages) && body.messages.length > 30) {
    return jsonResp({
      error: {
        message: 'تعداد پیام‌ها بیش از حد مجاز است (حداکثر ۳۰ پیام)',
        code: 400,
        status: 'TOO_MANY_MESSAGES',
      },
    }, 400);
  }

  const profileKeys = {
    hakim: (env.KEY_HAKIM || '').trim(), // local fallback: '' /* ← کلید پروژه حکیم */
    adib: (env.KEY_ADIB || '').trim(), // local fallback: '' /* ← کلید پروژه ادیب */
    'siraj-yar': (env.KEY_YAR || '').trim(), // local fallback: '' /* ← کلید پروژه سراج‌یار */
  };
  const pathMatch = new URL(request.url).pathname.match(/\/openai\/chat\/completions\/([^/?#]+)/);
  const reqProfile = (pathMatch ? pathMatch[1] : (body.profile || '')).toLowerCase();
  const GEMINI_KEY = (
    profileKeys[reqProfile] ||
    profileKeys.hakim ||
    profileKeys.adib ||
    profileKeys['siraj-yar'] ||
    env.GEMINI_KEY ||
    env.GEMINI_API_KEY ||
    ''
  ).trim();

  if (!GEMINI_KEY || GEMINI_KEY.length < 20) {
    return jsonResp({
      error: {
        message: 'کلید API تنظیم نشده است',
        code: 500,
        status: 'MISSING_KEY',
        hint: 'توی Cloudflare → Settings → Environment variables متغیرهای KEY_HAKIM / KEY_ADIB / KEY_YAR رو تنظیم کن',
      },
    }, 500);
  }

  const model = normalizeModel(body.model);
  const { contents, systemInstruction, promptHintMode } = parseMessages(body.messages || []);

  if (!contents.length) {
    return jsonResp({
      error: { message: 'پیام معتبری نبود', status: 'NO_MESSAGES' },
    }, 400);
  }

  const isStream = body.stream !== false;
  const endpoint = isStream ? 'streamGenerateContent?alt=sse' : 'generateContent';
  const targetUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:${endpoint}`;

  const genConfig = buildGenerationConfig(model, body, promptHintMode);
  const geminiBody = { contents, generationConfig: genConfig };
  if (systemInstruction) geminiBody.systemInstruction = systemInstruction;

  let geminiRes;
  try {
    geminiRes = await fetchWithRetry(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_KEY,
      },
      body: JSON.stringify(geminiBody),
    });
  } catch (e) {
    return jsonResp({
      error: {
        message: 'اتصال به Gemini برقرار نشد: ' + e.message,
        status: 'GEMINI_CONNECTION_FAILED',
      },
    }, 502);
  }

  if (!geminiRes.ok) {
    let errBody = '';
    try { errBody = await geminiRes.text(); } catch (_) {}
    return jsonResp({
      error: {
        message: `Gemini خطا داد (${geminiRes.status}): ${errBody.substring(0, 400)}`,
        code: geminiRes.status,
        status: geminiRes.status === 404 ? 'MODEL_NOT_FOUND' :
          geminiRes.status === 401 || geminiRes.status === 403 ? 'AUTH_ERROR' :
          geminiRes.status === 429 ? 'RATE_LIMIT' : 'GEMINI_ERROR',
        model,
        hint: geminiRes.status === 404 ? `مدل «${model}» در دسترس نیست. از ${DEFAULT_MODEL} استفاده کن.` :
          geminiRes.status === 401 || geminiRes.status === 403 ? 'کلید API معتبر نیست یا دسترسی ندارد' :
          geminiRes.status === 429 ? 'به سقف درخواست (Rate Limit) رسیدی' : 'جزئیات در پاسخ سرور',
      },
    }, geminiRes.status);
  }

  if (!isStream) {
    return convertGeminiJSONtoOpenAI(geminiRes, model);
  }
  return convertGeminiSSEtoOpenAI(geminiRes);
}

/**
 * Normalizes requested model ID and upgrades shut-down legacy IDs.
 */
function normalizeModel(rawModel) {
  const m = String(rawModel || '').trim();
  if (!m || m === 'gemini-2.5-flash') return DEFAULT_MODEL;
  return m;
}

/**
 * Converts OpenAI-style messages into valid alternating Gemini contents.
 */
function parseMessages(rawMessages) {
  const sysTexts = [];
  const rawTurns = [];
  let promptHintMode = 'medium';

  for (const m of rawMessages) {
    if (!m || !m.role) continue;
    if (m.role === 'system') {
      const sysText = extractTextFromContent(m.content);
      if (sysText) {
        if (sysText.includes('حالت تفکر عمیق') || sysText.includes('thinking mode ON')) {
          promptHintMode = 'high';
        } else if (sysText.includes('حالت پاسخ سریع')) {
          promptHintMode = 'low';
        }
        sysTexts.push(sysText);
      }
      continue;
    }

    const role = m.role === 'assistant' ? 'model' : 'user';
    const parts = extractPartsFromContent(m.content);
    if (parts.length) rawTurns.push({ role, parts });
  }

  // Merge consecutive turns of the same role to satisfy Gemini's alternating turn requirement.
  const contents = [];
  for (const turn of rawTurns) {
    const prev = contents[contents.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts.push(...turn.parts);
    } else {
      contents.push({ role: turn.role, parts: [...turn.parts] });
    }
  }

  // Gemini requires conversations to start with 'user' and never end with a prefilled 'model' turn.
  while (contents.length && contents[0].role === 'model') contents.shift();
  while (contents.length && contents[contents.length - 1].role === 'model') contents.pop();

  const systemInstruction = sysTexts.length
    ? { parts: [{ text: sysTexts.join('\n\n') }] }
    : null;

  return { contents, systemInstruction, promptHintMode };
}

function extractTextFromContent(content) {
  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) {
    return content.map(c => (c && typeof c.text === 'string' ? c.text : '')).join('\n').trim();
  }
  return '';
}

function extractPartsFromContent(content) {
  const parts = [];
  if (typeof content === 'string') {
    if (content.length) parts.push({ text: content });
    return parts;
  }
  if (!Array.isArray(content)) return parts;

  for (const c of content) {
    if (!c) continue;
    if (c.type === 'text') {
      if (c.text) parts.push({ text: c.text });
    } else if (c.type === 'image_url') {
      const imgUrl = c.image_url?.url || '';
      const match = imgUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (match) parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
    } else if (c.type === 'input_audio') {
      const fmt = (c.input_audio?.format || 'wav').toLowerCase();
      const data = c.input_audio?.data || '';
      if (data) parts.push({ inlineData: { mimeType: `audio/${fmt}`, data } });
    } else if (c.type === 'inline_data' && c.data && c.mime_type) {
      parts.push({ inlineData: { mimeType: c.mime_type, data: c.data } });
    }
  }
  return parts;
}

/**
 * Builds generationConfig compatible with Gemini 4, 3.8, 3.6, and 2.5 models.
 */
function buildGenerationConfig(model, body, promptHintMode) {
  const effortRaw = String(body.reasoning_effort || promptHintMode || 'medium').toLowerCase();
  const isModernNoTemp = /^gemini-(4|3\.[5-9])/.test(model);
  const genConfig = {};

  if (!isModernNoTemp && typeof body.temperature === 'number') {
    genConfig.temperature = body.temperature;
  }

  // Thinking models share maxOutputTokens with reasoning; keep generous cap so answers don't truncate.
  if (typeof body.max_tokens === 'number' && body.max_tokens >= 1024) {
    genConfig.maxOutputTokens = Math.min(65536, body.max_tokens);
  } else {
    genConfig.maxOutputTokens = 65536;
  }

  if (/^gemini-4/.test(model)) {
    const map4 = { minimal: 'LOW', low: 'LOW', medium: 'MEDIUM', high: 'HIGH', xhigh: 'XHIGH' };
    genConfig.thinkingConfig = { thinkingLevel: map4[effortRaw] || 'MEDIUM' };
  } else if (/^gemini-3\.8/.test(model)) {
    const map38 = { minimal: 'LOW', low: 'LOW', medium: 'MEDIUM', high: 'HIGH', xhigh: 'HIGH' };
    genConfig.thinkingConfig = { thinkingLevel: map38[effortRaw] || 'MEDIUM' };
  } else if (/^gemini-3/.test(model)) {
    const map3 = { minimal: 'MINIMAL', low: 'LOW', medium: 'MEDIUM', high: 'HIGH', xhigh: 'HIGH' };
    genConfig.thinkingConfig = { thinkingLevel: map3[effortRaw] || 'MEDIUM' };
  } else if (/^gemini-2\.5/.test(model)) {
    const deep = effortRaw === 'high' || effortRaw === 'xhigh';
    genConfig.thinkingConfig = { thinkingBudget: deep ? -1 : 0 };
  }

  return genConfig;
}

async function fetchWithRetry(url, options, maxRetries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);
      if (response.status === 429 || response.status >= 500) {
        lastError = new Error(`HTTP ${response.status}`);
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000 + Math.random() * 500;
          await new Promise(r => setTimeout(r, delay));
          continue;
        }
      }
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000 + Math.random() * 500;
        await new Promise(r => setTimeout(r, delay));
        continue;
      }
    }
  }
  throw lastError;
}

async function convertGeminiJSONtoOpenAI(geminiResponse, model) {
  let data;
  try {
    data = await geminiResponse.json();
  } catch (e) {
    return jsonResp({ error: { message: 'پاسخ JSON نامعتبر از Gemini', status: 'BAD_UPSTREAM_JSON' } }, 502);
  }

  if (data.promptFeedback?.blockReason) {
    return jsonResp({
      error: { message: `درخواست مسدود شد (${data.promptFeedback.blockReason}).`, status: 'BLOCKED' },
    }, 400);
  }

  const candidate = data.candidates?.[0];
  const parts = candidate?.content?.parts || [];
  let content = parts
    .filter(p => !p.thought && typeof p.text === 'string' && p.text.length > 0)
    .map(p => p.text)
    .join('');

  if (!content && (candidate?.finishReason === 'SAFETY' || candidate?.finishReason === 'RECITATION')) {
    content = `⚠️ پاسخ به دلیل ${candidate.finishReason} مسدود شد.`;
  }

  return jsonResp({
    id: 'chatcmpl-' + Date.now(),
    object: 'chat.completion',
    model,
    choices: [{
      index: 0,
      message: { role: 'assistant', content },
      finish_reason: candidate?.finishReason === 'MAX_TOKENS' ? 'length' : 'stop',
    }],
  }, 200);
}

function convertGeminiSSEtoOpenAI(geminiResponse) {
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  (async () => {
    const reader = geminiResponse.body.getReader();
    let buffer = '';
    let hasSentContent = false;
    let lastFinishReason = null;

    const sendChunk = async (text) => {
      const chunk = { choices: [{ delta: { content: text }, index: 0, finish_reason: null }] };
      await writer.write(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
    };

    const processSSELine = async (line) => {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data:')) return;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') return;
      let gData;
      try { gData = JSON.parse(jsonStr); } catch (_) { return; }

      if (gData.promptFeedback?.blockReason) {
        await sendChunk(`\n\n⚠️ درخواست مسدود شد (${gData.promptFeedback.blockReason}).`);
        hasSentContent = true;
        return;
      }
      const candidate = gData.candidates?.[0];
      if (!candidate) return;
      if (candidate.finishReason) lastFinishReason = candidate.finishReason;

      const parts = candidate.content?.parts || [];
      for (const p of parts) {
        if (!p.thought && typeof p.text === 'string' && p.text.length > 0) {
          hasSentContent = true;
          await sendChunk(p.text);
        }
      }
    };

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) await processSSELine(line);
      }
      if (buffer.trim()) await processSSELine(buffer);
      if (!hasSentContent) {
        if (lastFinishReason === 'SAFETY' || lastFinishReason === 'RECITATION') {
          await sendChunk(`⚠️ پاسخ به دلیل ${lastFinishReason} مسدود شد.`);
        } else if (lastFinishReason && lastFinishReason !== 'STOP') {
          await sendChunk(`⚠️ پاسخ ناتمام (${lastFinishReason})`);
        } else {
          await sendChunk('⚠️ پاسخی نیومد. کلید و مدل رو چک کن.');
        }
      }
      await writer.write(encoder.encode('data: [DONE]\n\n'));
    } catch (e) {
      try {
        await writer.write(encoder.encode(`data: ${JSON.stringify({ choices: [{ delta: { content: '\n⚠️ ' + e.message } }] })}\n\n`));
        await writer.write(encoder.encode('data: [DONE]\n\n'));
      } catch (_) {}
    } finally {
      try { await writer.close(); } catch (_) {}
    }
  })();

  return new Response(readable, {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
      'Connection': 'keep-alive',
    },
  });
}

function jsonResp(obj, status) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}
