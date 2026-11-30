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
    face_detected: 'உங்கள் முகத்திற்கு பதிலாக தயாரிப்பை கேமராவில் காட்டவும்.',
  },
  hi: {
    good: 'फोटो बहुत अच्छी और साफ है, अब फोटो ले लें!',
    retry: 'थोड़ी और रोशनी में फोटो लें।',
    too_dark: 'रोशनी कम है। खिड़की के पास या अच्छी रोशनी में फोटो लें।',
    too_bright: 'रोशनी बहुत तेज है। सीधी चमक से थोड़ा हटकर फोटो लें।',
    blurry: 'फोटो धुंधली है। फोन को सीधा और स्थिर पकड़कर फोटो लें।',
    low_contrast: 'उत्पाद साफ नहीं दिख रहा। पीछे सादा बैकग्राउंड रखें।',
    framing: 'उत्पाद को कैमरे के बीच में थोड़ा पास रखें।',
    face_detected: 'कृपया अपना चेहरा नहीं, उत्पाद को कैमरे के सामने रखें।',
  },
  te: {
    good: 'ఫోటో చాలా బాగుంది, ఇప్పుడే తీయండి!',
    retry: 'కాస్త వెలుతురు ఉన్న చోటుకు వెళ్ళండి.',
    too_dark: 'వెలుతురు తక్కువగా ఉంది. కిటికీ దగ్గర లేదా మంచి లైటింగ్‌లో తీయండి.',
    too_bright: 'వెలుతురు ఎక్కువగా ఉంది. నేరుగా పడే మెరుపును తగ్గించండి.',
    blurry: 'ఫోటో మసకగా ఉంది. ఫోన్‌ను కదలకుండా పట్టుకుని తీయండి.',
    low_contrast: 'ఉత్పత్తి స్పష్టంగా కనిపించడం లేదు. సాధారణ బ్యాక్‌గ్రౌండ్‌లో ఉంచండి.',
    framing: 'ఉత్పత్తిని కెమెరా మధ్యలో స్పష్టంగా కనిపించేలా ఉంచండి.',
    face_detected: 'దయచేసి ముఖం కాకుండా ఉత్పత్తిని కెమెరా ముందు ఉంచండి.',
  },
  en: {
    good: 'Great lighting and clear focus — this photo looks ready!',
    retry: 'Move near a window for better light.',
    too_dark: 'Photo is too dark. Move near a window or turn on more light.',
    too_bright: 'Too much glare. Tilt the camera slightly to reduce bright reflection.',
    blurry: 'Image looks a bit blurry. Hold your phone steady and tap to focus.',
    low_contrast: 'Product blends into the background. Place it on a plain contrasting surface.',
    framing: 'Center the product so it fills most of the frame clearly.',
    face_detected: 'Please point the camera at your product, not your face.',
  },
};

const ISSUE_LABELS = {
  too_dark: 'Low lighting',
  too_bright: 'Overexposed / glare',
  blurry: 'Slightly blurry',
  low_contrast: 'Low contrast background',
  framing: 'Center product in frame',
  face_detected: 'Face detected (point at product)',
};

/**
 * Evaluates client-side canvas metrics to produce a deterministic, accurate
 * review fallback (and guard against false-negative AI fallbacks).
 */
