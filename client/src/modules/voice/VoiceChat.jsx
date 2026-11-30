import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppState';
import { primeSpeech, speak, stopSpeaking } from '../../lib/speak';

const SUPPORTED_LANGUAGES = [
  { code: 'ta', label: 'தமிழ்' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'en', label: 'English' },
];

const UNIT_CHIPS = ['250 g', '500 g', '1 kg', '100 ml', '500 ml', '1 l', '1 pack', '1 dozen'];

// Flagged for native-speaker review.
const STRINGS = {
  ta: {
    title: 'பேசி விற்பனை செய்யுங்கள்',
    subtitle: 'உங்கள் பொருளைப் பற்றி சொல்லுங்கள்',
    langGroupLabel: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    greeting:
      'வணக்கம்! உங்கள் பொருளை விற்பனைக்கு சேர்க்க நான் உதவுகிறேன். முதலில் உங்கள் பொருளின் பெயரைச் சொல்லுங்கள்.',
    tapToStart: 'தொடங்க தட்டவும்',
    summaryTitle: 'பொருள் விவரம்',
    doneOfSix: '{n} / 5 முடிந்தது',
    doneOfFive: '{n} / 5 முடிந்தது',
    confirmedBadge: 'உறுதி செய்யப்பட்டது',
    fields: {
      name: 'பொருள் பெயர்',
      quantityUnit: 'அளவு',
      price: 'விலை',
      ingredients: 'பொருட்கள்',
      location: 'இடம்',
      category: 'வகை',
    },
    rupeesSuffix: 'ரூபாய்',
    wisprHint: 'உங்கள் Wispr Flow விசையை அழுத்திப் பேசுங்கள்',
    wisprSubhint: 'உங்கள் வார்த்தைகள் கீழே உள்ள பெட்டியில் வரும். பிறகு அனுப்பு என்பதைத் தட்டவும்.',
    inputPlaceholder: 'இங்கே பேசவும் அல்லது தட்டச்சு செய்யவும்...',
    inputLabel: 'பொருள் விவரம் எழுதும் பெட்டி',
    send: 'அனுப்பு',
    sending: 'யோசிக்கிறது...',
    thinking: 'யோசிக்கிறேன்...',
    speaking: 'பேசுகிறது...',
    stopSpeaking: 'பேசுவதை நிறுத்து',
    replay: 'மீண்டும் கேளுங்கள்',
    yesCorrect: 'ஆம், சரி',
    noChange: 'இல்லை, மாற்ற வேண்டும்',
    confirmYesText: 'ஆமா, எல்லாம் சரி',
    confirmNoText: 'இல்லை, ஒரு மாற்றம் செய்ய வேண்டும்',
    confirmedBanner: 'அருமை! உங்கள் பொருள் விவரம் உறுதி செய்யப்பட்டது.',
    nextPhoto: 'அடுத்து: படம் எடுக்கவும்',
    retry: 'மீண்டும் முயற்சி செய்',
    copy: 'நகலெடு',
    copied: 'நகலெடுக்கப்பட்டது',
    translationLabel: 'மொழிபெயர்ப்பு',
    finishFirst: 'முதலில் உங்கள் பொருள் விவரங்களை முழுமையாகச் சேர்க்கலாம்.',
    nothingToTranslate: 'மொழிபெயர்க்க இன்னும் பொருள் பெயர் இல்லை.',
    noVoiceNotice: 'இந்த மொழிக்கு குரல் வசதி இந்த சாதனத்தில் இல்லை. திரையில் பதிலைப் படிக்கலாம்.',
    networkError: 'இணைய இணைப்பில் சிக்கல் உள்ளது. மீண்டும் முயற்சிக்கவும்.',
    serverError: 'பதில் பெற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    timeoutError: 'பதில் வர அதிக நேரம் ஆகிறது. மீண்டும் முயற்சிக்கவும்.',
    noApiKey: 'உதவியாளர் இன்னும் தயாராகவில்லை.',
    navFallback: 'அடுத்த பக்கத்தை இப்போது திறக்க முடியவில்லை.',
    chatLogLabel: 'உரையாடல்',
    youLabel: 'நீங்கள்',
    assistantLabel: 'உதவியாளர்',
  },
  hi: {
    title: 'बोलकर बेचें',
    subtitle: 'अपने उत्पाद के बारे में बताएं',
    langGroupLabel: 'भाषा चुनें',
    greeting:
      'नमस्ते! मैं आपके उत्पाद की जानकारी जोड़ने में मदद करूंगी। सबसे पहले अपने उत्पाद का नाम बताइए।',
    tapToStart: 'शुरू करने के लिए दबाएं',
    summaryTitle: 'उत्पाद विवरण',
    doneOfSix: '{n} / 5 पूरा',
    doneOfFive: '{n} / 5 पूरा',
    confirmedBadge: 'पक्का हो गया',
    fields: {
      name: 'उत्पाद का नाम',
      quantityUnit: 'मात्रा',
      price: 'कीमत',
      ingredients: 'सामग्री',
      location: 'जगह',
      category: 'श्रेणी',
    },
    rupeesSuffix: 'रुपये',
    wisprHint: 'अपना Wispr Flow बटन दबाएं और बोलें',
    wisprSubhint: 'आपके शब्द नीचे बॉक्स में दिखेंगे। फिर भेजें दबाएं।',
    inputPlaceholder: 'यहाँ बोलें या लिखें...',
    inputLabel: 'उत्पाद संदेश बॉक्स',
    send: 'भेजें',
    sending: 'सोच रही हूँ...',
    thinking: 'सोच रही हूँ...',
    speaking: 'बोल रही हूँ...',
    stopSpeaking: 'बोलना रोकें',
    replay: 'फिर से सुनें',
    yesCorrect: 'हाँ, सही है',
    noChange: 'नहीं, कुछ बदलना है',
    confirmYesText: 'हाँ, सब सही है',
    confirmNoText: 'नहीं, मुझे कुछ बदलना है',
    confirmedBanner: 'बहुत बढ़िया! आपके उत्पाद की जानकारी पक्की हो गई है।',
    nextPhoto: 'अगला: फोटो लें',
    retry: 'फिर से कोशिश करें',
    copy: 'कॉपी करें',
    copied: 'कॉपी हो गया',
    translationLabel: 'अनुवाद',
    finishFirst: 'पहले अपने उत्पाद की पूरी जानकारी जोड़ लेते हैं।',
    nothingToTranslate: 'अनुवाद करने के लिए अभी उत्पाद का नाम नहीं है।',
    noVoiceNotice: 'इस डिवाइस पर इस भाषा की आवाज़ उपलब्ध नहीं है। आप स्क्रीन पर पढ़ सकती हैं।',
    networkError: 'नेटवर्क में दिक्कत है। कृपया फिर से कोशिश करें।',
    serverError: 'अभी जवाब नहीं मिल पाया। कृपया फिर से कोशिश करें।',
    timeoutError: 'जवाब में ज़्यादा समय लग रहा है। कृपया फिर से कोशिश करें।',
    noApiKey: 'सहायक अभी सेट नहीं है।',
    navFallback: 'अगला पेज अभी नहीं खुल सका।',
    chatLogLabel: 'बातचीत',
    youLabel: 'आप',
    assistantLabel: 'सहायक',
  },
  te: {
    title: 'మాట్లాడి అమ్మండి',
    subtitle: 'మీ ఉత్పత్తి గురించి చెప్పండి',
    langGroupLabel: 'భాషను ఎంచుకోండి',
    greeting:
      'నమస్కారం! మీ ఉత్పత్తి వివరాలు జోడించడంలో నేను సహాయం చేస్తాను. ముందుగా మీ ఉత్పత్తి పేరు చెప్పండి.',
    tapToStart: 'ప్రారంభించడానికి నొక్కండి',
    summaryTitle: 'ఉత్పత్తి వివరాలు',
    doneOfSix: '{n} / 5 పూర్తయింది',
    doneOfFive: '{n} / 5 పూర్తయింది',
    confirmedBadge: 'నిర్ధారించబడింది',
    fields: {
      name: 'ఉత్పత్తి పేరు',
      quantityUnit: 'పరిమాణం',
      price: 'ధర',
      ingredients: 'పదార్థాలు',
      location: 'ప్రాంతం',
      category: 'వర్గం',
    },
    rupeesSuffix: 'రూపాయలు',
    wisprHint: 'మీ Wispr Flow కీ నొక్కి మాట్లాడండి',
    wisprSubhint: 'మీ మాటలు కింది బాక్స్‌లో వస్తాయి. ఆపై పంపండి నొక్కండి.',
    inputPlaceholder: 'ఇక్కడ మాట్లాడండి లేదా టైప్ చేయండి...',
    inputLabel: 'ఉత్పత్తి సందేశం బాక్స్',
    send: 'పంపండి',
    sending: 'ఆలోచిస్తోంది...',
    thinking: 'ఆలోచిస్తున్నాను...',
    speaking: 'మాట్లాడుతోంది...',
    stopSpeaking: 'మాట్లాడటం ఆపండి',
    replay: 'మళ్ళీ వినండి',
    yesCorrect: 'అవును, సరైనదే',
    noChange: 'కాదు, మార్చాలి',
    confirmYesText: 'అవును, అన్నీ సరైనవే',
    confirmNoText: 'కాదు, కొంచెం మార్చాలి',
    confirmedBanner: 'చాలా బాగుంది! మీ ఉత్పత్తి వివరాలు నిర్ధారించబడ్డాయి.',
    nextPhoto: 'తరువాత: ఫోటో తీయండి',
    retry: 'మళ్ళీ ప్రయత్నించండి',
    copy: 'కాపీ చేయండి',
    copied: 'కాపీ అయింది',
    translationLabel: 'అనువాదం',
    finishFirst: 'ముందుగా మీ ఉత్పత్తి వివరాలను పూర్తి చేద్దాం.',
    nothingToTranslate: 'అనువదించడానికి ఇంకా ఉత్పత్తి పేరు లేదు.',
    noVoiceNotice: 'ఈ పరికరంలో ఈ భాషకు వాయిస్ అందుబాటులో లేదు. మీరు స్క్రీన్‌పై చదవవచ్చు.',
    networkError: 'నెట్‌వర్క్ సమస్య ఉంది. దయచేసి మళ్ళీ ప్రయత్నించండి.',
    serverError: 'సమాధానం రాలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.',
    timeoutError: 'సమాధానానికి ఎక్కువ సమయం పడుతోంది. మళ్ళీ ప్రయత్నించండి.',
    noApiKey: 'సహాయకుడు ఇంకా సిద్ధంగా లేదు.',
    navFallback: 'తదుపరి పేజీని ఇప్పుడు తెరవలేకపోయాము.',
    chatLogLabel: 'సంభాషణ',
    youLabel: 'మీరు',
    assistantLabel: 'సహాయకుడు',
  },
  en: {
    title: 'Speak to Sell',
    subtitle: 'Tell me about your product',
    langGroupLabel: 'Choose language',
    greeting:
      'Namaste! I will help you list your product for sale. First, please tell me your product name.',
    tapToStart: 'Tap to start',
    summaryTitle: 'Product Details',
    doneOfSix: '{n} of 5 done',
    doneOfFive: '{n} of 5 done',
    confirmedBadge: 'Confirmed',
    fields: {
      name: 'Product name',
      quantityUnit: 'Quantity',
      price: 'Price',
      ingredients: 'Ingredients',
      location: 'Location',
      category: 'Category',
    },
    rupeesSuffix: 'rupees',
    wisprHint: 'Press your Wispr Flow key and speak',
    wisprSubhint: 'Your words will appear in the box below. Then tap Send.',
    inputPlaceholder: 'Speak or type here...',
    inputLabel: 'Product message box',
    send: 'Send',
    sending: 'Thinking...',
    thinking: 'Thinking...',
    speaking: 'Speaking...',
    stopSpeaking: 'Stop Speaking',
    replay: 'Replay last answer',
    yesCorrect: 'Yes, correct',
    noChange: 'No, change something',
    confirmYesText: 'Yes, everything is correct',
    confirmNoText: 'No, I want to change something',
    confirmedBanner: 'Great! Your product details are confirmed.',
    nextPhoto: 'Next: take photo',
    retry: 'Retry',
    copy: 'Copy',
    copied: 'Copied',
    translationLabel: 'Translation',
    finishFirst: "Let's finish your product details first.",
    nothingToTranslate: 'Nothing to translate yet. Tell me your product name first.',
    noVoiceNotice: 'Voice playback is not available for this language on this device. Replies stay readable on screen.',
    networkError: 'Could not connect. Please check your internet and try again.',
    serverError: 'Could not get a reply right now. Please try again.',
    timeoutError: 'That took too long. Please try again.',
    noApiKey: 'The assistant is not set up yet.',
    navFallback: 'Could not open the next screen right now.',
    chatLogLabel: 'Conversation',
    youLabel: 'You',
    assistantLabel: 'Assistant',
  },
};

