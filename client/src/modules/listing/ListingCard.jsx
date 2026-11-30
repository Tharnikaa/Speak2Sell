import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useApp } from '../../context/AppState.jsx';
import * as speakLib from '../../lib/speak.js';

const MARKETPLACES = [
  { id: 'amazon', label: 'Amazon' },
  { id: 'flipkart', label: 'Flipkart' },
  { id: 'meesho', label: 'Meesho' },
  { id: 'generic', label: 'Generic' },
];

const LANG_NAMES = {
  ta: 'Tamil',
  hi: 'Hindi',
  te: 'Telugu',
  en: 'English',
};

const LOCALE_MAP = {
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  en: 'en-IN',
};

const UI_TEXT = {
  ta: {
    heading: 'தயாரிப்பு பட்டியல்',
    packWeight: '⚖️ எடை / அளவு',
    current: 'தற்போது',
    updateWeight: 'எடையைப் புதுப்பி',
    wisprHint: '🎙️ Wispr Flow அழுத்தி கட்டளையிடவும்',
    wisprPlaceholder: "உதா. 'தமிழில் தலைப்பு எழுது' அல்லது 'அமேசானில் வெளியிடு'",
    goBtn: 'செல்',
    chips: [
      'தமிழில் விளம்பரம் எழுது',
      'இந்தியில் மொழிபெயர்',
      'பட்டியலை உருவாக்கு',
      'அமேசானில் வெளியிடு',
    ],
    confirmPublish: (m) => `${m}-ல் மாதிரி வெளியீட்டை உறுதி செய்கிறீர்களா?`,
    yesPublish: 'ஆம், வெளியிடு (மாதிரி)',
    cancel: 'ரத்து செய்',
    demoBadge: 'மாதிரி முன்னோட்டம்',
    copy: 'நகலெடு',
    copied: '✓ நகலெடுக்கப்பட்டது',
    copyCaption: 'தலைப்பை நகலெடு',
    copyMsg: 'செய்தியை நகலெடு',
    listen: '🔊 கேட்க',
    highlights: 'முக்கிய அம்சங்கள்',
    description: 'விளக்கம்',
    hashtags: 'குறிச்சொற்கள்',
    instaCaption: '📸 Instagram தலைப்பு',
    whatsappMsg: '💬 WhatsApp செய்தி',
    publishBtn: (m) => `🚀 ${m}-ல் வெளியிடு (மாதிரி)`,
    exportJson: '⬇ Export JSON',
    exportCsv: '⬇ Export CSV',
    retry: 'மீண்டும் முயற்சி',
  },
  hi: {
    heading: 'उत्पाद लिस्टिंग',
    packWeight: '⚖️ वजन / मात्रा',
    current: 'वर्तमान',
    updateWeight: 'वजन अपडेट करें',
    wisprHint: '🎙️ Wispr Flow दबाएं और कमांड बोलें',
    wisprPlaceholder: "जैसे 'हिंदी में कैप्शन लिखें' या 'अमेज़न पर प्रकाशित करें'",
    goBtn: 'जाएं',
    chips: [
      'हिंदी में कैप्शन लिखें',
      'तेलुगु में अनुवाद करें',
      'मेरी लिस्टिंग बनाएं',
      'अमेज़न पर प्रकाशित करें',
    ],
    confirmPublish: (m) => `क्या आप ${m} पर डेमो प्रकाशन की पुष्टि करते हैं?`,
    yesPublish: 'हाँ, प्रकाशित करें (डेमो)',
    cancel: 'रद्द करें',
    demoBadge: 'डेमो पूर्वावलोकन',
    copy: 'कॉपी करें',
    copied: '✓ कॉपी हो गया',
    copyCaption: 'कैप्शन कॉपी करें',
    copyMsg: 'संदेश कॉपी करें',
    listen: '🔊 सुनें',
    highlights: 'खास बातें',
    description: 'विवरण',
    hashtags: 'हैशटैग',
    instaCaption: '📸 Instagram कैप्शन',
    whatsappMsg: '💬 WhatsApp संदेश',
    publishBtn: (m) => `🚀 ${m} पर प्रकाशित करें (डेमो)`,
    exportJson: '⬇ Export JSON',
    exportCsv: '⬇ Export CSV',
    retry: 'पुनः प्रयास करें',
  },
  te: {
    heading: 'ఉత్పత్తి జాబితా',
    packWeight: '⚖️ బరువు / పరిమాణం',
    current: 'ప్రస్తుతం',
    updateWeight: 'బరువు అప్‌డేట్ చేయండి',
    wisprHint: '🎙️ Wispr Flow నొక్కి కమాండ్ చెప్పండి',
    wisprPlaceholder: "ఉదా. 'తెలుగులో క్యాప్షన్ రాయండి' లేదా 'అమెజాన్‌లో ప్రచురించండి'",
    goBtn: 'వెళ్ళు',
    chips: [
      'తెలుగులో క్యాప్షన్ రాయండి',
      'హిందీలోకి అనువదించండి',
      'జాబితాను సృష్టించండి',
      'అమెజాన్‌లో ప్రచురించండి',
    ],
    confirmPublish: (m) => `${m} లో డెమో ప్రచురణను నిర్ధారించాలా?`,
    yesPublish: 'అవును, ప్రచురించు (డెమో)',
    cancel: 'రద్దు చేయండి',
    demoBadge: 'డెమో ప్రివ్యూ',
    copy: 'కాపీ చేయండి',
    copied: '✓ కాపీ అయింది',
    copyCaption: 'క్యాప్షన్ కాపీ చేయండి',
    copyMsg: 'సందేశం కాపీ చేయండి',
    listen: '🔊 వినండి',
    highlights: 'ముఖ్యాంశాలు',
    description: 'వివరణ',
    hashtags: 'హ్యాష్‌ట్యాగ్‌లు',
    instaCaption: '📸 Instagram క్యాప్షన్',
    whatsappMsg: '💬 WhatsApp సందేశం',
    publishBtn: (m) => `🚀 ${m} లో ప్రచురించండి (డెమో)`,
    exportJson: '⬇ Export JSON',
    exportCsv: '⬇ Export CSV',
    retry: 'మళ్లీ ప్రయత్నించండి',
  },
  en: {
    heading: 'Product Listing',
    packWeight: '⚖️ Pack Weight / Quantity',
    current: 'Current',
    updateWeight: 'Update Weight',
    wisprHint: '🎙️ Press your Wispr Flow key & speak a command',
    wisprPlaceholder: "e.g. 'Write a caption in Hindi' or 'Publish on Amazon'",
    goBtn: 'Go',
    chips: [
      'Write a caption in Hindi',
      'Translate to Telugu',
      'Make my listing',
      'Publish on Amazon',
    ],
    confirmPublish: (m) => `Confirm simulated publish on ${m} (Demo)?`,
    yesPublish: 'Yes, Publish (Demo)',
    cancel: 'Cancel',
    demoBadge: 'Demo Preview',
    copy: 'Copy',
    copied: '✓ Copied',
    copyCaption: 'Copy Caption',
    copyMsg: 'Copy Message',
    listen: '🔊 Listen',
    highlights: 'Highlights',
    description: 'Description',
    hashtags: 'Hashtags',
    instaCaption: '📸 Instagram Caption',
    whatsappMsg: '💬 WhatsApp Message',
    publishBtn: (m) => `🚀 Publish on ${m} (Demo)`,
    exportJson: '⬇ Export JSON',
    exportCsv: '⬇ Export CSV',
    retry: 'Retry',
  },
};

