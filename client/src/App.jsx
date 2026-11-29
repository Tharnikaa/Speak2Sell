import React, { useState, useEffect } from 'react';
import { useApp } from './context/AppState.jsx';
import Header from './components/Header.jsx';
import StepProgress from './components/StepProgress.jsx';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import VoicePlaceholder from './components/VoicePlaceholder.jsx';
import Dashboard from './modules/dashboard/Dashboard.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

// Person 2 modules (guaranteed present in repo)
import PhotoCoach from './modules/photo/PhotoCoach.jsx';
import ListingCard from './modules/listing/ListingCard.jsx';

// Integration readiness for Person 1:
// Uses import.meta.glob so that when VoiceChat.jsx is merged by Person 1,
// it is automatically detected and rendered, without failing compilation if missing!
const voiceModules = import.meta.glob('./modules/voice/VoiceChat.jsx', { eager: true });
const VoiceChat = voiceModules['./modules/voice/VoiceChat.jsx']?.default || null;

export default function App() {
  const {
    step,
    setStep,
    language,
    productCard,
    photoUrl,
    listing,
    resetProduct,
    hasSeenWelcome,
    setHasSeenWelcome,
    isDemoMode,
    loadDemoProduct,
  } = useApp();

  const [showWelcomeModal, setShowWelcomeModal] = useState(!hasSeenWelcome);
  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstalledToast, setShowInstalledToast] = useState(false);

  // Monitor online / offline state
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Capture PWA beforeinstallprompt event
  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setShowInstalledToast(true);
      setTimeout(() => setShowInstalledToast(false), 4000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const handleBack = () => {
    if (step === 'photo') setStep('voice');
    else if (step === 'listing') setStep('photo');
    else if (step === 'dashboard') setStep('listing');
  };

  const handleStartNew = () => {
    if (window.confirm('Start a new product? Current details will be cleared.')) {
      resetProduct();
    }
  };

  return (
    <div className="min-h-screen bg-[#F4EEE5] flex flex-col justify-start items-center p-0 sm:py-6 selection:bg-[#F4B400]">
      {/* Mobile-first App Shell Frame */}
      <div className="w-full sm:max-w-md min-h-screen sm:min-h-[844px] bg-[#FAF7F2] sm:rounded-3xl shadow-xl flex flex-col overflow-hidden border-0 sm:border sm:border-amber-200 relative">
        {/* Top Header */}
        <Header onOpenWelcome={() => setShowWelcomeModal(true)} onInstall={installPrompt ? handleInstallClick : null} />

        {/* Offline Warning Banner */}
        {isOffline && (
          <div
            role="status"
            className="bg-red-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between shadow-xs z-30"
          >
            <span className="flex items-center gap-1.5">
              <span>📡</span>
              <span>You are offline. Cached screens are available, but AI features require internet.</span>
            </span>
          </div>
        )}

        {/* PWA Installed Success Toast */}
        {showInstalledToast && (
          <div className="bg-[#2E7D32] text-white px-4 py-2 text-xs font-bold text-center z-30 shadow-xs">
            ✓ Speak_2_Sell installed successfully!
          </div>
        )}

        {/* PWA Install Banner (if prompt available) */}
        {installPrompt && (
          <div className="bg-[#FFF8E1] border-b-2 border-[#F4B400] px-4 py-2 flex items-center justify-between z-20">
            <div className="flex items-center gap-2">
              <span className="text-lg">📲</span>
              <span className="text-xs font-bold text-gray-800">Install Speak_2_Sell as an App</span>
            </div>
            <button
              type="button"
              onClick={handleInstallClick}
              className="px-3 py-1 rounded-lg bg-[#2E7D32] text-white font-bold text-xs shadow-xs active:scale-95 transition"
            >
              Install
            </button>
          </div>
        )}

        {/* Demo Mode Notice Banner if Active */}
        {isDemoMode && (
          <div className="bg-[#FFF8E1] border-b border-[#F4B400] px-4 py-1.5 flex items-center justify-between text-xs font-bold text-gray-800">
            <span className="flex items-center gap-1.5">
              <span>🌾</span>
              <span>Demo Mode: Homemade Ragi Flour</span>
            </span>
            <button
              type="button"
              onClick={resetProduct}
              className="text-[#2E7D32] hover:underline uppercase text-[11px] font-extrabold"
            >
              Exit Demo
            </button>
          </div>
        )}

        {/* 4-Step Progress Indicator */}
        <StepProgress />

        {/* Main Step Content Area wrapped in Error Boundary */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          <ErrorBoundary key={step} onReset={() => setStep('voice')}>
            {showWelcomeModal ? (
              <WelcomeScreen onContinue={() => setShowWelcomeModal(false)} />
            ) : (
              <div className="flex-1 pb-24">
                {step === 'voice' && (VoiceChat ? <VoiceChat /> : <VoicePlaceholder />)}
                {step === 'photo' && <PhotoCoach />}
                {step === 'listing' && <ListingCard />}
                {step === 'dashboard' && <Dashboard />}
              </div>
            )}
          </ErrorBoundary>
        </main>

        {/* Persistent Bottom Navigation & Controls */}
        {!showWelcomeModal && (
          <footer className="sticky bottom-0 bg-white/95 backdrop-blur-xs border-t-2 border-amber-100 px-4 py-3 z-20 shadow-md">
            <div className="flex items-center justify-between gap-3">
              {/* Back Button */}
              {step !== 'voice' ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-4 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-bold text-base min-h-[48px] flex items-center gap-1.5 active:scale-95 transition"
                >
                  <span>←</span>
                  <span>Back</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowWelcomeModal(true)}
                  className="px-3.5 py-2.5 rounded-xl border-2 border-gray-200 bg-[#FAF7F2] text-gray-700 font-bold text-sm min-h-[48px] flex items-center gap-1.5 active:scale-95 transition"
                >
                  <span>🌐</span>
                  <span>Language</span>
                </button>
              )}

              {/* Step indicator pill */}
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                Step: <span className="text-[#2E7D32] font-black">{step}</span>
              </div>

              {/* Start New Product Button */}
              <button
                type="button"
                onClick={handleStartNew}
                className="px-3.5 py-2.5 rounded-xl border-2 border-[#F4B400] bg-[#FFF8E1] text-gray-900 font-bold text-sm min-h-[48px] flex items-center gap-1 active:scale-95 transition"
              >
                <span>✨</span>
                <span>New</span>
              </button>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}
