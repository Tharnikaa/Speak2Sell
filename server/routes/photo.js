import express from 'express';

const router = express.Router();

const FALLBACK_TIPS = {
  ta: {
    good: 'படம் மிக அருமையாக உள்ளது, இதைப் பயன்படுத்தலாம்!',
    retry: 'வெளிச்சம் அதிகமாக இருக்கும் இடத்திற்கு செல்லவும்.',
    too_dark: 'வெளிச்சம் குறைவாக உள்ளது. ஜன்னல் அருகே அல்லது நல்ல வெளிச்சத்தில் படம் எடுக்கவும்.',
    too_bright: 'வெளிச்சம் அதிகமாக உள்ளது. நேரடி வெளிச்சத்தை சற்று குறைக்கவும்.',
    blurry: 'படம் மங்கலாக உள்ளது. போனை அசைக்காமல் பிடித்து மீண்டும் எடுக்கவும்.',
    low_contrast: 'பொருள் தெளிவாகத் தெரியவில்லை. எளிய பின்னணியில் பொருளை வைக்கவும்.',
    framing: 'பொருளை கேமராவின் நடுவில் தெளிவாகத் தெரியும்படி வைக்கவும்.',
  },
  hi: {
    good: 'फोटो बहुत अच्छी और साफ है, अब फोटो ले लें!',
    retry: 'थोड़ी और रोशनी में फोटो लें।',
    too_dark: 'रोशनी कम है। खिड़की के पास या अच्छी रोशनी में फोटो लें।',
    too_bright: 'रोशनी बहुत तेज है। सीधी चमक से थोड़ा हटकर फोटो लें।',
    blurry: 'फोटो धुंधली है। फोन को सीधा और स्थिर पकड़कर फोटो लें।',
    low_contrast: 'उत्पाद साफ नहीं दिख रहा। पीछे सादा बैकग्राउंड रखें।',
    framing: 'उत्पाद को कैमरे के बीच में थोड़ा पास रखें।',
  },
  te: {
    good: 'ఫోటో చాలా బాగుంది, ఇప్పుడే తీయండి!',
    retry: 'కాస్త వెలుతురు ఉన్న చోటుకు వెళ్ళండి.',
    too_dark: 'వెలుతురు తక్కువగా ఉంది. కిటికీ దగ్గర లేదా మంచి లైటింగ్‌లో తీయండి.',
    too_bright: 'వెలుతురు ఎక్కువగా ఉంది. నేరుగా పడే మెరుపును తగ్గించండి.',
    blurry: 'ఫోటో మసకగా ఉంది. ఫోన్‌ను కదలకుండా పట్టుకుని తీయండి.',
    low_contrast: 'ఉత్పత్తి స్పష్టంగా కనిపించడం లేదు. సాధారణ బ్యాక్‌గ్రౌండ్‌లో ఉంచండి.',
    framing: 'ఉత్పత్తిని కెమెరా మధ్యలో స్పష్టంగా కనిపించేలా ఉంచండి.',
  },
  en: {
    good: 'Great lighting and clear focus — this photo looks ready!',
    retry: 'Move near a window for better light.',
    too_dark: 'Photo is too dark. Move near a window or turn on more light.',
    too_bright: 'Too much glare. Tilt the camera slightly to reduce bright reflection.',
    blurry: 'Image looks a bit blurry. Hold your phone steady and tap to focus.',
    low_contrast: 'Product blends into the background. Place it on a plain contrasting surface.',
    framing: 'Center the product so it fills most of the frame clearly.',
  },
};

const ISSUE_LABELS_BY_LANG = {
  en: {
    too_dark: 'Low lighting',
    too_bright: 'Overexposed / glare',
    blurry: 'Slightly blurry',
    low_contrast: 'Low contrast background',
    framing: 'Center product in frame',
  },
  ta: {
    too_dark: 'வெளிச்சம் குறைவு',
    too_bright: 'அதிக வெளிச்சம் / பளபளப்பு',
    blurry: 'சற்று மங்கலாக உள்ளது',
    low_contrast: 'பின்னணி தெளிவில்லை',
    framing: 'பொருளை நடுவில் வைக்கவும்',
  },
  hi: {
    too_dark: 'कम रोशनी',
    too_bright: 'तेज़ चमक / ग्लेयर',
    blurry: 'हल्का धुंधला',
    low_contrast: 'कम कंट्रास्ट बैकग्राउंड',
    framing: 'उत्पाद को बीच में रखें',
  },
  te: {
    too_dark: 'తక్కువ వెలుతురు',
    too_bright: 'ఎక్కువ మెరుపు',
    blurry: 'కొంచెం మసకగా ఉంది',
    low_contrast: 'బ్యాక్‌గ్రౌండ్ స్పష్టంగా లేదు',
    framing: 'ఉత్పత్తిని మధ్యలో ఉంచండి',
  },
};

/**
 * Evaluates client-side canvas metrics to produce a deterministic, accurate
 * review fallback (and guard against false-negative AI fallbacks).
 */
