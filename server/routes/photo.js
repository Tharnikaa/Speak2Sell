import express from 'express';

const router = express.Router();

const FALLBACK_TIPS = {
  ta: {
    good: 'படம் நன்றாக உள்ளது, புகைப்படம் எடுக்கவும்!',
    retry: 'வெளிச்சம் அதிகமாக இருக்கும் இடத்திற்கு செல்லவும்.',
  },
  hi: {
    good: 'फोटो बहुत अच्छी है, अब फोटो ले लें!',
    retry: 'थोड़ी और रोशनी में फोटो लें।',
  },
  te: {
    good: 'ఫోటో బాగుంది, ఇప్పుడే తీయండి!',
    retry: 'కాస్త వెలుతురు ఉన్న చోటుకు వెళ్ళండి.',
  },
  en: {
    good: 'Perfect, take it!',
    retry: 'Move near a window for better light.',
  },
};

/**
 * Dynamically imports Person 1's shared server/gemini.js helper.
 * Falls back to direct @google/genai usage if server/gemini.js isn't created yet.
 */
async function callGeminiJSON({ systemInstruction, userParts, schemaHint }) {
  try {
    const geminiModule = await import('../gemini.js');
    if (typeof geminiModule.generateJSON === 'function') {
      return await geminiModule.generateJSON({ systemInstruction, userParts, schemaHint });
    }
  } catch (err) {
    // Person 1's gemini.js may not exist yet; use direct SDK fallback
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
  const { imageBase64, language = 'en', productName = 'homemade product' } = req.body || {};
  const lang = ['ta', 'hi', 'te', 'en'].includes(language) ? language : 'en';

  const parsedImage = parseBase64Image(imageBase64);
  if (!parsedImage || !parsedImage.data) {
    return res.status(400).json({
      tip: FALLBACK_TIPS[lang].retry,
      isGood: false,
      issues: ['missing_image'],
    });
  }

  const systemInstruction = `You are a friendly product photography coach for a first-time seller in India photographing '${productName}' with a phone. Look at the image and give ONE short, specific tip in the language '${lang}' (ta=Tamil, hi=Hindi, te=Telugu, en=English), simple words, max 15 words. Check in this order: lighting (too dark/harsh shadow -> 'increase the light' or 'move near a window for sunlight'), background (cluttered -> 'try a plain or grassy background'), product visibility and framing (too far/cut off), label visibility ('turn the label towards the camera'), focus/blur. If the photo is already good, say so and set isGood=true. Return JSON only: {"tip": string, "isGood": boolean, "issues": string[]}. Do not praise a bad photo.`;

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
          : FALLBACK_TIPS[lang].retry;
    const issues = Array.isArray(result?.issues) ? result.issues : [];

    return res.json({ tip, isGood, issues });
  } catch (error) {
    console.error('[/api/photo/tip] Error:', error.message);
    return res.json({
      tip: FALLBACK_TIPS[lang].retry,
      isGood: false,
      issues: ['ai_unavailable'],
    });
  }
}

// Support both POST /api/photo/tip (when router mounted at /api/photo)
// and POST /api/photo (if called at root of router)
router.post('/tip', handlePhotoTip);
router.post('/', handlePhotoTip);

export default router;
