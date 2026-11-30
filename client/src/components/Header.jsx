import React, { useState } from 'react';
import { useApp, VALID_LANGUAGES } from '../context/AppState.jsx';

const LANGUAGE_LABELS = {
  ta: { native: 'தமிழ்', label: 'Tamil' },
  hi: { native: 'हिंदी', label: 'Hindi' },
  te: { native: 'తెలుగు', label: 'Telugu' },
  en: { native: 'English', label: 'English' },
};

const HEADER_TEXT = {
  ta: {
    subtitle: 'குரல் வழி விற்பனை உதவியாளர்',
    demo: 'மாதிரி',
    chooseLang: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    changeLangAria: 'மொழியை மாற்றவும்',
    helpAria: 'உதவி மற்றும் அறிமுகம்',
  },
  hi: {
    subtitle: 'बोलकर बेचने वाली सहायक',
    demo: 'डेमो',
    chooseLang: 'भाषा चुनें',
    changeLangAria: 'भाषा बदलें',
    helpAria: 'मदद और परिचय',
  },
  te: {
    subtitle: 'వాయిస్ ఆధారిత విక్రయ సహాయకుడు',
    demo: 'డెమో',
    chooseLang: 'భాషను ఎంచుకోండి',
    changeLangAria: 'భాషను మార్చండి',
    helpAria: 'సహాయం మరియు పరిచయం',
  },
  en: {
    subtitle: 'Voice-First Selling Assistant',
    demo: 'Demo',
    chooseLang: 'Choose Language',
    changeLangAria: 'Change language',
    helpAria: 'Help & Intro',
  },
};

export default function Header({ onOpenWelcome }) {
  const { language, setLanguage, isDemoMode } = useApp();
  const [showLangMenu, setShowLangMenu] = useState(false);

  const lang = ['ta', 'hi', 'te', 'en'].includes(language) ? language : 'ta';
  const t = HEADER_TEXT[lang] || HEADER_TEXT.ta;

  return (
    <header className="bg-white border-b-2 border-amber-100 px-4 sm:px-6 lg:px-8 py-3 shrink-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#2E7D32] flex items-center justify-center text-white text-xl sm:text-2xl shadow-xs shrink-0 border border-green-700">
            🌾
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-gray-900 leading-tight">
                Speak<span className="text-[#2E7D32]">_2_</span><span className="text-[#F4B400]">Sell</span>
              </h1>
              {isDemoMode && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#FFF8E1] border border-[#F4B400] text-gray-900 text-[11px] sm:text-xs font-extrabold uppercase tracking-wide">
                  {t.demo}
                </span>
              )}
            </div>
            <p className="text-[12px] sm:text-sm font-medium text-gray-600 truncate sm:overflow-visible max-w-[170px] sm:max-w-none">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Right side controls: Language pill & Demo quick-toggle */}
        <div className="flex items-center gap-2">
          {/* Language Selector Dropdown / Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowLangMenu((v) => !v)}
              aria-label={t.changeLangAria}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl border-2 border-gray-200 bg-[#FAF7F2] text-gray-800 text-sm font-bold min-h-[40px] hover:border-[#F4B400] transition active:scale-95"
            >
              <span>🌐</span>
              <span>{LANGUAGE_LABELS[language]?.native || 'Language'}</span>
              <span className="text-xs text-gray-600">▼</span>
            </button>

            {showLangMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowLangMenu(false)}
                />
                <div className="absolute right-0 mt-1.5 w-44 rounded-2xl bg-white border-2 border-[#F4B400] shadow-xl z-50 overflow-hidden py-1">
                  <div className="px-3 py-1.5 border-b border-gray-100 text-xs font-bold uppercase text-gray-600">
                    {t.chooseLang}
                  </div>
                  {VALID_LANGUAGES.map((langKey) => {
                    const active = language === langKey;
                    return (
                      <button
                        key={langKey}
                        type="button"
                        onClick={() => {
                          setLanguage(langKey);
                          setShowLangMenu(false);
                        }}
                        className={`w-full px-3 py-2 text-left flex items-center justify-between text-sm font-semibold transition ${
                          active
                            ? 'bg-[#2E7D32] text-white font-bold'
                            : 'text-gray-800 hover:bg-[#FFF8E1]'
                        }`}
                      >
                        <span>{LANGUAGE_LABELS[langKey].native}</span>
                        <span className={`text-xs ${active ? 'text-white' : 'text-gray-600'}`}>
                          {LANGUAGE_LABELS[langKey].label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Welcome Screen trigger icon */}
          {onOpenWelcome && (
            <button
              type="button"
              onClick={onOpenWelcome}
              aria-label={t.helpAria}
              title={t.helpAria}
              className="w-10 h-10 rounded-xl border-2 border-gray-200 bg-white flex items-center justify-center text-gray-700 hover:border-[#2E7D32] hover:text-[#2E7D32] text-sm font-bold active:scale-95 transition"
            >
              ℹ️
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
