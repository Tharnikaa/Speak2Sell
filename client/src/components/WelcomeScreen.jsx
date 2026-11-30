import React from 'react';
import { useApp } from '../context/AppState.jsx';

const LANGUAGES = [
  {
    code: 'ta',
    native: 'தமிழ்',
    english: 'Tamil',
    tagline: 'உங்கள் குரலில் பேசி உங்கள் தயாரிப்பை விற்று மகிழுங்கள்',
    greeting: 'வணக்கம்!',
  },
  {
    code: 'hi',
    native: 'हिंदी',
    english: 'Hindi',
    tagline: 'अपनी आवाज़ में बोलें और आसानी से अपना उत्पाद बेचें',
    greeting: 'नमस्ते!',
  },
  {
    code: 'te',
    native: 'తెలుగు',
    english: 'Telugu',
    tagline: 'మీ స్వంత భాషలో మాట్లాడి సులభంగా విక్రయించండి',
    greeting: 'నమస్కారం!',
  },
  {
    code: 'en',
    native: 'English',
    english: 'English',
    tagline: 'Sell your homemade products just by speaking in your voice',
    greeting: 'Welcome!',
  },
];

const WELCOME_TEXT = {
  ta: {
    badge: 'குரல் வழி விற்பனை',
    desc: 'சுயஉதவிக்குழுக்கள், பெண் உற்பத்தியாளர்கள் மற்றும் விவசாயிகளுக்காக உருவாக்கப்பட்டது. உங்கள் தயாரிப்பைப் பற்றி பேசினாலே போதும் — புகைப்படமும் பட்டியல் விவரங்களும் தானாக தயாராகும்.',
    chooseTitle: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
    langCount: '4 மொழிகள்',
    startVoice: 'குரல் மூலம் தொடங்கவும்',
    demoTitle: 'மாதிரி முறை (உடனே பார்க்க)',
    demoDesc: 'புகைப்பட வழிகாட்டி மற்றும் பட்டியல் திரைகளை உடனே பார்க்க "வீட்டில் செய்த ராகி மாவு" ஏற்றப்படுகிறது.',
    runDemo: 'மாதிரியைத் தொடங்கு',
    demoBadge: 'மாதிரி',
  },
  hi: {
    badge: 'बोलकर बेचना',
    desc: 'स्वयं सहायता समूहों, महिला गृह-उत्पादकों और किसानों के लिए तैयार। बस अपने उत्पाद के बारे में बोलें — फोटो और लिस्टिंग अपने आप बन जाएंगे।',
    chooseTitle: 'अपनी भाषा चुनें',
    langCount: '4 भाषाएं',
    startVoice: 'बोलकर शुरू करें',
    demoTitle: 'डेमो मोड (तुरंत देखें)',
    demoDesc: 'फोटो कोच और लिस्टिंग तुरंत जांचने के लिए "घर का बना रागी आटा" पहले से लोड किया गया है।',
    runDemo: 'डेमो चलाएं',
    demoBadge: 'डेमो',
  },
  te: {
    badge: 'వాయిస్ ద్వారా విక్రయం',
    desc: 'మహిళా ఉత్పత్తిదారులు, రైతులు మరియు స్వయం సహాయక సంఘాల సభ్యుల కోసం రూపొందించబడింది. మీరు తయారుచేసే దాని గురించి మాట్లాడండి — మేము ఫోటోలు మరియు జాబితాలను సృష్టిస్తాము.',
    chooseTitle: 'మీ భాషను ఎంచుకోండి',
    langCount: '4 భాషలు',
    startVoice: 'వాయిస్‌తో ప్రారంభించండి',
    demoTitle: 'డెమో మోడ్ (త్వరిత సమీక్ష)',
    demoDesc: 'ఫోటో కోచ్ మరియు లిస్టింగ్‌ను వెంటనే పరీక్షించడానికి "ఇంట్లో తయారుచేసిన రాగి పిండి" ప్రీ-ఫిల్ చేయబడింది.',
    runDemo: 'డెమో నడపండి',
    demoBadge: 'డెమో',
  },
  en: {
    badge: 'Voice-First Selling',
    desc: "Designed for women home-producers, farmers, and SHG members. Simply speak what you make — we'll create your photos and listings.",
    chooseTitle: 'Choose Your Language',
    langCount: '4 Languages',
    startVoice: 'Start with Voice',
    demoTitle: 'Demo Mode (Quick Review)',
    demoDesc: 'Loads pre-filled "Homemade ragi flour" to test Photo Coach & Listing immediately.',
    runDemo: 'Run Demo',
    demoBadge: 'Demo',
  },
};

