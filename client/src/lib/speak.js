const LANG_MAP = {
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  en: 'en-IN',
};

const LANGUAGE_LABELS = {
  ta: 'Tamil',
  hi: 'Hindi',
  te: 'Telugu',
  en: 'English',
};

const SCRIPT_RULES = [
  { lang: 'ta', regex: /[\u0B80-\u0BFF]/ },
  { lang: 'hi', regex: /[\u0900-\u097F\uA8E0-\uA8FF]/ },
  { lang: 'te', regex: /[\u0C00-\u0C7F]/ },
  { lang: 'en', regex: /[A-Za-z\u00C0-\u024F]/ },
];

const VOICE_LOAD_TIMEOUT_MS = 1500;
const CANCEL_SETTLE_MS = 80;
const CHUNK_GAP_MS = 20;
const VOICE_SWITCH_DELAY_MS = 120;
const SPEAKING_DRAIN_POLL_MS = 25;
const SPEAKING_DRAIN_MAX_MS = 250;
const CHUNK_MAX_CHARS = 160;

let activeToken = 0;
let pendingResolver = null;
// Keep a strong module reference to the active utterance to prevent Chrome V8 GC mid-speech.
let activeUtterance = null;
let lastDiagnostics = null;

function hasSpeechAPI() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function normalizeTag(tag) {
  return String(tag || '').trim().replace(/_/g, '-').toLowerCase();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForSpeechDrain(maxMs = SPEAKING_DRAIN_MAX_MS) {
  if (!hasSpeechAPI()) return;
  const deadline = Date.now() + maxMs;
  try {
    while (window.speechSynthesis.speaking && Date.now() < deadline) {
      await sleep(SPEAKING_DRAIN_POLL_MS);
    }
  } catch {
    // Ignore read errors on speechSynthesis.speaking.
  }
}

export function mapLanguageTag(languageCode) {
  return LANG_MAP[languageCode] || 'en-IN';
}

export function sanitizeForSpeech(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_#`~>|[\]]/g, '')
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Presentation}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyChar(ch) {
  for (const rule of SCRIPT_RULES) {
    if (rule.regex.test(ch)) return rule.lang;
  }
  return 'neutral';
}

/**
 * Detect the primary language code ('ta' | 'hi' | 'te' | 'en') of a text snippet.
 */
export function detectTextLanguage(text, defaultLanguageCode = 'en') {
  const fallback = LANG_MAP[defaultLanguageCode] ? defaultLanguageCode : 'en';
  if (typeof text !== 'string' || !text.trim()) return fallback;

  const counts = { ta: 0, hi: 0, te: 0, en: 0 };
  for (const ch of text) {
    const cls = classifyChar(ch);
    if (cls !== 'neutral') counts[cls]++;
  }

  let bestLang = fallback;
  let bestCount = 0;
  for (const code of ['ta', 'hi', 'te', 'en']) {
    if (counts[code] > bestCount) {
      bestCount = counts[code];
      bestLang = code;
    }
  }
  return bestLang;
}

/**
 * Split mixed-language text into ordered language runs using Unicode script ranges.
 * Neutral characters (spaces, punctuation, digits) attach naturally to adjacent script runs.
 */
export function segmentTextByLanguage(text, defaultLanguageCode = 'en') {
  const clean = sanitizeForSpeech(text);
  if (!clean) return [];

  const fallbackLang = LANG_MAP[defaultLanguageCode] ? defaultLanguageCode : 'en';
  const rawRuns = [];

  for (const ch of clean) {
    const cls = classifyChar(ch);
    const last = rawRuns[rawRuns.length - 1];
    if (last && last.lang === cls) {
      last.text += ch;
    } else {
      rawRuns.push({ lang: cls, text: ch });
    }
  }

  const assigned = [];
  const pushAssigned = (langCode, piece) => {
    if (!piece) return;
    const prev = assigned[assigned.length - 1];
    if (prev && prev.langCode === langCode) {
      prev.text += piece;
    } else {
      assigned.push({ langCode, text: piece });
    }
  };

  for (let i = 0; i < rawRuns.length; i++) {
    const run = rawRuns[i];
    if (run.lang !== 'neutral') {
      pushAssigned(run.lang, run.text);
      continue;
    }

    const prevRun = i > 0 ? rawRuns[i - 1] : null;
    const nextRun = i + 1 < rawRuns.length ? rawRuns[i + 1] : null;

    if (!prevRun) {
      pushAssigned(nextRun ? nextRun.lang : fallbackLang, run.text);
    } else if (!nextRun) {
      pushAssigned(prevRun.lang, run.text);
    } else if (prevRun.lang === nextRun.lang) {
      pushAssigned(prevRun.lang, run.text);
    } else if (/\d/.test(run.text)) {
      const digitIdx = run.text.search(/\d/);
      const beforeDigit = run.text.slice(0, digitIdx);
      const fromDigit = run.text.slice(digitIdx);
      pushAssigned(prevRun.lang, beforeDigit);
      pushAssigned(nextRun.lang, fromDigit);
    } else {
      pushAssigned(prevRun.lang, run.text);
    }
  }

  return assigned
    .map((seg) => ({
      text: seg.text.trim(),
      langCode: seg.langCode,
      langTag: mapLanguageTag(seg.langCode),
    }))
    .filter((seg) => seg.text.length > 0);
}

export function chunkText(text, maxLen = CHUNK_MAX_CHARS) {
  const clean = sanitizeForSpeech(text);
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean
    .split(/(?<=[.!?αÑñ|])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  let current = '';

  const pushLongSegment = (segment) => {
    const words = segment.split(/\s+/);
    let buf = '';
    for (const w of words) {
      if (!buf) {
        buf = w;
      } else if (buf.length + 1 + w.length <= maxLen) {
        buf += ' ' + w;
      } else {
        chunks.push(buf);
        buf = w;
      }
    }
    if (buf) chunks.push(buf);
  };

  for (const sentence of sentences) {
    if (sentence.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      pushLongSegment(sentence);
    } else if (!current) {
      current = sentence;
    } else if (current.length + 1 + sentence.length <= maxLen) {
      current += ' ' + sentence;
    } else {
      chunks.push(current);
      current = sentence;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function voiceScore(voice, preferredTags = []) {
  let score = 0;
  const vLang = normalizeTag(voice?.lang);
  const name = String(voice?.name || '').toLowerCase();

  const tagIdx = preferredTags.indexOf(vLang);
  if (tagIdx !== -1) {
    score += 10 - tagIdx;
  }
  if (voice?.localService) score += 2;
  if (name.includes('google') || name.includes('microsoft') || name.includes('natural')) {
    score += 3;
  }
  return score;
}

function pickBest(candidates, preferredTags = []) {
  if (!candidates || candidates.length === 0) return null;
  return [...candidates].sort((a, b) => voiceScore(b, preferredTags) - voiceScore(a, preferredTags))[0];
}

export function selectVoice(voices, langTag) {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  const target = normalizeTag(langTag || 'en-IN');
  const primary = target.split('-')[0];

  if (primary === 'en') {
    const preferredEnTags = ['en-in', 'en-us', 'en-gb'];
    const exactEn = voices.filter((v) => {
      const vLang = normalizeTag(v?.lang);
      return vLang === target || vLang === 'en-us' || vLang === 'en-gb';
    });
    if (exactEn.length > 0) return pickBest(exactEn, preferredEnTags);

    const anyEn = voices.filter((v) => {
      const vLang = normalizeTag(v?.lang);
      return vLang === 'en' || vLang.startsWith('en-');
    });
    if (anyEn.length > 0) return pickBest(anyEn, preferredEnTags);
    return null;
  }

  const exact = voices.filter((v) => normalizeTag(v?.lang) === target);
  if (exact.length > 0) return pickBest(exact, [target]);

  const samePrimary = voices.filter((v) => {
    const vLang = normalizeTag(v?.lang);
    return vLang === primary || vLang.startsWith(primary + '-');
  });
  if (samePrimary.length > 0) return pickBest(samePrimary, [target]);

  return null;
}

function findMatchingVoices(voices, langTag) {
  if (!Array.isArray(voices) || voices.length === 0) return [];
  const primary = normalizeTag(langTag || 'en-IN').split('-')[0];
  return voices
    .filter((v) => {
      const vLang = normalizeTag(v?.lang);
      return vLang === primary || vLang.startsWith(primary + '-');
    })
    .map((v) => `${v.name} (${v.lang})`);
}

function getVoicesAsync(timeoutMs = VOICE_LOAD_TIMEOUT_MS) {
  return new Promise((resolve) => {
    try {
      const synth = window.speechSynthesis;
      const initial = synth.getVoices() || [];
      if (initial.length > 0) {
        resolve(initial);
        return;
      }

      let settled = false;
      let timer = null;

      const finish = (list) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        try {
          synth.removeEventListener?.('voiceschanged', onVoicesChanged);
        } catch {
          // Ignore cleanup failure.
        }
        resolve(Array.isArray(list) ? list : []);
      };

      const onVoicesChanged = () => {
        try {
          const loaded = synth.getVoices() || [];
          if (loaded.length > 0) finish(loaded);
        } catch {
          finish([]);
        }
      };

      try {
        synth.addEventListener?.('voiceschanged', onVoicesChanged);
      } catch {
        // Older browsers might not support addEventListener on speechSynthesis.
      }

      timer = setTimeout(() => {
        try {
          finish(synth.getVoices() || []);
        } catch {
          finish([]);
        }
      }, timeoutMs);
    } catch {
      resolve([]);
    }
  });
}

function resolvePending(result) {
  if (pendingResolver) {
    const fn = pendingResolver;
    pendingResolver = null;
    fn(result);
  }
}

export function stopSpeaking() {
  activeToken++;
  activeUtterance = null;
  resolvePending({ spoken: false, reason: 'cancelled' });
  if (!hasSpeechAPI()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speechSynthesis cancel errors.
  }
}

export function isSpeaking() {
  if (!hasSpeechAPI()) return false;
  try {
    return Boolean(activeUtterance || window.speechSynthesis.speaking || window.speechSynthesis.pending);
  } catch {
    return false;
  }
}

export function primeSpeech() {
  if (!hasSpeechAPI()) return false;
  try {
    const utterance = new SpeechSynthesisUtterance(' ');
    utterance.volume = 0;
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function getSpeechSupport(languageCode) {
  if (!hasSpeechAPI()) {
    return { supported: false, hasVoice: false, voiceName: null };
  }
  try {
    const langTag = mapLanguageTag(languageCode);
    const voices = window.speechSynthesis.getVoices() || [];
    const chosen = selectVoice(voices, langTag);
    return {
      supported: true,
      hasVoice: Boolean(chosen),
      voiceName: chosen?.name || null,
    };
  } catch {
    return { supported: false, hasVoice: false, voiceName: null };
  }
}

/**
 * Inspect available browser voices across Tamil, Hindi, Telugu, and English.
 */
export async function getVoiceDiagnostics() {
  if (!hasSpeechAPI()) {
    return {
      supported: false,
      totalVoices: 0,
      languages: {
        en: { tag: 'en-IN', hasVoice: false, selectedVoice: null, matchingVoices: [] },
        ta: { tag: 'ta-IN', hasVoice: false, selectedVoice: null, matchingVoices: [] },
        hi: { tag: 'hi-IN', hasVoice: false, selectedVoice: null, matchingVoices: [] },
        te: { tag: 'te-IN', hasVoice: false, selectedVoice: null, matchingVoices: [] },
      },
      missingLanguages: ['en', 'ta', 'hi', 'te'],
      allVoices: [],
    };
  }

  const voices = await getVoicesAsync();
  const languages = {};
  const missingLanguages = [];

  for (const code of ['en', 'ta', 'hi', 'te']) {
    const tag = mapLanguageTag(code);
    const chosen = selectVoice(voices, tag);
    const matchingVoices = findMatchingVoices(voices, tag);
    const hasVoice = Boolean(chosen);
    if (!hasVoice) missingLanguages.push(code);
    languages[code] = {
      tag,
      hasVoice,
      selectedVoice: chosen?.name || null,
      matchingVoices,
    };
  }

  return {
    supported: true,
    totalVoices: voices.length,
    languages,
    missingLanguages,
    allVoices: voices.map((v) => ({
      name: v.name,
      lang: v.lang,
      localService: Boolean(v.localService),
    })),
  };
}

export function getLastSpeechDiagnostics() {
  return lastDiagnostics;
}

function speakChunk(chunk, langTag, voice, token) {
  return new Promise((resolve) => {
    if (token !== activeToken || !hasSpeechAPI()) {
      resolve({ spoken: false, reason: 'cancelled' });
      return;
    }

    try {
      const synth = window.speechSynthesis;
      if (synth.paused) {
        try {
          synth.resume();
        } catch {
          // Ignore resume errors on browsers without paused state.
        }
      }

      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = voice?.lang || langTag;
      if (voice) utterance.voice = voice;

      // Pin utterance so Chrome doesn't GC it before onend fires.
      activeUtterance = utterance;

      let done = false;
      let watchdogTimer = null;
      let resumeInterval = null;

      const settle = (result) => {
        if (done) return;
        done = true;
        if (watchdogTimer) clearTimeout(watchdogTimer);
        if (resumeInterval) clearInterval(resumeInterval);
        if (activeUtterance === utterance) {
          activeUtterance = null;
        }
        utterance.onend = null;
        utterance.onerror = null;
        resolve(result);
      };

      // Watchdog timeout to prevent speech hanging if browser onend fails
      const maxMs = Math.max(4000, Math.min(20000, chunk.length * 150 + 3000));
      watchdogTimer = setTimeout(() => {
        settle({ spoken: true, reason: 'timeout' });
      }, maxMs);

      // Chrome speech pause-prevention ticker
      resumeInterval = setInterval(() => {
        try {
          if (synth.paused) synth.resume();
        } catch {
          // Ignore
        }
      }, 1500);

      utterance.onend = () => {
        if (token !== activeToken) {
          settle({ spoken: false, reason: 'cancelled' });
        } else {
          settle({ spoken: true });
        }
      };

      utterance.onerror = (evt) => {
        const errType = evt?.error || '';
        if (token !== activeToken || errType === 'canceled' || errType === 'interrupted') {
          settle({ spoken: false, reason: 'cancelled' });
        } else {
          settle({ spoken: false, reason: 'error', error: errType });
        }
      };

      synth.speak(utterance);
    } catch {
      resolve({ spoken: false, reason: 'error' });
    }
  });
}

function isSameVoice(prevItem, nextItem) {
  if (!prevItem || !nextItem) return false;
  if (prevItem.voice && nextItem.voice) {
    return (
      prevItem.voice.name === nextItem.voice.name &&
      normalizeTag(prevItem.voice.lang) === normalizeTag(nextItem.voice.lang)
    );
  }
  return prevItem.langTag === nextItem.langTag;
}

/**
 * Speak text aloud in the requested language, automatically splitting mixed-language
 * segments by Unicode script and selecting the matching voice per segment.
 * Always resolves (never rejects) with { spoken, reason?, partial?, missingLanguages?, warnings? }.
 */
export async function speak(text, languageCode = 'en') {
  const cleanText = sanitizeForSpeech(text);
  if (!cleanText) {
    return { spoken: false, reason: 'error' };
  }

  if (!hasSpeechAPI()) {
    lastDiagnostics = {
      originalText: cleanText,
      segments: [],
      spokenSegments: [],
      skippedSegments: [],
      missingLanguages: [LANG_MAP[languageCode] ? languageCode : 'en'],
      warnings: ['Browser speechSynthesis API is not supported in this environment.'],
    };
    return { spoken: false, reason: 'unsupported' };
  }

  stopSpeaking();
  const token = ++activeToken;

  return new Promise((resolve) => {
    pendingResolver = resolve;

    const finish = (result) => {
      if (pendingResolver === resolve) {
        pendingResolver = null;
      }
      resolve(result);
    };

    setTimeout(async () => {
      if (token !== activeToken) {
        finish({ spoken: false, reason: 'cancelled' });
        return;
      }

      await waitForSpeechDrain();
      if (token !== activeToken) {
        finish({ spoken: false, reason: 'cancelled' });
        return;
      }

      const voices = await getVoicesAsync();
      if (token !== activeToken) {
        finish({ spoken: false, reason: 'cancelled' });
        return;
      }

      const segments = segmentTextByLanguage(cleanText, languageCode);
      const speakQueue = [];
      const spokenSegments = [];
      const skippedSegments = [];
      const missingSet = new Set();
      const warnings = [];

      for (const seg of segments) {
        const chosenVoice = selectVoice(voices, seg.langTag);

        // When voices are loaded but no voice matches this segment's language,
        // avoid passing it to a wrong-language voice that would silently skip it.
        if (voices.length > 0 && !chosenVoice && (seg.langCode !== 'en' || segments.length > 0)) {
          missingSet.add(seg.langCode);
          skippedSegments.push({ ...seg, reason: 'no-voice' });
          const label = LANGUAGE_LABELS[seg.langCode] || seg.langCode;
          warnings.push(
            `No installed browser voice for ${label} (${seg.langTag}). Original text preserved: "${seg.text}"`
          );
          continue;
        }

        spokenSegments.push({
          ...seg,
          voiceName: chosenVoice?.name || null,
          voiceLang: chosenVoice?.lang || seg.langTag,
        });

        const subChunks = chunkText(seg.text);
        for (const chunk of subChunks) {
          speakQueue.push({
            chunk,
            langTag: seg.langTag,
            langCode: seg.langCode,
            voice: chosenVoice,
          });
        }
      }

      const missingLanguages = Array.from(missingSet);
      lastDiagnostics = {
        originalText: cleanText,
        segments,
        spokenSegments,
        skippedSegments,
        missingLanguages,
        warnings,
      };

      if (warnings.length > 0) {
        console.warn('[speak] Missing voice warning:', warnings.join(' | '));
      }

      if (speakQueue.length === 0) {
        finish({ spoken: false, reason: 'no-voice' });
        return;
      }

      let prevItem = null;
      for (const item of speakQueue) {
        if (token !== activeToken) {
          finish({ spoken: false, reason: 'cancelled' });
          return;
        }

        // Yield outside the previous utterance's onend callback; wait longer when switching voices
        // so Chrome on Windows cleanly transitions between English and Tamil/Indian SAPI/OneCore voices.
        if (prevItem) {
          const delayMs = isSameVoice(prevItem, item) ? CHUNK_GAP_MS : VOICE_SWITCH_DELAY_MS;
          await waitForSpeechDrain();
          await sleep(delayMs);
          if (token !== activeToken) {
            finish({ spoken: false, reason: 'cancelled' });
            return;
          }
        }

        let chunkResult = await speakChunk(item.chunk, item.langTag, item.voice, token);

        // Retry once on transient Chrome voice-switch error before giving up on a chunk.
        if (!chunkResult.spoken && chunkResult.reason === 'error' && token === activeToken) {
          await sleep(VOICE_SWITCH_DELAY_MS);
          if (token !== activeToken) {
            finish({ spoken: false, reason: 'cancelled' });
            return;
          }
          chunkResult = await speakChunk(item.chunk, item.langTag, item.voice, token);
        }

        if (!chunkResult.spoken) {
          finish({ spoken: false, reason: chunkResult.reason });
          return;
        }

        prevItem = item;
      }

      if (skippedSegments.length > 0) {
        finish({
          spoken: true,
          partial: true,
          missingLanguages,
          warnings,
          originalText: cleanText,
        });
        return;
      }

      finish({ spoken: true });
    }, CANCEL_SETTLE_MS);
  });
}