function pickBestVoice(language = 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const targetLocale = (LOCALE_MAP[language] || 'en-IN').toLowerCase();
  const langPrefix = language.toLowerCase();

  const matching = voices.filter((v) => {
    const vLang = (v.lang || '').toLowerCase().replace('_', '-');
    return vLang === targetLocale || vLang.startsWith(`${langPrefix}-`) || vLang === langPrefix;
  });
  if (matching.length === 0) return null;

  const score = (v) => {
    const name = (v.name || '').toLowerCase();
    let s = 0;
    if (name.includes('natural')) s += 100;
    if (name.includes('online')) s += 80;
    if (name.includes('google')) s += 70;
    if ((v.lang || '').toLowerCase().replace('_', '-') === targetLocale) s += 20;
    return s;
  };
  matching.sort((a, b) => score(b) - score(a));
  return matching[0];
}

function speakWithFallback(text, language = 'en') {
  if (!text) return;
  try {
    if (typeof speakLib?.speak === 'function') {
      speakLib.speak(text, language);
      return;
    }
  } catch (e) {
    // Fallback below
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const targetLocale = LOCALE_MAP[language] || 'en-IN';
      utterance.lang = targetLocale;
      utterance.rate = 0.95;
      const match = pickBestVoice(language);
      if (match) {
        utterance.voice = match;
        utterance.lang = match.lang;
      }
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      // Ignore
    }
  }
}