function getStrings(lang) {
  return STRINGS[lang] || STRINGS.en;
}

function getLangDisplayName(code) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code)?.label || 'English';
}

function normalizeClientCard(rawCard, language, fallbackId) {
  const src = rawCard && typeof rawCard === 'object' && !Array.isArray(rawCard) ? rawCard : {};
  const id = typeof src.id === 'string' && src.id.trim() ? src.id.trim() : fallbackId;
  return {
    id,
    language: SUPPORTED_LANGUAGES.some((l) => l.code === language) ? language : 'en',
    name: typeof src.name === 'string' && src.name.trim() ? src.name.trim() : null,
    category: typeof src.category === 'string' && src.category.trim() ? src.category.trim() : null,
    quantity: typeof src.quantity === 'number' && Number.isFinite(src.quantity) && src.quantity > 0 ? src.quantity : null,
    unit: typeof src.unit === 'string' && src.unit.trim() ? src.unit.trim() : null,
    price: typeof src.price === 'number' && Number.isFinite(src.price) && src.price > 0 ? src.price : null,
    currency: 'INR',
    ingredients: Array.isArray(src.ingredients)
      ? src.ingredients.filter((i) => typeof i === 'string' && i.trim()).map((i) => i.trim())
      : [],
    location: typeof src.location === 'string' && src.location.trim() ? src.location.trim() : null,
    photoUrl: typeof src.photoUrl === 'string' && src.photoUrl.trim() ? src.photoUrl.trim() : null,
    status: src.status === 'confirmed' ? 'confirmed' : 'collecting',
  };
}

