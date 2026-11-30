import React from 'react';
import { useApp } from '../context/AppState.jsx';

export default function DashboardPlaceholder() {
  const { setStep, resetProduct } = useApp();

  return (
    <div className="w-full max-w-4xl lg:max-w-5xl mx-auto p-4 sm:p-6 space-y-6 text-gray-900 text-[16px]">
      {/* Demo Banner */}
      <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-[#F4B400] flex items-center justify-between">
        <span className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
          <span>📊</span>
          <span>Sample Sales & Voice Insights</span>
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-[#F4B400] text-gray-900 text-xs font-black uppercase">
          Demo data
        </span>
      </div>

      {/* Info Card */}
      <div className="p-6 rounded-3xl bg-white border-2 border-gray-200 shadow-sm text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-green-50 text-[#2E7D32] flex items-center justify-center text-3xl border-2 border-green-200">
          📈
        </div>

        <h3 className="text-2xl font-bold text-gray-900">
          Sales Insights Dashboard
        </h3>

        <p className="text-base text-gray-600 leading-relaxed">
          The interactive Chart.js sales graphs and Gemini-powered spoken insights will be connected in Stage 2.
        </p>

        <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-amber-200 text-left space-y-2">
          <div className="text-xs font-bold uppercase text-gray-500 tracking-wider">
            Planned Features:
          </div>
          <ul className="text-sm space-y-1.5 text-gray-700">
            <li className="flex items-center gap-2">
              <span className="text-[#2E7D32]">✓</span>
              <span>30-day views vs orders comparison chart</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-[#2E7D32]">✓</span>
              <span>Spoken AI insight on best sellers in your language</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-[#2E7D32]">✓</span>
              <span>Wispr Flow voice queries ("Which product is selling best?")</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={() => setStep('listing')}
          className="w-full py-4 px-6 rounded-2xl bg-[#2E7D32] text-white font-bold text-xl shadow-md min-h-[58px] flex items-center justify-center gap-2 active:scale-98 transition"
        >
          <span>← Back to Listing</span>
        </button>

        <button
          type="button"
          onClick={resetProduct}
          className="w-full py-3.5 px-6 rounded-2xl border-2 border-gray-300 bg-white text-gray-800 font-bold text-lg min-h-[52px] flex items-center justify-center gap-2 active:scale-98 transition"
        >
          <span>✨ Start New Product</span>
        </button>
      </div>
    </div>
  );
}
