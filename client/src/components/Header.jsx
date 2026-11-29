import React, { useState } from 'react';
import { useApp, VALID_LANGUAGES } from '../context/AppState.jsx';

const LANGUAGE_LABELS = {
  ta: { native: 'தமிழ்', label: 'Tamil' },
  hi: { native: 'हिंदी', label: 'Hindi' },
  te: { native: 'తెలుగు', label: 'Telugu' },
  en: { native: 'English', label: 'English' },
};

export default function Header({ onOpenWelcome, onInstall }) {
  const { language, setLanguage, isDemoMode, loadDemoProduct, resetProduct } = useApp();
  const [showLangMenu, setShowLangMenu] = useState(false);

  return (
    <header className="bg-white border-b-2 border-amber-100 px-4 py-3 sticky top-0 z-30 shadow-xs">
      <div className="max-w-md mx-auto flex items-center justify-between gap-2">
        {/* Logo and Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#2E7D32] flex items-center justify-center text-white text-xl shadow-xs shrink-0 border border-green-700">
            🌾
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-xl font-extrabold tracking-tight text-gray-900 leading-tight">
                Speak<span className="text-[#2E7D32]">_2_</span><span className="text-[#F4B400]">Sell</span>
              </h1>
              {isDemoMode && (
                <span className="px-2 py-0.5 rounded-md bg-[#FFF8E1] border border-[#F4B400] text-gray-900 text-[11px] font-extrabold uppercase tracking-wide">
                  Demo
                </span>
              )}
            </div>
            <p className="text-[12px] font-medium text-gray-600 truncate max-w-[170px]">
              Voice-First Selling Assistant
            </p>
          </div>
        </div>

        {/* Right side controls: Language pill & Demo quick-toggle */}
        <div className="flex items-center gap-1.5">
          {/* PWA Install Button if available */}
          {onInstall && (
            <button
              type="button"
              onClick={onInstall}
              title="Install App"
              aria-label="Install App"
              className="px-2.5 py-1.5 rounded-xl border-2 border-[#2E7D32] bg-green-50 text-[#2E7D32] text-xs font-bold min-h-[40px] flex items-center gap-1 active:scale-95 transition"
            >
              <span>📲</span>
              <span className="hidden xs:inline">Install</span>
            </button>
          )}

          {/* Language Selector Dropdown / Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowLangMenu((v) => !v)}
              aria-label="Change language"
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
                    Choose Language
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
              aria-label="Help & Intro"
              title="Help & Language Intro"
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
