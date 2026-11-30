import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, '../data/sample_sales.json');

const FALLBACK_INSIGHTS = {
  en: 'Homemade ragi flour is your top seller with 142 orders. Millet dosa mix has 1,450 views but only 22 orders—try updating its photo or price.',
  ta: 'கேழ்வரகு மாவு 142 ஆர்டர்களுடன் அதிகம் விற்பனையாகிறது. தினை தோசை மாவுக்கு 1,450 பார்வைகள் வந்தும் 22 ஆர்டர்களே கிடைத்துள்ளன; புகைப்படத்தை மாற்றிப் பாருங்கள்.',
  hi: 'रागी का आटा 142 ऑर्डर के साथ सबसे ज्यादा बिका। मिलेट डोसा मिक्स को 1,450 व्यूज मिले पर सिर्फ 22 ऑर्डर—इसकी फोटो सुधारें।',
  te: 'రాగి పిండి 142 ఆర్డర్లతో బెస్ట్ సెల్లర్‌గా ఉంది. మిల్లెట్ దోశ మిక్స్‌కు 1,450 వ్యూస్ వచ్చినా 22 ఆర్డర్లే వచ్చాయి; మంచి ఫోటో పెట్టండి.',
};

/**
 * Loads sample sales data from disk
 */
function loadSalesData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[insights.js] Failed to read sample_sales.json:', err.message);
    return null;
  }
}

/**
 * Dynamically calls Gemini text generator if available
 */
async function generateGeminiInsight({ language, bestSeller, needsImprovement }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const systemInstruction = `You are Speak_2_Sell, a warm, respectful business assistant for an Indian woman home-producer.
Based ONLY on these sample sales numbers:
- Best seller: ${bestSeller.name} with ${bestSeller.totalOrders} orders (₹${bestSeller.totalRevenue} revenue).
- Needs improvement: ${needsImprovement.name} with ${needsImprovement.totalViews} views and only ${needsImprovement.totalOrders} orders (conversion rate: ${needsImprovement.conversionRate}%).

Give ONE short, encouraging, spoken-style insight of MAXIMUM 30 words in language '${language}' (ta=Tamil, hi=Hindi, te=Telugu, en=English) naming the best seller and suggesting improving photo or price for the low-conversion product.
Rules:
1. Maximum 30 words.
2. Use simple, warm words suitable for voice reading.
3. Do not invent any numbers outside the ones provided.
4. Output plain text only without markdown, bullets, or quotes.`;

  // Try Person 1's helper first if present
  try {
    const geminiModule = await import('../gemini.js');
    if (typeof geminiModule.generateText === 'function') {
      const text = await geminiModule.generateText({
        systemInstruction,
        userParts: [{ text: `Generate spoken insight in ${language}` }],
      });
      if (text && typeof text === 'string') return text.trim();
    }
  } catch (e) {
    // Fallback to direct SDK call below
  }

  // Direct @google/genai SDK fallback
  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || process.env.GEMINI_MDEL || 'gemini-3.5-flash-lite';
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: `Generate spoken insight in ${language}` }] }],
      config: { systemInstruction },
    });
    const rawText = typeof response.text === 'function' ? response.text() : response.text;
    if (rawText && typeof rawText === 'string') {
      return rawText.trim();
    }
  } catch (err) {
    console.warn('[insights.js] Gemini call failed, using deterministic fallback:', err.message);
  }

  return null;
}

router.get('/', async (req, res) => {
  const reqLang = req.query.language || 'en';
  const language = ['ta', 'hi', 'te', 'en'].includes(reqLang) ? reqLang : 'en';

  const rawData = loadSalesData();
  if (!rawData || !Array.isArray(rawData.products)) {
    return res.status(500).json({
      error: 'Sales data unavailable',
      products: [],
      insight: FALLBACK_INSIGHTS[language],
      language,
    });
  }

  // Calculate product metrics from data
  const products = rawData.products.map((p) => {
    const totalViews = p.totalViews ?? p.daily?.reduce((sum, d) => sum + (d.views || 0), 0) ?? 0;
    const totalOrders = p.totalOrders ?? p.daily?.reduce((sum, d) => sum + (d.orders || 0), 0) ?? 0;
    const revenue = p.totalRevenue ?? p.daily?.reduce((sum, d) => sum + (d.revenue || 0), 0) ?? 0;
    const conversionRate = totalViews > 0 ? Number(((totalOrders / totalViews) * 100).toFixed(1)) : 0;

    return {
      id: p.id,
      name: p.name,
      category: p.category,
      unitPrice: p.unitPrice,
      totalViews,
      totalOrders,
      revenue,
      conversionRate,
      daily: p.daily || [],
    };
  });

  // Identify Best Seller, Most Viewed, and Needs Improvement dynamically
  const bestSeller = [...products].sort((a, b) => b.totalOrders - a.totalOrders)[0];
  const mostViewed = [...products].sort((a, b) => b.totalViews - a.totalViews)[0];
  
  // Needs improvement: high views but low conversion rate
  const needsImprovement = [...products]
    .filter((p) => p.id !== bestSeller.id)
    .sort((a, b) => a.conversionRate - b.conversionRate)[0] || products[products.length - 1];

  const totalRevenue = products.reduce((acc, p) => acc + p.revenue, 0);
  const totalOrders = products.reduce((acc, p) => acc + p.totalOrders, 0);
  const totalViews = products.reduce((acc, p) => acc + p.totalViews, 0);

  // Generate AI insight with deterministic fallback
  let insight = await generateGeminiInsight({ language, bestSeller, needsImprovement });
  if (!insight) {
    insight = FALLBACK_INSIGHTS[language] || FALLBACK_INSIGHTS.en;
  }

  return res.json({
    products: products.map(({ id, name, category, unitPrice, totalViews, totalOrders, revenue, conversionRate }) => ({
      id,
      name,
      category,
      unitPrice,
      totalViews,
      totalOrders,
      revenue,
      conversionRate,
    })),
    dailyHistory: rawData.dailyAggregated || [],
    summary: {
      totalRevenue,
      totalOrders,
      totalViews,
      overallConversionRate: totalViews > 0 ? Number(((totalOrders / totalViews) * 100).toFixed(1)) : 0,
      bestSeller: {
        id: bestSeller.id,
        name: bestSeller.name,
        orders: bestSeller.totalOrders,
        revenue: bestSeller.revenue,
      },
      mostViewed: {
        id: mostViewed.id,
        name: mostViewed.name,
        views: mostViewed.totalViews,
      },
      needsImprovement: {
        id: needsImprovement.id,
        name: needsImprovement.name,
        views: needsImprovement.totalViews,
        orders: needsImprovement.totalOrders,
        conversionRate: needsImprovement.conversionRate,
      },
    },
    insight,
    language,
    demo: true,
  });
});

export default router;