function isCardComplete(card) {
  return Boolean(
    card.name &&
      card.quantity > 0 &&
      card.unit &&
      card.price > 0 &&
      card.ingredients.length > 0 &&
      card.location
  );
}

function countCompletedFields(card) {
  let count = 0;
  if (card.name) count++;
  if (card.quantity > 0 || card.unit) count++;
  if (card.price > 0) count++;
  if (card.ingredients && card.ingredients.length > 0) count++;
  if (card.location) count++;
  return count;
}

function buildPlainProductSummary(card) {
  const parts = [];
  if (card.name) parts.push(card.name);
  if (card.quantity && card.unit) parts.push(`${card.quantity} ${card.unit}`);
  if (card.price) parts.push(`${card.price} INR`);
  if (card.ingredients.length > 0) parts.push(`Ingredients: ${card.ingredients.join(', ')}`);
  if (card.location) parts.push(`From ${card.location}`);
  return parts.join(', ');
}

function storageKeyFor(cardId) {
  return `s2s_voice_history_v2_${cardId}`;
}

function readStoredMessages(cardId) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return [];
    const raw = window.sessionStorage.getItem(storageKeyFor(cardId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((m) => m && typeof m === 'object' && typeof m.text === 'string' && m.role !== 'error')
      : [];
  } catch {
    return [];
  }
}

