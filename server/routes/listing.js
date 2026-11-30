import express from 'express';

const router = express.Router();

/**
 * Dynamically imports Person 1's shared server/gemini.js helper.
 * Falls back to direct @google/genai usage if server/gemini.js isn't created yet.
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
 * Deterministic fallback listing builder using ONLY facts from productCard
 * (used if GEMINI_API_KEY is missing or network fails during demo).
 */
function buildFallbackListing(productCard, language, marketplace) {
  const name = productCard?.name || 'Homemade Product';
  const rawQty = Number(productCard?.quantity);
  const quantity = Number.isFinite(rawQty) && rawQty > 0 ? rawQty : 1;
  const unit = String(productCard?.unit || 'kg').trim() || 'kg';
  const price = Number(productCard?.price) || 80;
  const currency = productCard?.currency || 'INR';
  const category = productCard?.category || 'Homemade Goods';
  const location = productCard?.location || '';
  const ingredients = Array.isArray(productCard?.ingredients)
    ? productCard.ingredients.filter(Boolean)
    : [];

  const qtyText = `${quantity} ${unit}`.trim();
  const title = `${name} (${qtyText})`;

  const bullets = [
    `Product: ${name}`,
    `Net Quantity: ${qtyText}`,
    ingredients.length > 0 ? `Ingredients: ${ingredients.join(', ')}` : `Category: ${category}`,
    ...(location ? [`Made in: ${location}`] : []),
  ];

  const descriptionParts = [
    `${name} available in a ${qtyText} pack.`,
    ingredients.length > 0 ? `Made with ${ingredients.join(', ')}.` : '',
    location ? `Prepared in ${location}.` : '',
  ].filter(Boolean);

  const slugTag = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 20);

  const hashtags = [
    slugTag ? `#${slugTag}` : '#homemade',
    '#homemade',
    '#localbusiness',
    '#womenentrepreneurs',
    '#madeinindia',
    ...(location ? [`#${location.toLowerCase().replace(/[^a-z0-9]+/g, '')}`] : []),
  ].slice(0, 7);

  const instagramCaption = `${name} (${qtyText}) — ₹${price}${location ? ` | From ${location}` : ''}. ${hashtags.slice(0, 4).join(' ')}`;
  const whatsappMessage = `Namaste! ${name} (${qtyText}) is available for ₹${price}.${ingredients.length ? ` Ingredients: ${ingredients.join(', ')}.` : ''}${location ? ` Location: ${location}.` : ''} Reply to order!`;

  return {
    marketplace,
    title,
    description: descriptionParts.join(' '),
    bullets,
    quantity,
    unit,
    price,
    currency,
    category,
    hashtags,
    instagramCaption,
    whatsappMessage,
    language,
    photoUrl: productCard?.photoUrl || null,
    published: false,
    publishNote: 'Demo: simulated publish',
  };
}