function buildDeterministicReview(clientMetrics, lang = 'en') {
  const tips = FALLBACK_TIPS[lang] || FALLBACK_TIPS.en;
  const issueLabels = ISSUE_LABELS_BY_LANG[lang] || ISSUE_LABELS_BY_LANG.en;
  if (!clientMetrics || typeof clientMetrics !== 'object') {
    return {
      tip: tips.retry,
      isGood: false,
      issues: [issueLabels.too_dark],
      checks: { lighting: 'warn', sharpness: 'ok', framing: 'ok' },
    };
  }

  const {
    brightness = 120,
    contrast = 40,
    sharpness = 20,
    centerScore = 1,
  } = clientMetrics;

  const issues = [];
  const checks = {
    lighting: 'ok',
    sharpness: 'ok',
    framing: 'ok',
  };
  let primaryKey = null;

  if (brightness < 55) {
    issues.push(issueLabels.too_dark);
    checks.lighting = 'bad';
    primaryKey = 'too_dark';
  } else if (brightness > 235) {
    issues.push(issueLabels.too_bright);
    checks.lighting = 'bad';
    primaryKey = 'too_bright';
  }

  if (sharpness < 7) {
    issues.push(issueLabels.blurry);
    checks.sharpness = 'bad';
    if (!primaryKey) primaryKey = 'blurry';
  }

  if (contrast < 18) {
    issues.push(issueLabels.low_contrast);
    checks.framing = 'bad';
    if (!primaryKey) primaryKey = 'low_contrast';
  } else if (centerScore < 0.55) {
    issues.push(issueLabels.framing);
    checks.framing = 'warn';
    if (!primaryKey) primaryKey = 'framing';
  }

  const isGood = issues.length === 0;
  const tip = isGood ? tips.good : tips[primaryKey] || tips.retry;

  return {
    tip,
    isGood,
    issues,
    checks,
  };
}

/**
 * Dynamically imports Person 1's shared server/gemini.js helper.
 * Falls back to direct @google/genai usage ONLY if server/gemini.js isn't present.
 */
async function callGeminiJSON({ systemInstruction, userParts, schemaHint }) {
  let geminiModule = null;
  try {
    geminiModule = await import('../gemini.js');
  } catch (err) {
    geminiModule = null;
  }

  if (geminiModule && typeof geminiModule.generateJSON === 'function') {
    return await geminiModule.generateJSON({ systemInstruction, userParts, schemaHint });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set');
  }

  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  const contents = [{ role: 'user', parts: userParts }];
  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
    },
  });

  const rawText = typeof response.text === 'function' ? response.text() : response.text;
  return JSON.parse(rawText);
}

/**
 * Strips data URL prefix (e.g. "data:image/jpeg;base64,") and extracts mimeType + raw base64
 */
function parseBase64Image(imageBase64) {
  if (!imageBase64 || typeof imageBase64 !== 'string') {
    return null;
  }
  const trimmed = imageBase64.trim();
  const match = trimmed.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) {
    return {
      mimeType: match[1],
      data: match[2],
    };
  }
  return {
    mimeType: 'image/jpeg',
    data: trimmed.replace(/^data:.*;base64,/, ''),
  };
}

async function handlePhotoTip(req, res) {
  const {
    imageBase64,
    language = 'en',
    productName = 'homemade product',
    clientMetrics = null,
  } = req.body || {};
  const lang = ['ta', 'hi', 'te', 'en'].includes(language) ? language : 'en';

  const parsedImage = parseBase64Image(imageBase64);
  if (!parsedImage || !parsedImage.data) {
    return res.status(400).json({
      tip: FALLBACK_TIPS[lang].retry,
      isGood: false,
      issues: ['missing_image'],
      checks: { lighting: 'bad', sharpness: 'warn', framing: 'warn' },
    });
  }

  const deterministic = buildDeterministicReview(clientMetrics, lang);

  // Fast-path for severely dark or severely blurry frames to save API quota & give instant feedback
  if (
    clientMetrics &&
    (clientMetrics.brightness < 42 || clientMetrics.sharpness < 4.5)
  ) {
    return res.json(deterministic);
  }

  const metricsContext = clientMetrics
    ? `Measured frame stats: brightness=${Math.round(clientMetrics.brightness)}/255 (good is 55-235), contrast=${Math.round(clientMetrics.contrast)} (good is >=18), sharpness=${Number(clientMetrics.sharpness).toFixed(1)} (good is >=7).`
    : '';

  const systemInstruction = `You are a friendly product photography coach for a first-time seller in India photographing '${productName}' with a phone. Look at the image and give ONE short, specific tip in the language '${lang}' (ta=Tamil, hi=Hindi, te=Telugu, en=English), simple words, max 15 words.
${metricsContext}
Check in this order:
1. Lighting (only flag if genuinely dark or harsh glare)
2. Background & framing (product clearly visible and centered)
3. Focus/blur (product sharp enough to see)
If the product is clearly visible with decent lighting and focus, set isGood=true and encourage the seller to take/use the photo.
Return JSON only: {"tip": string, "isGood": boolean, "issues": string[]}.`;

  try {
    const result = await callGeminiJSON({
      systemInstruction,
      userParts: [
        {
          inlineData: {
            mimeType: parsedImage.mimeType,
            data: parsedImage.data,
          },
        },
        {
          text: `Evaluate this product photo for '${productName}' and respond in language '${lang}' with JSON {tip, isGood, issues}.`,
        },
      ],
    });

    const isGood = Boolean(result?.isGood);
    const tip =
      typeof result?.tip === 'string' && result.tip.trim()
        ? result.tip.trim()
        : isGood
          ? FALLBACK_TIPS[lang].good
          : deterministic.tip;
    const rawIssues = Array.isArray(result?.issues)
      ? result.issues.filter((i) => typeof i === 'string' && i.trim())
      : [];
    const issues = isGood ? [] : rawIssues.length > 0 ? rawIssues : deterministic.issues;

    const checks = isGood
      ? { lighting: 'ok', sharpness: 'ok', framing: 'ok' }
      : deterministic.checks;

    return res.json({ tip, isGood, issues, checks });
  } catch (error) {
    console.error('[/api/photo/tip] Error, using deterministic image review:', error.message);
    return res.json(deterministic);
  }
}

// Support both POST /api/photo/tip (when router mounted at /api/photo)
// and POST /api/photo (if called at root of router)
router.post('/tip', handlePhotoTip);
router.post('/', handlePhotoTip);

export default router;