function writeStoredMessages(cardId, messages) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    const clean = messages.filter((m) => m && m.role !== 'error' && !m.pending);
    window.sessionStorage.setItem(storageKeyFor(cardId), JSON.stringify(clean));
  } catch {
    // Ignore storage quota or private mode restrictions.
  }
}

function LanguageSwitcher({ currentLanguage, onSelect, ariaLabel }) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex flex-wrap items-center gap-1.5 shrink-0"
    >
      {SUPPORTED_LANGUAGES.map((lang) => {
        const active = currentLanguage === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onSelect(lang.code)}
            aria-pressed={active}
            className={`min-h-[34px] px-3 py-1 rounded-xl text-xs sm:text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32]/40 active:scale-95 text-center ${
              active
                ? 'bg-[#2E7D32] text-white shadow-xs'
                : 'bg-[#F4B400]/20 text-gray-900 border border-[#F4B400] hover:bg-[#F4B400]/35'
            }`}
          >
            {lang.label}
          </button>
        );
      })}
    </div>
  );
}

function ProductSummary({ card, strings }) {
  const confirmed = card.status === 'confirmed';

  const rows = [
    { key: 'name', label: strings.fields.name, value: card.name },
    {
      key: 'quantityUnit',
      label: strings.fields.quantityUnit,
      value:
        card.quantity && card.unit
          ? `${card.quantity} ${card.unit}`
          : card.quantity
            ? String(card.quantity)
            : card.unit,
    },
    {
      key: 'price',
      label: strings.fields.price,
      value: card.price ? `${card.price} ${strings.rupeesSuffix}` : null,
    },
    {
      key: 'ingredients',
      label: strings.fields.ingredients,
      value: card.ingredients && card.ingredients.length > 0 ? card.ingredients.join(', ') : null,
    },
    { key: 'location', label: strings.fields.location, value: card.location },
  ];

  const doneCount = rows.filter((r) => Boolean(r.value)).length;

  return (
    <section
      aria-label={strings.summaryTitle}
      className={`rounded-2xl border-2 p-3 sm:p-3.5 bg-white shadow-xs ${
        confirmed ? 'border-[#2E7D32]' : 'border-[#F4B400]/60'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h2 className="text-base sm:text-lg font-bold text-gray-900">{strings.summaryTitle}</h2>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-sm font-semibold bg-[#F4B400] text-gray-900">
            {(strings.doneOfFive || strings.doneOfSix).replace('{n}', String(doneCount))}
          </span>
          {confirmed && (
            <span className="px-2.5 py-0.5 rounded-full text-sm font-semibold bg-[#2E7D32] text-white">
              {strings.confirmedBadge}
            </span>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-1.5 text-base">
        {rows.map((row) => {
          const filled = Boolean(row.value);
          return (
            <div
              key={row.key}
              className="flex items-start gap-1.5 rounded-xl bg-gray-50 px-2.5 py-1.5 min-w-0"
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 font-bold text-sm ${filled ? 'text-[#2E7D32]' : 'text-gray-400'}`}
              >
                {filled ? '✓' : '—'}
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-medium text-gray-500 truncate">{row.label}</dt>
                <dd className="text-sm sm:text-base font-semibold text-gray-900 truncate">
                  {filled ? row.value : '—'}
                </dd>
              </div>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function MessageBubble({ message, strings, copiedId, onCopy, onRetry, onReplayTranslation, disabled }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[90%] rounded-2xl bg-[#F4B400]/25 border border-[#F4B400] px-3.5 py-2.5 text-base text-gray-900 shadow-xs">
          <span className="sr-only">{strings.youLabel}: </span>
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
        </div>
      </div>
    );
  }

  if (message.role === 'translation') {
    const langName = getLangDisplayName(message.targetLanguage);
    const isCopied = copiedId === message.id;
    return (
      <div className="flex justify-start">
        <div className="max-w-[92%] rounded-2xl bg-white border-2 border-[#2E7D32] px-3.5 py-2.5 text-base text-gray-900 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-sm font-bold text-[#2E7D32]">
              {strings.translationLabel} ({langName})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onReplayTranslation(message)}
                aria-label={`${strings.replay} (${langName})`}
                className="min-h-[40px] px-2.5 py-1 rounded-xl border border-[#2E7D32] text-sm font-semibold text-[#2E7D32] hover:bg-[#2E7D32]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32]/40"
              >
                🔊 {strings.replay}
              </button>
              <button
                type="button"
                onClick={() => onCopy(message)}
                aria-label={`${strings.copy} (${langName})`}
                className="min-h-[40px] px-2.5 py-1 rounded-xl bg-[#F4B400] text-sm font-semibold text-gray-900 hover:bg-[#F4B400]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32]/40"
              >
                {isCopied ? strings.copied : strings.copy}
              </button>
            </div>
          </div>
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
        </div>
      </div>
    );
  }

  if (message.role === 'error') {
    return (
      <div className="flex justify-start" role="alert">
        <div className="max-w-[92%] rounded-2xl border-2 border-red-400 bg-red-50 px-3.5 py-2.5 text-base text-gray-900 shadow-xs space-y-2">
          <p className="font-medium text-red-900 text-sm sm:text-base">{message.text}</p>
          {message.retryText && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onRetry(message)}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#256628] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32]/40"
            >
              {strings.retry}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="relative overflow-hidden max-w-[90%] rounded-2xl bg-white border border-gray-200 pl-4 pr-3.5 py-2.5 text-base text-gray-900 shadow-xs">
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#2E7D32]" aria-hidden="true" />
        <span className="sr-only">{strings.assistantLabel}: </span>
        <p className="whitespace-pre-wrap break-words leading-relaxed">{message.text}</p>
      </div>
    </div>
  );
}

function SpeakingBar({ uiStatus, hasReplayable, strings, onStop, onReplay }) {
  if (uiStatus !== 'speaking' && !hasReplayable) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {uiStatus === 'speaking' ? (
        <div className="flex items-center justify-between gap-3 w-full rounded-xl bg-[#2E7D32]/10 border border-[#2E7D32] px-4 py-2">
          <div className="flex items-center gap-2 text-lg font-semibold text-[#2E7D32]">
            <span className="inline-flex items-end gap-1 h-5" aria-hidden="true">
              <span className="w-1.5 h-3 bg-[#2E7D32] rounded-full animate-pulse" />
              <span className="w-1.5 h-5 bg-[#2E7D32] rounded-full animate-pulse" />
              <span className="w-1.5 h-3.5 bg-[#2E7D32] rounded-full animate-pulse" />
            </span>
            <span>{strings.speaking}</span>
          </div>
          <button
            type="button"
            onClick={onStop}
            className="min-h-[48px] px-4 py-2 rounded-xl bg-red-700 text-white text-lg font-semibold hover:bg-red-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2E7D32]/40"
          >
            {strings.stopSpeaking}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onReplay}
          className="min-h-[48px] px-4 py-2 rounded-xl border-2 border-[#2E7D32] bg-white text-[#2E7D32] text-lg font-semibold hover:bg-[#2E7D32]/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2E7D32]/40"
        >
          🔊 {strings.replay}
        </button>
      )}
    </div>
  );
}