router.post('/', async (req, res) => {
  const {
    productCard = {},
    language: reqLang,
    marketplace: reqMarketplace = 'amazon',
  } = req.body || {};

  const language = ['ta', 'hi', 'te', 'en'].includes(reqLang || productCard?.language)
    ? reqLang || productCard?.language
    : 'en';

  const marketplace = ['amazon', 'flipkart', 'meesho', 'generic'].includes(
    String(reqMarketplace).toLowerCase()
  )
    ? String(reqMarketplace).toLowerCase()
    : 'amazon';

  const rawQty = Number(productCard?.quantity);
  const parsedQty = Number.isFinite(rawQty) && rawQty > 0 ? rawQty : 1;
  const parsedUnit = String(productCard?.unit || 'kg').trim() || 'kg';

  const sanitizedCard = {
    id: productCard?.id || 'p1',
    language,
    name: productCard?.name || 'Homemade ragi flour',
    category: productCard?.category || 'Grains & Flour',
    quantity: parsedQty,
    unit: parsedUnit,
    price: Number(productCard?.price) || 80,
    currency: productCard?.currency || 'INR',
    ingredients: Array.isArray(productCard?.ingredients) ? productCard.ingredients : [],
    location: productCard?.location || '',
    photoUrl: productCard?.photoUrl || null,
  };

  const marketplaceStyleGuides = {
    amazon:
      'Amazon style: clear, brand-free factual title including quantity+unit; structured feature bullets highlighting ingredients, quantity, and origin.',
    flipkart:
      'Flipkart style: crisp specification-oriented title with quantity+unit; concise value-driven bullet points and straightforward description.',
    meesho:
      'Meesho style: simple, direct, shopper-friendly title with pack size; clear bullets suitable for social resellers and direct buyers.',
    generic:
      'Generic catalog style: versatile title with quantity+unit, clear bullets, and warm factual description.',
  };

  const systemInstruction = `You are an expert e-commerce catalog writer for Indian home-producers.
Generate a marketplace listing JSON in language '${language}' (ta=Tamil, hi=Hindi, te=Telugu, en=English) adapted for '${marketplace}'.
Style requirement: ${marketplaceStyleGuides[marketplace]}

STRICT GROUNDING RULES:
1. Use ONLY the facts provided in productCard.
2. NEVER invent certifications (e.g. FSSAI), 'organic', '100% pure', health/medical claims, preservative-free claims, or customer ratings unless explicitly present in productCard.
3. If a fact (like location or ingredients) is empty or missing, leave it out completely.
4. Keep the title brand-free and include the quantity and unit.
5. Generate 3 to 5 factual benefit/feature bullets.
6. Generate 5 to 8 relevant hashtags.
7. Generate an engaging Instagram caption and a short WhatsApp message that includes the exact price (₹${sanitizedCard.price}) and quantity (${sanitizedCard.quantity} ${sanitizedCard.unit}).

Return valid JSON only with these keys:
{
  "title": string,
  "description": string,
  "bullets": string[],
  "category": string,
  "hashtags": string[],
  "instagramCaption": string,
  "whatsappMessage": string
}`;

  try {
    const generated = await callGeminiJSON({
      systemInstruction,
      userParts: [
        {
          text: `productCard: ${JSON.stringify({
            name: sanitizedCard.name,
            category: sanitizedCard.category,
            quantity: sanitizedCard.quantity,
            unit: sanitizedCard.unit,
            price: sanitizedCard.price,
            currency: sanitizedCard.currency,
            ingredients: sanitizedCard.ingredients,
            location: sanitizedCard.location,
          })}\nTarget language: ${language}\nTarget marketplace: ${marketplace}`,
        },
      ],
    });

    const fallback = buildFallbackListing(sanitizedCard, language, marketplace);

    const listing = {
      marketplace,
      title:
        typeof generated?.title === 'string' && generated.title.trim()
          ? generated.title.trim()
          : fallback.title,
      description:
        typeof generated?.description === 'string' && generated.description.trim()
          ? generated.description.trim()
          : fallback.description,
      bullets:
        Array.isArray(generated?.bullets) && generated.bullets.length > 0
          ? generated.bullets.map((b) => String(b).trim()).filter(Boolean)
          : fallback.bullets,
      quantity: sanitizedCard.quantity,
      unit: sanitizedCard.unit,
      price: sanitizedCard.price,
      currency: sanitizedCard.currency,
      category:
        typeof generated?.category === 'string' && generated.category.trim()
          ? generated.category.trim()
          : sanitizedCard.category,
      hashtags:
        Array.isArray(generated?.hashtags) && generated.hashtags.length > 0
          ? generated.hashtags
              .map((h) => {
                const tag = String(h).trim();
                return tag.startsWith('#') ? tag : `#${tag}`;
              })
              .slice(0, 8)
          : fallback.hashtags,
      instagramCaption:
        typeof generated?.instagramCaption === 'string' && generated.instagramCaption.trim()
          ? generated.instagramCaption.trim()
          : fallback.instagramCaption,
      whatsappMessage:
        typeof generated?.whatsappMessage === 'string' && generated.whatsappMessage.trim()
          ? generated.whatsappMessage.trim()
          : fallback.whatsappMessage,
      language,
      photoUrl: sanitizedCard.photoUrl,
      published: false,
      publishNote: 'Demo: simulated publish',
    };

    return res.json(listing);
  } catch (error) {
    console.error('[/api/listing] Error:', error.message);
    return res.json(buildFallbackListing(sanitizedCard, language, marketplace));
  }
});

export default router;
