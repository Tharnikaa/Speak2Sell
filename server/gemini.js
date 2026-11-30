import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config({ path: new URL('../.env', import.meta.url), quiet: true });

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const REQUEST_TIMEOUT_MS = 25000;
const TRANSIENT_RETRY_DELAY_MS = 800;

/**
 * Error raised by the Gemini wrapper with a normalized machine-readable code.
 */
export class GeminiError extends Error {
  constructor(code, message, status = null) {
    super(message);
    this.name = 'GeminiError';
    this.code = code;
    this.status = status;
  }
}

let cachedClient = null;
let cachedApiKey = null;

function getClient() {
  const apiKey = typeof process.env.GEMINI_API_KEY === 'string'
    ? process.env.GEMINI_API_KEY.trim()
    : '';
  if (!apiKey) {
    throw new GeminiError('NO_API_KEY', 'GEMINI_API_KEY is not configured.');
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function getModelName() {
  const configured = typeof process.env.GEMINI_MODEL === 'string'
    ? process.env.GEMINI_MODEL.trim()
    : typeof process.env.GEMINI_MDEL === 'string'
      ? process.env.GEMINI_MDEL.trim()
      : '';
  return configured || DEFAULT_MODEL;
}

function normalizeUserParts(userParts) {
  if (typeof userParts === 'string') {
    return [{ text: userParts }];
  }
  if (Array.isArray(userParts)) {
    const valid = userParts.filter(
      (part) =>
        part &&
        typeof part === 'object' &&
        (typeof part.text === 'string' ||
          (part.inlineData &&
            typeof part.inlineData.mimeType === 'string' &&
            typeof part.inlineData.data === 'string'))
    );
    if (valid.length > 0) return valid;
  }
  if (userParts && typeof userParts === 'object') {
    return [userParts];
  }
  throw new GeminiError('UPSTREAM', 'Invalid userParts passed to Gemini helper.');
}

function redactSecret(text) {
  const key = process.env.GEMINI_API_KEY;
  if (!text || !key) return String(text || '');
  return String(text).split(key).join('[REDACTED]');
}

function mapUpstreamError(err) {
  if (err instanceof GeminiError) return err;

  const status = typeof err?.status === 'number'
    ? err.status
    : typeof err?.statusCode === 'number'
      ? err.statusCode
      : null;
  const rawMsg = redactSecret(err?.message || 'Gemini request failed');
  const lower = rawMsg.toLowerCase();

  if (err?.name === 'AbortError' || lower.includes('timed out') || lower.includes('timeout')) {
    return new GeminiError('TIMEOUT', 'Gemini request timed out.', 504);
  }
  if (status === 404 || lower.includes('not_found') || lower.includes('not found')) {
    console.error(
      'Set GEMINI_MODEL to a currently available Gemini Flash model (check Google AI Studio / ai.google.dev model list).'
    );
    return new GeminiError('MODEL_NOT_FOUND', 'Configured Gemini model was not found.', 404);
  }
  if (status === 429 || lower.includes('rate limit') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return new GeminiError('RATE_LIMIT', 'Gemini rate limit exceeded.', 429);
  }
  if (status === 401 || status === 403) {
    return new GeminiError('UPSTREAM', 'Gemini authentication or permission failed.', status);
  }
  return new GeminiError('UPSTREAM', rawMsg || 'Gemini upstream error.', status);
}

function isTransientError(mappedErr) {
  return (
    mappedErr.code === 'RATE_LIMIT' ||
    mappedErr.status === 429 ||
    mappedErr.status === 503
  );
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callWithTimeoutAndRetry({ systemInstruction, parts, config }) {
  const client = getClient();
  const model = getModelName();

  const requestConfig = {
    temperature: 0.3,
    ...config,
    ...(systemInstruction ? { systemInstruction } : {}),
  };

  // Minimize thinking latency on Gemini 2.5 models (verified ThinkingConfig.thinkingBudget in SDK types).
  if (/gemini-2\.5/i.test(model) && !requestConfig.thinkingConfig) {
    requestConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const runAttempt = async () => {
    const controller = new AbortController();
    let timer = null;
    try {
      const timeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new GeminiError('TIMEOUT', 'Gemini request timed out.', 504));
        }, REQUEST_TIMEOUT_MS);
      });

      const apiPromise = client.models.generateContent({
        model,
        contents: [{ role: 'user', parts }],
        config: {
          ...requestConfig,
          abortSignal: controller.signal,
        },
      });

      return await Promise.race([apiPromise, timeoutPromise]);
    } catch (err) {
      throw mapUpstreamError(err);
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  try {
    return await runAttempt();
  } catch (firstErr) {
    if (!isTransientError(firstErr)) {
      throw firstErr;
    }
    await delay(TRANSIENT_RETRY_DELAY_MS);
    return await runAttempt();
  }
}

/**
 * Extract the first balanced JSON object from text, ignoring braces inside strings.
 */
function extractFirstBalancedObject(text) {
  let start = -1;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '}' && depth > 0) {
      depth--;
      if (depth === 0 && start !== -1) {
        return text.slice(start, i + 1);
      }
    }
  }
  return null;
}

function parseJSONSafely(rawText) {
  if (typeof rawText !== 'string') return null;
  let cleaned = rawText.trim();
  cleaned = cleaned
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!cleaned) return null;

  try {
    const direct = JSON.parse(cleaned);
    if (direct && typeof direct === 'object') return direct;
  } catch {
    // Fall through to balanced object extraction.
  }

  const block = extractFirstBalancedObject(cleaned);
  if (!block) return null;

  try {
    const parsed = JSON.parse(block);
    if (parsed && typeof parsed === 'object') return parsed;
  } catch {
    return null;
  }
  return null;
}

/**
 * Generate a parsed JSON object from Gemini.
 * Accepts optional schemaHint (string or object) and multimodal userParts.
 */
export async function generateJSON({ systemInstruction = '', userParts, schemaHint } = {}) {
  const parts = normalizeUserParts(userParts);
  const schemaText = schemaHint
    ? `Return JSON matching: ${typeof schemaHint === 'string' ? schemaHint : JSON.stringify(schemaHint)}`
    : '';
  const fullInstruction = [systemInstruction, schemaText].filter(Boolean).join('\n\n');

  const firstRes = await callWithTimeoutAndRetry({
    systemInstruction: fullInstruction,
    parts,
    config: { responseMimeType: 'application/json', temperature: 0.3 },
  });

  const firstParsed = parseJSONSafely(firstRes?.text || '');
  if (firstParsed !== null) return firstParsed;

  const strictInstruction = [
    fullInstruction,
    'Return valid JSON only, no prose, no code fences.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const retryRes = await callWithTimeoutAndRetry({
    systemInstruction: strictInstruction,
    parts,
    config: { responseMimeType: 'application/json', temperature: 0.2 },
  });

  const retryParsed = parseJSONSafely(retryRes?.text || '');
  if (retryParsed !== null) return retryParsed;

  throw new GeminiError('BAD_JSON', 'Gemini returned invalid JSON after retry.');
}

/**
 * Generate plain text from Gemini. Accepts multimodal userParts.
 */
export async function generateText({ systemInstruction = '', userParts } = {}) {
  const parts = normalizeUserParts(userParts);
  const res = await callWithTimeoutAndRetry({
    systemInstruction,
    parts,
    config: { temperature: 0.3 },
  });

  const text = typeof res?.text === 'string' ? res.text.trim() : '';
  if (!text) {
    throw new GeminiError('UPSTREAM', 'Gemini returned an empty text response.');
  }
  return text;
}