function ChipRow({ card, strings, disabled, onChipSend }) {
  if (disabled) return null;

  if (isCardComplete(card) && card.status === 'collecting') {
    return (
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onChipSend(strings.confirmYesText)}
          className="flex-1 min-w-[140px] min-h-[56px] px-4 py-3 rounded-xl bg-[#2E7D32] text-white text-lg font-bold hover:bg-[#256628] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2E7D32]/40"
        >
          ✓ {strings.yesCorrect}
        </button>
        <button
          type="button"
          onClick={() => onChipSend(strings.confirmNoText)}
          className="flex-1 min-w-[140px] min-h-[56px] px-4 py-3 rounded-xl bg-[#F4B400] text-gray-900 text-lg font-bold hover:bg-[#F4B400]/85 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2E7D32]/40"
        >
          {strings.noChange}
        </button>
      </div>
    );
  }

  if (card.name && (!card.quantity || !card.unit)) {
    return (
      <div className="flex flex-wrap gap-2">
        {UNIT_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => onChipSend(chip)}
            className="min-h-[48px] px-4 py-2 rounded-full bg-[#F4B400]/25 border border-[#F4B400] text-gray-900 text-lg font-semibold hover:bg-[#F4B400]/45 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2E7D32]/40"
          >
            {chip}
          </button>
        ))}
      </div>
    );
  }

  return null;
}

