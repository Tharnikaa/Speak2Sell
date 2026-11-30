import React from 'react';
import { useApp } from '../context/AppState.jsx';

const STEP_DEFINITIONS = [
  { id: 'voice', icon: '🎙️', short: '1' },
  { id: 'photo', icon: '📷', short: '2' },
  { id: 'listing', icon: '📝', short: '3' },
  { id: 'dashboard', icon: '📊', short: '4' },
];

const STEP_LABELS = {
  ta: { voice: 'பேசுதல்', photo: 'புகைப்படம்', listing: 'பட்டியல்', dashboard: 'புள்ளிவிவரம்', aria: 'முன்னேற்றம்' },
  hi: { voice: 'बोलें', photo: 'फोटो', listing: 'लिस्टिंग', dashboard: 'डैशबोर्ड', aria: 'प्रगति' },
  te: { voice: 'మాట్లాడండి', photo: 'ఫోటో', listing: 'జాబితా', dashboard: 'వివరాలు', aria: 'పురోగతి' },
  en: { voice: 'Speak', photo: 'Photo', listing: 'Listing', dashboard: 'Insights', aria: 'Progress' },
};

export default function StepProgress() {
  const { step, setStep, language } = useApp();

  const lang = ['ta', 'hi', 'te', 'en'].includes(language) ? language : 'ta';
  const labels = STEP_LABELS[lang] || STEP_LABELS.ta;
  const currentIndex = STEP_DEFINITIONS.findIndex((s) => s.id === step);

  return (
    <nav aria-label={labels.aria} className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-3 pb-1 shrink-0">
      <div className="grid grid-cols-4 gap-2 sm:gap-3 p-1.5 sm:p-2 bg-white rounded-2xl border-2 border-amber-100 shadow-xs">
        {STEP_DEFINITIONS.map((s, index) => {
          const isActive = step === s.id;
          const isCompleted = index < currentIndex;
          const label = labels[s.id] || s.id;

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-2.5 px-1 sm:px-3 rounded-xl transition-all min-h-[58px] ${
                isActive
                  ? 'bg-[#2E7D32] text-white shadow-xs font-bold scale-[1.02]'
                  : isCompleted
                  ? 'bg-green-50 text-[#2E7D32] font-semibold border border-green-200 hover:bg-green-100'
                  : 'bg-transparent text-gray-600 font-medium hover:bg-gray-100'
              }`}
            >
              <span className="text-xl sm:text-2xl leading-none">
                {isCompleted && !isActive ? '✓' : s.icon}
              </span>
              <span className="text-[12px] sm:text-sm font-bold tracking-tight text-center leading-tight">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
