import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppState.jsx';

export default function VoicePlaceholder() {
  const {
    language,
    productCard,
    setProductCard,
    setStep,
    loadDemoProduct,
  } = useApp();

  const [inputVal, setInputVal] = useState('');

  // If productCard is confirmed, auto proceed to photo by default
  useEffect(() => {
    if (productCard?.status === 'confirmed') {
      const timer = setTimeout(() => setStep('photo'), 1200);
      return () => clearTimeout(timer);
    }
  }, [productCard?.status, setStep]);

  const handleSimulateConfirm = () => {
    const confirmedCard = {
      ...productCard,
      id: productCard?.id || 'p1',
      name: productCard?.name || 'Homemade ragi flour',
      category: productCard?.category || 'Grains & Flour',
      quantity: productCard?.quantity || 1,
      unit: productCard?.unit || 'kg',
      price: productCard?.price || 80,
      currency: 'INR',
      ingredients: productCard?.ingredients?.length ? productCard.ingredients : ['ragi'],
      location: productCard?.location || 'Madurai',
      status: 'confirmed',
    };
    setProductCard(confirmedCard);
    setStep('photo');
  };

  const handleAddCustomName = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    setProductCard((prev) => ({
      ...prev,
      name: inputVal.trim(),
      status: 'confirmed',
    }));
    setInputVal('');
    setStep('photo');
  };

  return (
    <div className="w-full max-w-3xl lg:max-w-4xl mx-auto p-4 sm:p-6 space-y-6 text-gray-900 text-[16px]">
      {/* Module 1 Status Banner */}
      <div className="p-4 rounded-2xl bg-[#FFF8E1] border-2 border-[#F4B400] space-y-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4B400] text-gray-900 text-xs font-extrabold uppercase">
            🎙️ Module 1: Voice Engine
          </span>
          <span className="text-xs font-bold text-gray-600">
            Person 1 Integration
          </span>
        </div>
        <h3 className="text-xl font-bold text-gray-900 leading-snug">
          Wispr Flow Voice Dictation & Chat
        </h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          Person 1 is connecting the Wispr Flow voice conversation and Gemini chat.
          You can test the flow right now by confirming sample details below to proceed to Person 2's Photo Coach!
        </p>
      </div>

      {/* Live Product Card Preview */}
      <div className="p-4 rounded-2xl bg-white border-2 border-gray-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b pb-2">
          <h4 className="font-extrabold text-base text-gray-800">
            Product Card State
          </h4>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
              productCard.status === 'confirmed'
                ? 'bg-green-100 text-[#2E7D32]'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            {productCard.status}
          </span>
        </div>

        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500 font-medium">Product Name:</span>
            <span className="font-bold text-gray-800">{productCard.name || 'Not set yet'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 font-medium">Price:</span>
            <span className="font-bold text-[#2E7D32]">₹{productCard.price || 80}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 font-medium">Quantity / Unit:</span>
            <span className="font-bold text-gray-800">{productCard.quantity || 1} {productCard.unit || 'kg'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 font-medium">Location:</span>
            <span className="font-bold text-gray-800">{productCard.location || 'Madurai'}</span>
          </div>
        </div>
      </div>

      {/* Dictation Simulation Input */}
      <form onSubmit={handleAddCustomName} className="p-4 rounded-2xl bg-white border-2 border-gray-200 space-y-3">
        <label className="block text-sm font-bold text-gray-700">
          Simulate Voice Dictation (or type custom product):
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="e.g. Homemade Mango Pickle"
            className="flex-1 px-3.5 py-3 rounded-xl border-2 border-gray-300 text-base focus:outline-none focus:border-[#2E7D32]"
          />
          <button
            type="submit"
            className="px-4 py-3 rounded-xl bg-[#2E7D32] text-white font-bold text-base min-h-[50px] active:scale-95 transition"
          >
            Set
          </button>
        </div>
      </form>

      {/* Action Buttons to Advance */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={handleSimulateConfirm}
          className="w-full py-4 px-6 rounded-2xl bg-[#2E7D32] text-white font-extrabold text-xl shadow-md min-h-[60px] flex items-center justify-center gap-2 active:scale-98 transition"
        >
          <span>✓</span>
          <span>Confirm & Proceed to Photo Coach (P2)</span>
        </button>

        <button
          type="button"
          onClick={() => loadDemoProduct('photo')}
          className="w-full py-3.5 px-5 rounded-2xl border-2 border-[#F4B400] bg-[#FFF8E1] text-gray-900 font-bold text-base min-h-[52px] flex items-center justify-center gap-2 active:scale-98 transition"
        >
          <span>🌾</span>
          <span>Load Demo Ragi Flour Card</span>
        </button>
      </div>
    </div>
  );
}