function VoiceChat() {
  const app = useApp() || {};
  const language = SUPPORTED_LANGUAGES.some((l) => l.code === app.language) ? app.language : 'en';
  const setLanguage = app.setLanguage;
  const rawProductCard = app.productCard;
  const setProductCard = app.setProductCard;
  const setStep = app.setStep;

  const fallbackIdRef = useRef(`p-${Date.now().toString(36)}`);
  const card = useMemo(
    () => normalizeClientCard(rawProductCard, language, fallbackIdRef.current),
    [rawProductCard, language]
  );

  const strings = getStrings(language);

  const [messages, setMessages] = useState(() => readStoredMessages(card.id));
  const [input, setInput] = useState('');
  const [uiStatus, setUiStatus] = useState('idle'); // idle | thinking | speaking | error
  const [hasStarted, setHasStarted] = useState(() => readStoredMessages(card.id).length > 0);
  const [voiceNotice, setVoiceNotice] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const mountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const reqSeqRef = useRef(0);
  const abortRef = useRef(null);
  const primedRef = useRef(false);
  const prevStatusRef = useRef(card.status);
  const prevCardIdRef = useRef(card.id);
  const handledResponsesRef = useRef(new Set());
  const pendingNavTimerRef = useRef(null);
  const navCancelledRef = useRef(false);
  const noticedVoiceLangsRef = useRef(new Set());

  const inputRef = useRef(null);
  const logEndRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      navCancelledRef.current = true;
      if (pendingNavTimerRef.current) clearTimeout(pendingNavTimerRef.current);
      if (abortRef.current) abortRef.current.abort();
      stopSpeaking();
    };
  }, []);

  // Reload local history when switching to a different product id.
  useEffect(() => {
    if (prevCardIdRef.current !== card.id) {
      prevCardIdRef.current = card.id;
      reqSeqRef.current += 1;
      if (abortRef.current) abortRef.current.abort();
      stopSpeaking();
      prevStatusRef.current = card.status;
      const loaded = readStoredMessages(card.id);
      setMessages(loaded);
      setHasStarted(loaded.length > 0);
      setUiStatus('idle');
    }
  }, [card.id, card.status]);

  useEffect(() => {
    writeStoredMessages(card.id, messages);
  }, [card.id, messages]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [messages, uiStatus]);

  // Auto-grow textarea cleanly.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  // Once speak part is confirmed, proceed to photo automatically by default
  useEffect(() => {
    if (card?.status === 'confirmed' && !pendingNavTimerRef.current) {
      const timer = setTimeout(() => {
        if (mountedRef.current && card?.status === 'confirmed') {
          navigateSafely('photo', null);
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [card?.status]);

  const focusInput = () => {
    setTimeout(() => {
      if (mountedRef.current) {
        inputRef.current?.focus();
      }
    }, 0);
  };

  const cancelPendingNav = () => {
    navCancelledRef.current = true;
    if (pendingNavTimerRef.current) {
      clearTimeout(pendingNavTimerRef.current);
      pendingNavTimerRef.current = null;
    }
  };

  const speakWithState = async (text, langCode) => {
    if (!text) return { spoken: false, reason: 'error' };
    if (mountedRef.current) setUiStatus('speaking');
    const result = await speak(text, langCode);
    if (mountedRef.current) {
      setUiStatus((prev) => (prev === 'speaking' ? 'idle' : prev));
      if (
        (result.reason === 'no-voice' || result.reason === 'unsupported') &&
        !noticedVoiceLangsRef.current.has(langCode)
      ) {
        noticedVoiceLangsRef.current.add(langCode);
        setVoiceNotice(getStrings(langCode).noVoiceNotice);
      }
    }
    return result;
  };

  const navigateSafely = (destination, command) => {
    if (!mountedRef.current) return;
    try {
      if (command) {
        window.dispatchEvent(new CustomEvent('s2s:command', { detail: command }));
      }
      if (typeof setStep === 'function') {
        setStep(destination);
      } else {
        throw new Error('setStep unavailable');
      }
    } catch {
      if (mountedRef.current) {
        setMessages((prev) => [
          ...prev,
          { id: `nav-err-${Date.now()}`, role: 'assistant', text: strings.navFallback, language },
        ]);
      }
    }
  };

  const handleLanguageChange = (nextLang) => {
    cancelPendingNav();
    stopSpeaking();
    setVoiceNotice(null);
    if (typeof setLanguage === 'function') {
      setLanguage(nextLang);
    }
    if (rawProductCard && typeof rawProductCard === 'object' && typeof setProductCard === 'function') {
      setProductCard({ ...card, language: nextLang });
    }
    focusInput();
  };

  const handleTapStart = async () => {
    primedRef.current = true;
    primeSpeech();
    setHasStarted(true);
    focusInput();
    await speakWithState(strings.greeting, language);
  };

  const handleStopSpeaking = () => {
    cancelPendingNav();
    stopSpeaking();
    setUiStatus('idle');
    focusInput();
  };

  const lastSpeakableMsg = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.role === 'assistant' || m.role === 'translation') return m;
    }
    return null;
  }, [messages]);

  const handleReplayLast = async () => {
    if (!lastSpeakableMsg) return;
    primeSpeech();
    focusInput();
    const langToUse =
      lastSpeakableMsg.role === 'translation'
        ? lastSpeakableMsg.targetLanguage
        : lastSpeakableMsg.language || language;
    await speakWithState(lastSpeakableMsg.text, langToUse);
  };

  const handleReplayTranslation = async (msg) => {
    primeSpeech();
    focusInput();
    await speakWithState(msg.text, msg.targetLanguage || language);
  };

  const handleCopy = async (msg) => {
    try {
      await navigator.clipboard?.writeText(msg.text);
      setCopiedId(msg.id);
      setTimeout(() => {
        if (mountedRef.current) setCopiedId((prev) => (prev === msg.id ? null : prev));
      }, 1800);
    } catch {
      // Ignore clipboard failure on unsupported browsers.
    }
  };

  const runTranslateCommand = async (nextCard, targetLanguage) => {
    const curStrings = getStrings(language);
    if (!nextCard.name) {
      setMessages((prev) => [
        ...prev,
        { id: `tr-empty-${Date.now()}`, role: 'assistant', text: curStrings.nothingToTranslate, language },
      ]);
      await speakWithState(curStrings.nothingToTranslate, language);
      return;
    }

    const summary = buildPlainProductSummary(nextCard);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: summary, targetLanguage }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || typeof data.text !== 'string') {
        throw new Error('translate_failed');
      }
      const trMsg = {
        id: `tr-${Date.now()}`,
        role: 'translation',
        text: data.text,
        targetLanguage,
      };
      if (mountedRef.current) {
        setMessages((prev) => [...prev, trMsg]);
        await speakWithState(data.text, targetLanguage);
      }
    } catch {
      if (mountedRef.current) {
        setMessages((prev) => [
          ...prev,
          { id: `tr-err-${Date.now()}`, role: 'error', text: curStrings.serverError },
        ]);
      }
    }
  };

  const sendMessage = async (textOverride = null, retryErrorId = null) => {
    const textToSend = (textOverride !== null ? textOverride : input).trim();
    if (!textToSend) return;
    if (inFlightRef.current) return;

    inFlightRef.current = true;
    cancelPendingNav();
    stopSpeaking();

    if (!primedRef.current) {
      primedRef.current = true;
      primeSpeech();
    }

    setHasStarted(true);
    setUiStatus('thinking');
    if (textOverride === null) {
      setInput('');
    }
    focusInput();

    const seq = ++reqSeqRef.current;
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // Build history from completed successful messages only (exclude error, translation, pending).
    const history = messages
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.pending)
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text }));

    const userMsgId = retryErrorId ? null : `u-${Date.now()}-${seq}`;
    setMessages((prev) => {
      const filtered = retryErrorId ? prev.filter((m) => m.id !== retryErrorId) : prev;
      if (!userMsgId) return filtered;
      return [...filtered, { id: userMsgId, role: 'user', text: textToSend, pending: true }];
    });

    let data = null;
    let response = null;
    try {
      response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          history,
          productCard: card,
          userText: textToSend,
        }),
        signal: controller.signal,
      });

      data = await response.json().catch(() => null);
    } catch (err) {
      inFlightRef.current = false;
      if (err?.name === 'AbortError') return;
      if (!mountedRef.current || seq !== reqSeqRef.current) return;
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}-${seq}`,
          role: 'error',
          text: strings.networkError,
          retryText: textToSend,
        },
      ]);
      setUiStatus('error');
      return;
    }

    inFlightRef.current = false;

    if (!mountedRef.current || seq !== reqSeqRef.current) return;

    if (!response.ok || !data || typeof data.reply !== 'string' || !data.productCard) {
      const errCode = data?.error;
      let friendly = strings.serverError;
      if (errCode === 'NO_API_KEY') friendly = strings.noApiKey;
      else if (errCode === 'TIMEOUT' || response.status === 504) friendly = strings.timeoutError;
      else if (typeof data?.reply === 'string' && data.reply.trim()) friendly = data.reply;

      setMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}-${seq}`, role: 'error', text: friendly, retryText: textToSend },
      ]);
      setUiStatus('error');
      return;
    }

    const nextCard = normalizeClientCard(data.productCard, data.productCard.language || language, card.id);
    const wasConfirmed = prevStatusRef.current === 'confirmed';
    const newlyConfirmed = !wasConfirmed && nextCard.status === 'confirmed';
    prevStatusRef.current = nextCard.status;

    if (typeof setProductCard === 'function') {
      setProductCard(nextCard);
    }

    const assistantMsg = {
      id: `a-${Date.now()}-${seq}`,
      role: 'assistant',
      text: data.reply,
      language,
    };

    setMessages((prev) => [
      ...prev.map((m) => (m.id === userMsgId || m.pending ? { ...m, pending: false } : m)),
      assistantMsg,
    ]);

    const speechPromise = speakWithState(data.reply, language);

    if (handledResponsesRef.current.has(seq)) return;
    handledResponsesRef.current.add(seq);

    const cmd = data.command && typeof data.command === 'object' ? data.command : null;
    let navDest = null;
    let navCmd = null;
    const isConfirmed = nextCard.status === 'confirmed';

    if (cmd) {
      if ((cmd.type === 'take_photo' || cmd.type === 'retake_photo' || cmd.type === 'next') && isConfirmed) {
        navDest = 'photo';
        navCmd = cmd;
      } else if ((cmd.type === 'caption' || cmd.type === 'make_listing' || cmd.type === 'publish') && isConfirmed) {
        navDest = 'listing';
        navCmd = cmd;
      } else if (cmd.type === 'insights') {
        navDest = 'dashboard';
        navCmd = cmd;
      } else if (cmd.type === 'translate' && cmd.args?.language) {
        await speechPromise;
        if (mountedRef.current && seq === reqSeqRef.current) {
          await runTranslateCommand(nextCard, cmd.args.language);
        }
        return;
      }
    }

    // Only move to Photo after ALL details are collected and confirmed.
    if (!navDest && (newlyConfirmed || isConfirmed)) {
      navDest = 'photo';
    }

    if (navDest) {
      navCancelledRef.current = false;
      const maxWait = new Promise((resolve) => {
        pendingNavTimerRef.current = setTimeout(resolve, 3000);
      });
      await Promise.race([speechPromise, maxWait]);
      if (pendingNavTimerRef.current) {
        clearTimeout(pendingNavTimerRef.current);
        pendingNavTimerRef.current = null;
      }
      if (mountedRef.current && !navCancelledRef.current) {
        navigateSafely(navDest, navCmd);
      }
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    if (val.length > 0 && uiStatus === 'speaking') {
      cancelPendingNav();
      stopSpeaking();
      setUiStatus('idle');
    }
    setInput(val);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent?.isComposing) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleNextPhotoNow = () => {
    cancelPendingNav();
    stopSpeaking();
    navigateSafely('photo', null);
  };

  return (
    <div className="w-full flex-1 bg-transparent text-gray-900 flex flex-col min-h-0">
      <div className="w-full max-w-6xl mx-auto flex-1 flex flex-col lg:flex-row gap-4 sm:gap-6 py-2 sm:py-3 min-h-0">
        {/* Left Column: Product Summary & Info (Desktop: 5/12 width) */}
        <div className="w-full lg:w-5/12 shrink-0 flex flex-col gap-3">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 leading-tight">{strings.title}</h1>
              <p className="text-sm sm:text-base text-gray-700 leading-snug mt-0.5">{strings.subtitle}</p>
            </div>
            <div className="shrink-0">
              <LanguageSwitcher
                currentLanguage={language}
                onSelect={handleLanguageChange}
                ariaLabel={strings.langGroupLabel}
              />
            </div>
          </header>

          <ProductSummary card={card} strings={strings} />

          {card.status === 'confirmed' && (
            <div className="rounded-2xl border-2 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition border-[#2E7D32] bg-[#2E7D32]/10 animate-pulse">
              <p className="text-sm sm:text-base font-bold text-[#2E7D32]">
                ✓ {strings.confirmedBanner} — Moving to photo...
              </p>
              <button
                type="button"
                onClick={handleNextPhotoNow}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm sm:text-base font-bold hover:bg-[#256628] shadow-xs active:scale-95 transition shrink-0 flex items-center justify-center gap-2"
              >
                <span>📷</span>
                <span>{strings.nextPhoto || 'Next: Photo'} →</span>
              </button>
            </div>
          )}

          {voiceNotice && (
            <div
              role="status"
              className="rounded-xl border border-[#F4B400] bg-[#F4B400]/20 px-3.5 py-2.5 text-sm sm:text-base font-medium text-gray-900"
            >
              {voiceNotice}
            </div>
          )}
        </div>

        {/* Right Column: Conversation Log & Pinned Wispr Input (Desktop: 7/12 width, flexes to fill available height) */}
        <div className="w-full lg:w-7/12 flex-1 flex flex-col gap-2.5 min-h-[400px] lg:min-h-0">
          <main
            aria-label={strings.chatLogLabel}
            aria-live="polite"
            className="flex-1 min-h-[160px] max-h-[38vh] lg:max-h-none overflow-y-auto rounded-2xl border border-gray-200 bg-[#FAF8F5] p-3 sm:p-4 space-y-2.5 shadow-inner"
          >
            <div className="w-full">
              <div className="relative overflow-hidden w-full rounded-2xl bg-white border border-gray-200 pl-4 pr-3.5 py-3 text-base text-gray-900 shadow-xs space-y-2.5">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#2E7D32]" aria-hidden="true" />
                <p className="whitespace-pre-wrap break-words leading-relaxed">{strings.greeting}</p>
                {!hasStarted && messages.length === 0 && (
                  <button
                    type="button"
                    onClick={handleTapStart}
                    className="w-full min-h-[44px] px-5 py-2 rounded-xl bg-[#2E7D32] text-white text-base font-bold hover:bg-[#256628] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2E7D32]/40 shadow-xs active:scale-95 transition flex items-center justify-center gap-2"
                  >
                    <span>🔊</span>
                    <span>{strings.tapToStart}</span>
                  </button>
                )}
              </div>
            </div>

            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                strings={strings}
                copiedId={copiedId}
                onCopy={handleCopy}
                onRetry={(m) => sendMessage(m.retryText, m.id)}
                onReplayTranslation={handleReplayTranslation}
                disabled={uiStatus === 'thinking'}
              />
            ))}

            {uiStatus === 'thinking' && (
              <div className="flex justify-start items-center">
                <div className="rounded-2xl bg-gray-100 px-4 py-2.5 text-base font-medium text-gray-700 flex items-center gap-2">
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="w-2 h-2 rounded-full bg-[#2E7D32] animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-[#2E7D32] animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-[#2E7D32] animate-bounce" />
                  </span>
                  <span>{strings.thinking}</span>
                </div>
              </div>
            )}

            <div ref={logEndRef} />
          </main>

          <SpeakingBar
            uiStatus={uiStatus}
            hasReplayable={Boolean(lastSpeakableMsg)}
            strings={strings}
            onStop={handleStopSpeaking}
            onReplay={handleReplayLast}
          />

          <ChipRow
            card={card}
            strings={strings}
            disabled={uiStatus === 'thinking'}
            onChipSend={(text) => sendMessage(text)}
          />

          {/* Wispr Input Section pinned at bottom */}
          <section className="shrink-0 rounded-2xl border-2 border-[#F4B400] bg-white p-2.5 sm:p-3 shadow-xs space-y-1.5">
            <p className="text-sm sm:text-base font-bold text-gray-900">{strings.wisprHint}</p>
            <p className="text-xs sm:text-sm text-gray-600">{strings.wisprSubhint}</p>

            <div className="flex flex-col sm:flex-row gap-2 items-stretch">
              <textarea
                ref={inputRef}
                autoFocus
                rows={2}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={strings.inputPlaceholder}
                aria-label={strings.inputLabel}
                className="flex-1 min-h-[48px] w-full resize-none rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-base text-gray-900 placeholder:text-gray-500 focus-visible:outline-none focus-visible:border-[#2E7D32] focus-visible:ring-2 focus-visible:ring-[#2E7D32]/30"
              />
              <button
                type="button"
                disabled={uiStatus === 'thinking' || !input.trim()}
                onClick={() => sendMessage()}
                aria-label={strings.send}
                className="min-h-[48px] sm:min-w-[100px] px-5 py-2 rounded-xl bg-[#2E7D32] text-white text-base font-bold hover:bg-[#256628] disabled:bg-gray-300 disabled:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32]/40 active:scale-95 transition shrink-0"
              >
                {uiStatus === 'thinking' ? strings.sending : strings.send}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export { VoiceChat };
export default VoiceChat;