function parseLanguageFromText(text) {
  const lower = text.toLowerCase();
  if (lower.includes('tamil') || lower.includes('தமிழ்') || /\bta\b/.test(lower)) return 'ta';
  if (lower.includes('hindi') || lower.includes('हिंदी') || /\bhi\b/.test(lower)) return 'hi';
  if (lower.includes('telugu') || lower.includes('తెలుగు') || /\bte\b/.test(lower)) return 'te';
  if (lower.includes('english') || /\ben\b/.test(lower)) return 'en';
  return null;
}

function parseMarketplaceFromText(text) {
  const lower = text.toLowerCase();
  if (lower.includes('amazon')) return 'amazon';
  if (lower.includes('flipkart')) return 'flipkart';
  if (lower.includes('meesho')) return 'meesho';
  if (lower.includes('generic')) return 'generic';
  return null;
}

const WEIGHT_UNITS = ['g', 'kg', 'ml', 'l', 'pack', 'dozen', 'pcs'];

const WEIGHT_PRESETS = [
  { quantity: 100, unit: 'g', label: '100 g' },
  { quantity: 250, unit: 'g', label: '250 g' },
  { quantity: 500, unit: 'g', label: '500 g' },
  { quantity: 1, unit: 'kg', label: '1 kg' },
  { quantity: 2, unit: 'kg', label: '2 kg' },
  { quantity: 500, unit: 'ml', label: '500 ml' },
  { quantity: 1, unit: 'l', label: '1 l' },
  { quantity: 1, unit: 'pack', label: '1 pack' },
];

function parseWeightFromText(text) {
  const lower = String(text || '').toLowerCase();
  const match = lower.match(
    /(\d+(?:\.\d+)?)\s*(kg|kilograms?|kilogram|g|gm|gms|grams?|gram|ml|milliliters?|l|ltr|liters?|litres?|packs?|packets?|dozens?|pcs|pieces?)\b/i
  );
  if (!match) return null;
  const quantity = Number(match[1]);
  if (!Number.isFinite(quantity) || quantity <= 0) return null;
  const rawUnit = match[2].toLowerCase();
  let unit = 'kg';
  if (rawUnit.startsWith('kg') || rawUnit.startsWith('kilo')) unit = 'kg';
  else if (rawUnit.startsWith('g')) unit = 'g';
  else if (rawUnit.startsWith('ml') || rawUnit.startsWith('milli')) unit = 'ml';
  else if (rawUnit.startsWith('l')) unit = 'l';
  else if (rawUnit.startsWith('pack')) unit = 'pack';
  else if (rawUnit.startsWith('doz')) unit = 'dozen';
  else if (rawUnit.startsWith('pc') || rawUnit.startsWith('piece')) unit = 'pcs';
  return { quantity, unit };
}