export default function WelcomeScreen({ onContinue }) {
  const { language, setLanguage, loadDemoProduct, setHasSeenWelcome } = useApp();

  const lang = ['ta', 'hi', 'te', 'en'].includes(language) ? language : 'ta';
  const currentLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const t = WELCOME_TEXT[lang] || WELCOME_TEXT.ta;

  const handleSelectLanguage = (code) => {
    setLanguage(code);
  };

  const handleStart = () => {
    setHasSeenWelcome(true);
    if (onContinue) onContinue();
  };

  const handleStartDemo = () => {
    loadDemoProduct('photo');
    setHasSeenWelcome(true);
    if (onContinue) onContinue();
  };

  return (
    <div className="w-full max-w-3xl lg:max-w-4xl mx-auto p-4 sm:p-8 space-y-8 text-gray-900">
      {/* Hero Welcome Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#FFF8E1] to-white border-2 border-[#F4B400] shadow-sm text-center space-y-4">
        <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-3xl bg-[#2E7D32] text-white flex items-center justify-center text-3xl sm:text-4xl shadow-sm border-2 border-green-700">
          🌾
        </div>

        <div className="space-y-1">
          <span className="inline-block px-3 py-1 rounded-full bg-[#2E7D32] text-white text-xs sm:text-sm font-bold uppercase tracking-wider">
            {t.badge}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Speak<span className="text-[#2E7D32]">_2_</span><span className="text-[#F4B400]">Sell</span>
          </h2>
        </div>

        <p className="text-lg sm:text-xl font-semibold text-gray-800 leading-snug max-w-2xl mx-auto">
          {currentLang.greeting} {currentLang.tagline}
        </p>

        <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
          {t.desc}
        </p>
      </div>

      {/* Language Selection Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-lg sm:text-xl font-extrabold text-gray-900">
            {t.chooseTitle}
          </h3>
          <span className="text-xs sm:text-sm font-bold text-[#2E7D32] bg-green-50 px-3 py-1 rounded-md border border-green-200">
            {t.langCount}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {LANGUAGES.map((item) => {
            const isSelected = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleSelectLanguage(item.code)}
                className={`p-4 sm:p-5 rounded-2xl border-2 text-left transition-all active:scale-98 min-h-[90px] sm:min-h-[105px] flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#2E7D32] text-white border-[#1b5e20] shadow-md ring-2 ring-[#2E7D32]/30'
                    : 'bg-white text-gray-900 border-gray-200 hover:border-[#F4B400] shadow-xs hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-2xl sm:text-3xl font-bold">{item.native}</span>
                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-white text-[#2E7D32] flex items-center justify-center text-xs font-extrabold">
                      ✓
                    </span>
                  )}
                </div>
                <span className={`text-sm sm:text-base font-semibold ${isSelected ? 'text-green-100' : 'text-gray-600'}`}>
                  {item.english}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="space-y-4 pt-2">
        <button
          type="button"
          onClick={handleStart}
          className="w-full py-4 px-6 rounded-2xl bg-[#2E7D32] text-white font-extrabold text-xl shadow-md min-h-[62px] flex items-center justify-center gap-2 hover:bg-[#256628] active:scale-98 transition"
        >
          <span>🎙️</span>
          <span>{t.startVoice}</span>
        </button>

        {/* Demo Mode Quick Access */}
        <div className="p-4 rounded-2xl bg-white border-2 border-dashed border-[#F4B400] flex items-center justify-between gap-3 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 text-sm">{t.demoTitle}</span>
              <span className="px-2 py-0.5 rounded-full bg-[#FFF8E1] border border-[#F4B400] text-gray-900 text-[10px] font-extrabold uppercase">
                {t.demoBadge}
              </span>
            </div>
            <p className="text-xs text-gray-600">
              {t.demoDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={handleStartDemo}
            className="px-3.5 py-2.5 rounded-xl bg-[#F4B400] text-gray-900 font-bold text-sm min-h-[46px] shrink-0 active:scale-95 transition shadow-xs"
          >
            {t.runDemo}
          </button>
        </div>
      </div>
    </div>
  );
}
