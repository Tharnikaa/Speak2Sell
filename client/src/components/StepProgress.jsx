import React from 'react';
import { useApp } from '../context/AppState.jsx';
import { SHARED_UI_TEXT, getUiLang } from '../lib/i18n.js';

const STEPS = [
  { id: 'voice', icon: '🎙️', short: '1' },
  { id: 'photo', icon: '📷', short: '2' },
  { id: 'listing', icon: '📝', short: '3' },
  { id: 'dashboard', icon: '📊', short: '4' },
];

export default function StepProgress() {
  const { step, setStep, language } = useApp();
  const t = SHARED_UI_TEXT[getUiLang(language)];

  const currentIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <nav aria-label="Progress" className="w-full max-w-md mx-auto px-4 pt-3 pb-1 shrink-0">
      <div className="grid grid-cols-4 gap-1.5 p-1.5 bg-white rounded-2xl border-2 border-amber-100 shadow-xs">
        {STEPS.map((s, index) => {
          const isActive = step === s.id;
          const isCompleted = index < currentIndex;

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all min-h-[58px] ${
                isActive
                  ? 'bg-[#2E7D32] text-white shadow-xs font-bold scale-[1.02]'
                  : isCompleted
                  ? 'bg-green-50 text-[#2E7D32] font-semibold border border-green-200 hover:bg-green-100'
                  : 'bg-transparent text-gray-600 font-medium hover:bg-gray-100'
              }`}
            >
              <span className="text-xl leading-none mb-1">
                {isCompleted && !isActive ? '✓' : s.icon}
              </span>
              <span className="text-[12px] font-bold tracking-tight text-center leading-tight">
                {t.steps[s.id]}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