function replaceWeightInText(text, oldQty, oldUnit, newQty, newUnit) {
  if (!text || typeof text !== 'string') return text;
  const newLabel = `${newQty} ${newUnit}`;
  const oldLabel = `${oldQty} ${oldUnit}`;
  let updated = text;
  if (oldQty && oldUnit) {
    const escapedOldUnit = String(oldUnit).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${oldQty}\\s*${escapedOldUnit}\\b`, 'gi');
    updated = updated.replace(regex, newLabel);
  }
  if (updated === text && /\(\d+(?:\.\d+)?\s*[a-zA-Z]+\)/.test(updated)) {
    updated = updated.replace(/\(\d+(?:\.\d+)?\s*[a-zA-Z]+\)/, `(${newLabel})`);
  }
  return updated;
}

export default function ListingCard() {
  const appState = useApp() || {};
  const {
    language = 'en',
    setLanguage = () => {},
    productCard = {},
    setProductCard = () => {},
    photoUrl,
    listing,
    setListing = () => {},
    setStep = () => {},
  } = appState;

  const lang = ['ta', 'hi', 'te', 'en'].includes(language) ? language : 'en';
  const t = UI_TEXT[lang] || UI_TEXT.ta;
  const effectivePhoto = photoUrl || productCard?.photoUrl || listing?.photoUrl || null;

  const activeQuantity = Number(productCard?.quantity ?? listing?.quantity) || 1;
  const activeUnit = String(productCard?.unit || listing?.unit || 'kg').trim() || 'kg';

  const [marketplace, setMarketplace] = useState(listing?.marketplace || 'amazon');
  const [weightInput, setWeightInput] = useState(String(activeQuantity));
  const [unitInput, setUnitInput] = useState(
    WEIGHT_UNITS.includes(activeUnit) ? activeUnit : 'kg'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [commandInput, setCommandInput] = useState('');
  const [commandStatus, setCommandStatus] = useState('');
  const [confirmingPublish, setConfirmingPublish] = useState(false);
  const [publishBanner, setPublishBanner] = useState(
    listing?.published ? listing?.publishNote || 'Demo: simulated publish' : ''
  );

  const commandInputRef = useRef(null);

  useEffect(() => {
    setWeightInput(String(activeQuantity));
    setUnitInput(WEIGHT_UNITS.includes(activeUnit) ? activeUnit : 'kg');
  }, [activeQuantity, activeUnit]);

  const generateListing = useCallback(
    async (targetMarketplace = marketplace, targetLang = lang, weightOverride = null) => {
      setLoading(true);
      setError('');
      setCommandStatus('');

      const nextQuantity =
        weightOverride?.quantity !== undefined
          ? Number(weightOverride.quantity)
          : Number(productCard?.quantity ?? listing?.quantity) || 1;
      const nextUnit =
        weightOverride?.unit !== undefined
          ? String(weightOverride.unit).trim()
          : String(productCard?.unit || listing?.unit || 'kg').trim() || 'kg';

      try {
        const cardWithPhoto = {
          id: productCard?.id || 'p1',
          language: targetLang,
          name: productCard?.name || 'Homemade ragi flour',
          category: productCard?.category || 'Grains & Flour',
          quantity: nextQuantity,
          unit: nextUnit,
          price: productCard?.price ?? 80,
          currency: productCard?.currency || 'INR',
          ingredients: Array.isArray(productCard?.ingredients)
            ? productCard.ingredients
            : ['ragi'],
          location: productCard?.location || 'Madurai',
          photoUrl: effectivePhoto,
          status: productCard?.status || 'confirmed',
        };

        const res = await fetch('/api/listing', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productCard: cardWithPhoto,
            language: targetLang,
            marketplace: targetMarketplace,
          }),
        });

        if (!res.ok) throw new Error(`Failed to generate listing (${res.status})`);
        const data = await res.json();

        const nextListing = {
          ...data,
          quantity: nextQuantity,
          unit: nextUnit,
          photoUrl: effectivePhoto || data?.photoUrl || null,
          marketplace: targetMarketplace,
          language: targetLang,
        };

        setListing(nextListing);
        if (!nextListing.published) {
          setPublishBanner('');
        }
      } catch (err) {
        setError('Could not generate listing. Tap Retry to try again.');
      } finally {
        setLoading(false);
      }
    },
    [effectivePhoto, lang, listing?.quantity, listing?.unit, marketplace, productCard, setListing]
  );

  const applyWeightChange = useCallback(
    async (rawQty, rawUnit) => {
      const parsedQty = Number(rawQty);
      if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
        setCommandStatus('Please enter a valid weight greater than 0.');
        return;
      }
      const cleanUnit = String(rawUnit || unitInput || 'kg').trim() || 'kg';
      const oldQty = activeQuantity;
      const oldUnit = activeUnit;

      setWeightInput(String(parsedQty));
      setUnitInput(cleanUnit);

      if (typeof setProductCard === 'function') {
        setProductCard((prev) => ({
          ...(prev || {}),
          quantity: parsedQty,
          unit: cleanUnit,
        }));
      }

      if (listing) {
        const patchedListing = {
          ...listing,
          quantity: parsedQty,
          unit: cleanUnit,
          title: replaceWeightInText(listing.title, oldQty, oldUnit, parsedQty, cleanUnit),
          description: replaceWeightInText(
            listing.description,
            oldQty,
            oldUnit,
            parsedQty,
            cleanUnit
          ),
          bullets: Array.isArray(listing.bullets)
            ? listing.bullets.map((b) =>
                replaceWeightInText(b, oldQty, oldUnit, parsedQty, cleanUnit)
              )
            : listing.bullets,
          instagramCaption: replaceWeightInText(
            listing.instagramCaption,
            oldQty,
            oldUnit,
            parsedQty,
            cleanUnit
          ),
          whatsappMessage: replaceWeightInText(
            listing.whatsappMessage,
            oldQty,
            oldUnit,
            parsedQty,
            cleanUnit
          ),
        };
        setListing(patchedListing);
      }

      await generateListing(marketplace, lang, { quantity: parsedQty, unit: cleanUnit });
      setCommandStatus(`Updated weight to ${parsedQty} ${cleanUnit}.`);
    },
    [
      activeQuantity,
      activeUnit,
      generateListing,
      lang,
      listing,
      marketplace,
      setListing,
      setProductCard,
      unitInput,
    ]
  );

  // Auto-generate on mount if no listing exists or if marketplace/language changed
  useEffect(() => {
    generateListing(marketplace, lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marketplace, lang]);

  const handleCopy = async (key, text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch (e) {
      // Fallback textarea copy
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    }
  };

  const translateText = async (text, targetLanguage) => {
    if (!text) return text;
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, targetLanguage }),
    });
    if (!res.ok) throw new Error('Translate API unavailable');
    const data = await res.json();
    return data?.text || text;
  };

  const translateEntireListing = async (targetLang) => {
    if (!listing) return;
    setLoading(true);
    setCommandStatus(`Translating listing to ${LANG_NAMES[targetLang] || targetLang}...`);

    try {
      const [title, description, instagramCaption, whatsappMessage, ...bullets] =
        await Promise.all([
          translateText(listing.title, targetLang),
          translateText(listing.description, targetLang),
          translateText(listing.instagramCaption, targetLang),
          translateText(listing.whatsappMessage, targetLang),
          ...(Array.isArray(listing.bullets)
            ? listing.bullets.map((b) => translateText(b, targetLang))
            : []),
        ]);

      const updated = {
        ...listing,
        title,
        description,
        bullets: bullets.length ? bullets : listing.bullets,
        instagramCaption,
        whatsappMessage,
        language: targetLang,
      };
      setListing(updated);
      setLanguage(targetLang);
      setCommandStatus(`Translated to ${LANG_NAMES[targetLang] || targetLang}.`);
    } catch (err) {
      // Fallback: regenerate listing directly in targetLang via /api/listing
      setLanguage(targetLang);
      await generateListing(marketplace, targetLang);
      setCommandStatus(`Generated listing in ${LANG_NAMES[targetLang] || targetLang}.`);
    } finally {
      setLoading(false);
    }
  };

  const translateCaptionOnly = async (targetLang) => {
    if (!listing) return;
    setLoading(true);
    setCommandStatus(`Writing caption in ${LANG_NAMES[targetLang] || targetLang}...`);
    try {
      const [instagramCaption, whatsappMessage] = await Promise.all([
        translateText(listing.instagramCaption, targetLang),
        translateText(listing.whatsappMessage, targetLang),
      ]);
      const updated = {
        ...listing,
        instagramCaption,
        whatsappMessage,
      };
      setListing(updated);
      setCommandStatus(`Updated caption in ${LANG_NAMES[targetLang] || targetLang}.`);
      speakWithFallback(instagramCaption, targetLang);
    } catch (err) {
      await generateListing(marketplace, targetLang);
    } finally {
      setLoading(false);
    }
  };

  const executePublish = async (targetMarket = marketplace) => {
    if (!listing) return;
    setConfirmingPublish(false);
    setLoading(true);
    try {
      const listingToPublish = { ...listing, marketplace: targetMarket };
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listing: listingToPublish }),
      });
      const data = await res.json();
      const bannerMsg = data?.message || 'Demo: simulated publish';
      const updated = {
        ...listingToPublish,
        published: true,
        publishNote: 'Demo: simulated publish',
      };
      setListing(updated);
      setPublishBanner(`Demo: simulated publish (${ bannerMsg })`);
      speakWithFallback(bannerMsg, lang);
    } catch (err) {
      setPublishBanner('Demo: simulated publish — listing prepared and ready to publish');
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceCommandSubmit = async (e) => {
    if (e) e.preventDefault();
    const raw = commandInput.trim();
    if (!raw) return;

    const lower = raw.toLowerCase();
    setCommandInput('');

    // If user is confirming a pending publish with "yes"
    if (
      confirmingPublish &&
      (/\byes\b/.test(lower) ||
        lower.includes('confirm') ||
        lower.includes('हाँ') ||
        lower.includes('ஆம்') ||
        lower.includes('అవును'))
    ) {
      await executePublish(marketplace);
      return;
    }

    // 0. Weight / quantity customization command (e.g. "500 g", "change weight to 250 grams")
    const parsedWeight = parseWeightFromText(lower);
    if (parsedWeight) {
      await applyWeightChange(parsedWeight.quantity, parsedWeight.unit);
      return;
    }

    // 1. Retake photo
    if (lower.includes('retake') || lower.includes('photo')) {
      setStep('photo');
      return;
    }

    // 2. Insights / dashboard
    if (lower.includes('insight') || lower.includes('dashboard') || lower.includes('selling')) {
      setStep('dashboard');
      return;
    }

    // 3. Caption command ("write a caption in Hindi")
    if (lower.includes('caption')) {
      const targetLang = parseLanguageFromText(lower) || lang;
      await translateCaptionOnly(targetLang);
      return;
    }

    // 4. Translate command ("translate to Telugu")
    if (lower.includes('translate')) {
      const targetLang = parseLanguageFromText(lower) || 'te';
      await translateEntireListing(targetLang);
      return;
    }

    // 5. Publish command ("publish on Amazon") — asks confirmation per rule 0.6
    if (lower.includes('publish')) {
      const targetMarket = parseMarketplaceFromText(lower) || marketplace;
      if (targetMarket !== marketplace) {
        setMarketplace(targetMarket);
      }
      setConfirmingPublish(true);
      const confirmPrompt = `Ready to publish on ${targetMarket.toUpperCase()} (Demo)? Tap Yes or say Yes to confirm.`;
      setCommandStatus(confirmPrompt);
      speakWithFallback(confirmPrompt, lang);
      return;
    }

    // 6. Make listing / switch marketplace ("make my listing")
    if (lower.includes('listing') || parseMarketplaceFromText(lower)) {
      const targetMarket = parseMarketplaceFromText(lower) || marketplace;
      const targetLang = parseLanguageFromText(lower) || lang;
      setMarketplace(targetMarket);
      await generateListing(targetMarket, targetLang);
      return;
    }

    setCommandStatus(
      `Try saying: "Change weight to 500 g", "Translate to Telugu", or "Publish on Amazon".`
    );
  };

  const handleExportJSON = () => {
    if (!listing) return;
    const exportPayload = {
      ...listing,
      quantity: listing.quantity ?? activeQuantity,
      unit: listing.unit || activeUnit,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(listing.title || 'listing').toLowerCase().replace(/[^a-z0-9]+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    if (!listing) return;
    const headers = [
      'Marketplace',
      'Title',
      'Quantity',
      'Unit',
      'Price',
      'Currency',
      'Category',
      'Bullets',
      'Description',
      'Hashtags',
      'InstagramCaption',
      'WhatsAppMessage',
      'Language',
      'PublishNote',
    ];
    const escapeCSV = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const row = [
      listing.marketplace,
      listing.title,
      listing.quantity ?? activeQuantity,
      listing.unit || activeUnit,
      listing.price,
      listing.currency,
      listing.category,
      (listing.bullets || []).join(' | '),
      listing.description,
      (listing.hashtags || []).join(' '),
      listing.instagramCaption,
      listing.whatsappMessage,
      listing.language,
      listing.publishNote || 'Demo: simulated publish',
    ].map(escapeCSV);

    const csvContent = `${headers.join(',')}\n${row.join(',')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(listing.title || 'listing').toLowerCase().replace(/[^a-z0-9]+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-3xl lg:max-w-4xl mx-auto p-4 sm:p-6 space-y-6 text-[16px] text-gray-900">
      {/* Marketplace Selector */}
      <div>
        <label className="block text-sm font-bold uppercase tracking-wide text-gray-600 mb-2">
          Select Marketplace
        </label>
        <div className="grid grid-cols-4 gap-2">
          {MARKETPLACES.map((m) => {
            const active = marketplace === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMarketplace(m.id)}
                className={`py-3 px-2 rounded-xl font-bold text-base min-h-[48px] border-2 transition ${
                  active
                    ? 'bg-[#2E7D32] text-white border-[#2E7D32] shadow-sm'
                    : 'bg-white text-gray-800 border-gray-300 hover:border-[#F4B400]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Weight / Pack Size Customization Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyWeightChange(weightInput, unitInput);
        }}
        className="p-3.5 rounded-2xl bg-white border-2 border-[#2E7D32] shadow-xs space-y-2.5"
      >
        <div className="flex items-center justify-between">
          <label
            htmlFor="listing-weight-input"
            className="text-sm font-extrabold uppercase tracking-wide text-[#2E7D32]"
          >
            {t.packWeight}
          </label>
          <span className="text-xs font-bold text-gray-600">
            {t.current}: {activeQuantity} {activeUnit}
          </span>
        </div>

        <div className="flex gap-2">
          <input
            id="listing-weight-input"
            type="number"
            step="any"
            min="0.01"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            placeholder="e.g. 500"
            aria-label="Weight or quantity"
            className="w-28 px-3 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-lg font-bold text-gray-900 focus:outline-none focus:border-[#2E7D32]"
          />
          <select
            value={unitInput}
            onChange={(e) => setUnitInput(e.target.value)}
            aria-label="Weight unit"
            className="px-3 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-lg font-bold text-gray-900 focus:outline-none focus:border-[#2E7D32]"
          >
            {WEIGHT_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#2E7D32] text-white font-bold text-base min-h-[48px] active:scale-95 transition disabled:opacity-50"
          >
            {t.updateWeight}
          </button>
        </div>

        {/* Quick Weight Preset Chips */}
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {WEIGHT_PRESETS.map((preset) => {
            const isSelected =
              Number(activeQuantity) === preset.quantity && activeUnit === preset.unit;
            return (
              <button
                key={preset.label}
                type="button"
                disabled={loading}
                onClick={() => applyWeightChange(preset.quantity, preset.unit)}
                className={`px-3 py-1 rounded-xl text-sm font-bold border transition active:scale-95 ${
                  isSelected
                    ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                    : 'bg-[#FAF7F2] text-gray-800 border-gray-300 hover:border-[#F4B400]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </form>

      {/* Wispr Flow Voice Command Bar */}
      <form
        onSubmit={handleVoiceCommandSubmit}
        className="p-3.5 rounded-2xl bg-[#FFF8E1] border-2 border-[#F4B400] space-y-2.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-gray-800">
            {t.wisprHint}
          </span>
        </div>
        <div className="flex gap-2">
          <input
            ref={commandInputRef}
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder={t.wisprPlaceholder}
            className="flex-1 px-3.5 py-3 rounded-xl border-2 border-gray-300 bg-white text-lg focus:outline-none focus:border-[#2E7D32]"
          />
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-[#2E7D32] text-white font-bold text-lg min-h-[52px]"
          >
            {t.goBtn}
          </button>
        </div>

        {/* Tap fallback chips */}
        <div className="flex flex-wrap gap-2 pt-1">
          {t.chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setCommandInput(chip);
                setTimeout(() => commandInputRef.current?.form?.requestSubmit(), 20);
              }}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#F4B400] text-sm font-semibold text-gray-800 active:scale-95"
            >
              {chip}
            </button>
          ))}
        </div>

        {commandStatus && (
          <p className="text-base font-semibold text-[#2E7D32] pt-1">{commandStatus}</p>
        )}
      </form>

      {/* Explicit Confirmation Modal/Banner for Publish (Ground Rule 0.6) */}
      {confirmingPublish && (
        <div className="p-4 rounded-2xl bg-[#FFF8E1] border-2 border-[#2E7D32] space-y-3 shadow-md">
          <p className="font-bold text-lg text-gray-900">
            {t.confirmPublish(marketplace.toUpperCase())}
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => executePublish(marketplace)}
              className="flex-1 py-3 rounded-xl bg-[#2E7D32] text-white font-bold text-lg min-h-[50px]"
            >
              {t.yesPublish}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingPublish(false)}
              className="flex-1 py-3 rounded-xl border-2 border-gray-400 bg-white text-gray-800 font-bold text-lg min-h-[50px]"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {/* Simulated Publish Success Banner */}
      {publishBanner && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-[#2E7D32] text-white font-bold text-lg shadow-md flex items-center justify-between"
        >
          <span>✓ {publishBanner}</span>
          <span className="px-2.5 py-1 rounded-lg bg-white text-[#2E7D32] text-xs font-extrabold uppercase">
            Demo
          </span>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="p-5 rounded-2xl border-2 border-gray-200 bg-white space-y-4 animate-pulse">
          <div className="w-full h-48 bg-gray-200 rounded-xl" />
          <div className="h-7 bg-gray-200 rounded w-3/4" />
          <div className="h-6 bg-gray-200 rounded w-1/3" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
            <div className="h-4 bg-gray-200 rounded w-4/6" />
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-400 text-red-900 space-y-3">
          <p className="font-bold">{error}</p>
          <button
            type="button"
            onClick={() => generateListing(marketplace, lang)}
            className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold"
          >
            {t.retry}
          </button>
        </div>
      )}

      {/* Main Listing Card */}
      {!loading && listing && (
        <div className="rounded-2xl border-2 border-gray-200 bg-white shadow-md overflow-hidden space-y-5 p-4">
          {/* Top Badges */}
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-[#F4B400] text-gray-900 font-bold text-sm uppercase">
              {listing.marketplace || marketplace} • {listing.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 font-bold text-xs uppercase border border-gray-300">
              {t.demoBadge}
            </span>
          </div>

          {/* Product Photo */}
          {effectivePhoto && (
            <div className="w-full max-w-xl mx-auto aspect-[4/3] rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
              <img
                src={effectivePhoto}
                alt={listing.title}
                className="w-full h-full object-contain"
              />
            </div>
          )}

          {/* Title & Price */}
          <div className="space-y-2 border-b pb-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-2xl font-extrabold text-gray-900 leading-snug">
                {listing.title}
              </h3>
              <button
                type="button"
                onClick={() => handleCopy('title', listing.title)}
                className="shrink-0 px-3.5 py-2 rounded-xl border-2 border-[#2E7D32] text-[#2E7D32] font-bold text-sm min-h-[44px]"
              >
                {copiedKey === 'title' ? t.copied : t.copy}
              </button>
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="text-2xl font-extrabold text-[#2E7D32]">
                  ₹{listing.price}{' '}
                  <span className="text-base font-medium text-gray-600">
                    ({listing.currency || 'INR'})
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full bg-green-50 border border-green-300 text-[#2E7D32] font-bold text-sm">
                  ⚖️ {listing.quantity ?? activeQuantity} {listing.unit || activeUnit}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakWithFallback(
                    `${listing.title}. Weight ${listing.quantity ?? activeQuantity} ${listing.unit || activeUnit}. Price ${listing.price} rupees. ${listing.description}`,
                    listing.language || lang
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-[#FFF8E1] border border-[#F4B400] text-gray-900 font-bold text-sm min-h-[44px]"
              >
                {t.listen}
              </button>
            </div>
          </div>

          {/* Bullets */}
          {Array.isArray(listing.bullets) && listing.bullets.length > 0 && (
            <div className="space-y-2 border-b pb-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-gray-800">{t.highlights}</h4>
                <button
                  type="button"
                  onClick={() => handleCopy('bullets', listing.bullets.join('\n• '))}
                  className="px-3.5 py-1.5 rounded-xl border-2 border-[#2E7D32] text-[#2E7D32] font-bold text-sm min-h-[42px]"
                >
                  {copiedKey === 'bullets' ? t.copied : t.copy}
                </button>
              </div>
              <ul className="list-disc list-inside space-y-1.5 text-gray-800">
                {listing.bullets.map((b, i) => (
                  <li key={i} className="leading-relaxed">
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2 border-b pb-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-gray-800">{t.description}</h4>
              <button
                type="button"
                onClick={() => handleCopy('description', listing.description)}
                className="px-3.5 py-1.5 rounded-xl border-2 border-[#2E7D32] text-[#2E7D32] font-bold text-sm min-h-[42px]"
              >
                {copiedKey === 'description' ? t.copied : t.copy}
              </button>
            </div>
            <p className="text-gray-800 leading-relaxed">{listing.description}</p>
          </div>

          {/* Hashtags */}
          {Array.isArray(listing.hashtags) && listing.hashtags.length > 0 && (
            <div className="space-y-2 border-b pb-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-gray-800">{t.hashtags}</h4>
                <button
                  type="button"
                  onClick={() => handleCopy('hashtags', listing.hashtags.join(' '))}
                  className="px-3.5 py-1.5 rounded-xl border-2 border-[#2E7D32] text-[#2E7D32] font-bold text-sm min-h-[42px]"
                >
                  {copiedKey === 'hashtags' ? t.copied : t.copy}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {listing.hashtags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full bg-[#FFF8E1] border border-[#F4B400] text-gray-900 font-semibold text-base"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Instagram Caption */}
          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-gray-900">{t.instaCaption}</h4>
              <button
                type="button"
                onClick={() => handleCopy('instagram', listing.instagramCaption)}
                className="px-3.5 py-1.5 rounded-xl bg-[#2E7D32] text-white font-bold text-sm min-h-[42px]"
              >
                {copiedKey === 'instagram' ? t.copied : t.copyCaption}
              </button>
            </div>
            <p className="text-gray-800 leading-relaxed">{listing.instagramCaption}</p>
          </div>

          {/* WhatsApp Message */}
          <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-[#2E7D32]">{t.whatsappMsg}</h4>
              <button
                type="button"
                onClick={() => handleCopy('whatsapp', listing.whatsappMessage)}
                className="px-3.5 py-1.5 rounded-xl bg-[#2E7D32] text-white font-bold text-sm min-h-[42px]"
              >
                {copiedKey === 'whatsapp' ? t.copied : t.copyMsg}
              </button>
            </div>
            <p className="text-gray-800 leading-relaxed">{listing.whatsappMessage}</p>
          </div>

          {/* Export & Simulated Publish Buttons */}
          <div className="pt-2 space-y-3">
            <button
              type="button"
              onClick={() => setConfirmingPublish(true)}
              className="w-full py-4 px-6 rounded-2xl bg-[#F4B400] text-gray-900 font-extrabold text-xl shadow-md min-h-[60px] flex items-center justify-center gap-2 active:scale-98 transition"
            >
              <span>{t.publishBtn(marketplace.toUpperCase())}</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleExportJSON}
                className="py-3.5 px-4 rounded-xl border-2 border-[#2E7D32] bg-white text-[#2E7D32] font-bold text-base min-h-[52px]"
              >
                {t.exportJson}
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                className="py-3.5 px-4 rounded-xl border-2 border-[#2E7D32] bg-white text-[#2E7D32] font-bold text-base min-h-[52px]"
              >
                {t.exportCsv}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
