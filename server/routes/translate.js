import express from 'express';
import { generateText as defaultGenerateText } from '../gemini.js';

const ALLOWED_LANGUAGES = ['ta', 'hi', 'te', 'en'];

const TARGET_LANGUAGE_LABELS = {
  ta: 'Tamil (Tamil script only, never romanized)',
  hi: 'Hindi (Devanagari script only, never romanized)',
  te: 'Telugu (Telugu script only, never romanized)',
  en: 'simple Indian English',
};

// Flagged for native-speaker review.
const ERROR_MESSAGES = {
  ta: {
    invalid: 'மொழிபெயர்க்க சரியான உரை மற்றும் மொழியைத் தேர்ந்தெடுக்கவும்.',
    unreliable: 'எண்களைச் சரியாக மொழிபெயர்க்க முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.',
    unavailable: 'மொழிபெயர்ப்பு இப்போது கிடைக்கவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.',
  },
  hi: {
    invalid: 'अनुवाद के लिए सही टेक्स्ट और भाषा चुनें।',
    unreliable: 'संख्याओं का सही अनुवाद नहीं हो पाया। कृपया फिर से कोशिश कीजिए।',
    unavailable: 'अभी अनुवाद उपलब्ध नहीं है। कृपया थोड़ी देर बाद फिर कोशिश कीजिए।',
  },
  te: {
    invalid: 'అనువదించడానికి సరైన పాఠ్యం మరియు భాషను ఎంచుకోండి.',
    unreliable: 'సంఖ్యలను సరిగ్గా అనువదించలేకపోయాము. దయచేసి మళ్ళీ ప్రయత్నించండి.',
    unavailable: 'ప్రస్తుతం అనువాదం అందుబాటులో లేదు. దయచేసి కాసేపటి తర్వాత మళ్ళీ ప్రయత్నించండి.',
  },
  en: {
    invalid: 'Please provide text and a supported target language (ta, hi, te, or en).',
    unreliable: 'Could not verify the numbers in the translation. Please try again.',
    unavailable: 'Translation is unavailable right now. Please try again in a moment.',
  },
};

function getErrorMessage(language, key) {
  const lang = ALLOWED_LANGUAGES.includes(language) ? language : 'en';
  return ERROR_MESSAGES[lang]?.[key] || ERROR_MESSAGES.en[key];
}

export function validateTranslateBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, text: '', targetLanguage: 'en' };
  }
  const targetLanguage = ALLOWED_LANGUAGES.includes(body.targetLanguage)
    ? body.targetLanguage
    : null;
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 2000) : '';

  if (!text || !targetLanguage) {
    return { valid: false, text, targetLanguage: targetLanguage || 'en' };
  }
  return { valid: true, text, targetLanguage };
}

export function extractDigitSequences(text) {
  if (typeof text !== 'string' || !text) return [];
  const normalized = text.replace(/(\d),(?=\d)/g, '$1');
  return normalized.match(/\d+/g) || [];
}

export function digitsPreserved(sourceText, translatedText) {
  const sourceDigits = extractDigitSequences(sourceText);
  if (sourceDigits.length === 0) return true;
  const normalizedOut = String(translatedText || '').replace(/(\d),(?=\d)/g, '$1');

  // Verify each digit sequence from source appears in the output (tracking counts).
  let searchFrom = 0;
  for (const seq of sourceDigits) {
    const idx = normalizedOut.indexOf(seq, searchFrom);
    if (idx !== -1) {
      searchFrom = idx + seq.length;
    } else if (!normalizedOut.includes(seq)) {
      return false;
    }
  }
  return true;
}

export function cleanTranslation(raw) {
  if (typeof raw !== 'string') return '';
  let text = raw.trim();
  text = text
    .replace(/^```(?:\w+)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("'") && text.endsWith("'"))
  ) {
    text = text.slice(1, -1).trim();
  }
  return text;
}

function buildTranslateInstruction(targetLanguage, strictDigits = []) {
  const label = TARGET_LANGUAGE_LABELS[targetLanguage] || TARGET_LANGUAGE_LABELS.en;
  const parts = [
    `Translate the user's product text faithfully into ${label}.`,
    'Preserve exact meaning, product names, place names, prices, quantities, units, and Western digits (0-9) without changing or converting any numbers.',
    'Keep relevant local or untranslatable expressions intact.',
    'Do not add, remove, or embellish facts, claims, or marketing language.',
    'Output ONLY the translation text with no quotes, notes, markdown, or explanations.',
  ];
  if (strictDigits.length > 0) {
    parts.push(
      `CRITICAL: You MUST include every exact Western digit sequence from the input unchanged: ${strictDigits.join(', ')}.`
    );
  }
  return parts.join(' ');
}

export function createTranslateRouter({ generateText = defaultGenerateText } = {}) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const { valid, text, targetLanguage } = validateTranslateBody(req.body);
    if (!valid) {
      return res.status(400).json({
        error: 'invalid_request',
        message: getErrorMessage(targetLanguage, 'invalid'),
      });
    }

    try {
      const sourceDigits = extractDigitSequences(text);
      const firstRaw = await generateText({
        systemInstruction: buildTranslateInstruction(targetLanguage),
        userParts: [{ text }],
      });
      let translated = cleanTranslation(firstRaw);

      if (!translated || !digitsPreserved(text, translated)) {
        const retryRaw = await generateText({
          systemInstruction: buildTranslateInstruction(targetLanguage, sourceDigits),
          userParts: [{ text }],
        });
        translated = cleanTranslation(retryRaw);
      }

      if (!translated || !digitsPreserved(text, translated)) {
        return res.status(502).json({
          error: 'translation_unreliable',
          message: getErrorMessage(targetLanguage, 'unreliable'),
        });
      }

      return res.status(200).json({ text: translated });
    } catch (err) {
      const code = err?.code || 'INTERNAL_ERROR';
      console.error('[translate]', code, err?.message || 'Unknown error');
      const status = code === 'NO_API_KEY' ? 500 : code === 'RATE_LIMIT' || code === 'TIMEOUT' ? 503 : 502;
      return res.status(status).json({
        error: code,
        message: getErrorMessage(targetLanguage, 'unavailable'),
      });
    }
  });

  return router;
}

const router = createTranslateRouter();
export default router;
