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

export default function WelcomeScreen({ onContinue }) {
  const { language, setLanguage, loadDemoProduct, setHasSeenWelcome } = useApp();

  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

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
    <div className="w-full max-w-md mx-auto p-4 space-y-6 text-gray-900">
      {/* Hero Welcome Card */}
      <div className="p-6 rounded-3xl bg-linear-to-b from-[#FFF8E1] to-white border-2 border-[#F4B400] shadow-sm text-center space-y-3">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-[#2E7D32] text-white flex items-center justify-center text-3xl shadow-sm border-2 border-green-700">
          🌾
        </div>

        <div className="space-y-1">
          <span className="inline-block px-3 py-1 rounded-full bg-[#2E7D32] text-white text-xs font-bold uppercase tracking-wider">
            Voice-First Selling
          </span>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Speak<span className="text-[#2E7D32]">_2_</span><span className="text-[#F4B400]">Sell</span>
          </h2>
        </div>

        <p className="text-lg font-semibold text-gray-800 leading-snug">
          {currentLang.greeting} {currentLang.tagline}
        </p>

        <p className="text-sm text-gray-600">
          Designed for women home-producers, farmers, and SHG members. Simply speak what you make — we'll create your photos and listings.
        </p>
      </div>

      {/* Language Selection Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-lg font-extrabold text-gray-900">
            Choose Your Language / மொழியைத் தேர்ந்தெடுக்கவும்
          </h3>
          <span className="text-xs font-bold text-[#2E7D32] bg-green-50 px-2 py-1 rounded-md border border-green-200">
            4 Languages
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {LANGUAGES.map((item) => {
            const isSelected = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleSelectLanguage(item.code)}
                className={`p-4 rounded-2xl border-2 text-left transition-all active:scale-98 min-h-[90px] flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#2E7D32] text-white border-[#1b5e20] shadow-md ring-2 ring-[#2E7D32]/30'
                    : 'bg-white text-gray-900 border-gray-200 hover:border-[#F4B400] shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-2xl font-bold">{item.native}</span>
                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-white text-[#2E7D32] flex items-center justify-center text-xs font-extrabold">
                      ✓
                    </span>
                  )}
                </div>
                <span className={`text-sm font-semibold ${isSelected ? 'text-green-100' : 'text-gray-600'}`}>
                  {item.english}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={handleStart}
          className="w-full py-4 px-6 rounded-2xl bg-[#2E7D32] text-white font-extrabold text-xl shadow-md min-h-[62px] flex items-center justify-center gap-2 hover:bg-[#256628] active:scale-98 transition"
        >
          <span>🎙️</span>
          <span>Start with Voice</span>
        </button>

        {/* Demo Mode Quick Access */}
        <div className="p-4 rounded-2xl bg-white border-2 border-dashed border-[#F4B400] flex items-center justify-between gap-3 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 text-sm">Demo Mode (Quick Review)</span>
              <span className="px-2 py-0.5 rounded-full bg-[#FFF8E1] border border-[#F4B400] text-gray-900 text-[10px] font-extrabold uppercase">
                Demo
              </span>
            </div>
            <p className="text-xs text-gray-600">
              Loads pre-filled "Homemade ragi flour" to test Photo Coach & Listing immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={handleStartDemo}
            className="px-3.5 py-2.5 rounded-xl bg-[#F4B400] text-gray-900 font-bold text-sm min-h-[46px] shrink-0 active:scale-95 transition shadow-xs"
          >
            Run Demo
          </button>
        </div>
      </div>
    </div>
  );
}