function buildDeterministicReview(clientMetrics, lang = 'en') {
  const tips = FALLBACK_TIPS[lang] || FALLBACK_TIPS.en;
  if (!clientMetrics || typeof clientMetrics !== 'object') {
    return {
      tip: tips.retry,
      isGood: false,
      issues: ['lighting'],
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
    issues.push(ISSUE_LABELS.too_dark);
    checks.lighting = 'bad';
    primaryKey = 'too_dark';
  } else if (brightness > 235) {
    issues.push(ISSUE_LABELS.too_bright);
    checks.lighting = 'bad';
    primaryKey = 'too_bright';
  }

  if (sharpness < 7) {
    issues.push(ISSUE_LABELS.blurry);
    checks.sharpness = 'bad';
    if (!primaryKey) primaryKey = 'blurry';
  }

  if (contrast < 18) {
    issues.push(ISSUE_LABELS.low_contrast);
    checks.framing = 'bad';
    if (!primaryKey) primaryKey = 'low_contrast';
  } else if (centerScore < 0.55) {
    issues.push(ISSUE_LABELS.framing);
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
  const model = process.env.GEMINI_MODEL || process.env.GEMINI_MDEL || 'gemini-3.5-flash-lite';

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

  const systemInstruction = `You are an AI product photography assistant for Speak_2_Sell in India helping a seller take a photo of their product: '${productName}'.
Analyze the image and respond in JSON only:
{"tip": string, "isGood": boolean, "isProduct": boolean, "issues": string[], "checks": {"lighting": "ok"|"warn"|"bad", "sharpness": "ok"|"warn"|"bad", "framing": "ok"|"warn"|"bad"}}

MANDATORY SUBJECT VALIDATION RULES:
1. FACE / PERSON / NON-PRODUCT CHECK:
   - Does this photo show a human face, selfie, person, body part, ceiling, bare wall, or an empty room without the product ('${productName}')?
   - If a human face, selfie, or person is the main subject in the photo:
     - You MUST set isGood: false
     - You MUST set isProduct: false
     - Set checks: {"lighting": "ok", "sharpness": "ok", "framing": "bad"}
     - Set issues: ["face_detected"]
     - Set tip: In language '${lang}', say: "Please point the camera at your product (${productName}), not your face." (Tamil: "தயவுசெய்து உங்கள் முகத்திற்கு பதிலாக ${productName} பொருளைக் காட்டுங்கள்.", Hindi: "कृपया अपना चेहरा नहीं, ${productName} को कैमरे के सामने रखें।", Telugu: "దయచేసి మీ ముఖం కాకుండా ${productName} ను కెమెరా ముందు ఉంచండి.")
     - Do NOT approve a human face as a valid product photo.
   - If no product is visible at all (empty wall, floor, blur):
     - You MUST set isGood: false
     - You MUST set isProduct: false
     - Set issues: ["no_product"]
     - Set tip: In language '${lang}', tell them to place '${productName}' clearly in the camera.
2. PRODUCT QUALITY (ONLY if the actual product '${productName}' or goods for sale are shown):
   - Set isProduct: true
   - If lighting and focus are acceptable for selling online, set isGood: true, issues: [], checks: {"lighting": "ok", "sharpness": "ok", "framing": "ok"}, tip: Encourage them to use this photo.
   - If too dark or blurry, set isGood: false and advise how to fix it.
Language: '${lang}' (ta=Tamil, hi=Hindi, te=Telugu, en=English). Short tip, max 15 words.`;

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
          text: `Evaluate this product photo for '${productName}' and respond in language '${lang}' with JSON {tip, isGood, isProduct, issues, checks}.`,
        },
      ],
    });

    const issueList = Array.isArray(result?.issues) ? result.issues.map((i) => String(i).toLowerCase()) : [];
    // Require explicit confirmation that the product (not a face/person) is shown.
    const isProduct =
      result?.isProduct === true &&
      !issueList.some((i) => i.includes('face') || i.includes('person') || i.includes('no_product'));
    const isGood = Boolean(result?.isGood) && isProduct;
    const tip =
      !isProduct && issueList.some((i) => i.includes('face') || i.includes('person'))
        ? FALLBACK_TIPS[lang].face_detected
        : typeof result?.tip === 'string' && result.tip.trim()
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
      : result?.checks && typeof result.checks === 'object'
        ? result.checks
        : deterministic.checks;

    return res.json({ tip, isGood, issues, checks });
  } catch (error) {
    console.error('[/api/photo/tip] Error, using deterministic image review:', error.message);
    // Without AI we cannot verify the subject, so never approve.
    return res.json({
      ...deterministic,
      isGood: false,
      tip: deterministic.isGood
        ? 'Could not verify the product right now. Make sure your product is clearly in frame.'
        : deterministic.tip,
    });
  }
}

// Support both POST /api/photo/tip (when router mounted at /api/photo)
// and POST /api/photo (if called at root of router)
router.post('/tip', handlePhotoTip);
router.post('/', handlePhotoTip);

export default router;
