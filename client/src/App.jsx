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

const APP_TEXT = {
  ta: {
    back: 'பின்செல்',
    language: 'மொழி',
    new: 'புதியது',
    stepLabel: 'படி',
    steps: { voice: 'பேசுதல்', photo: 'புகைப்படம்', listing: 'பட்டியல்', dashboard: 'புள்ளிவிவரம்' },
    installApp: 'Speak_2_Sell-ஐ செயலியாக நிறுவவும்',
    install: 'நிறுவுக',
    installedSuccess: '✓ Speak_2_Sell வெற்றிகரமாக நிறுவப்பட்டது!',
    offline: 'நீங்கள் ஆஃப்லைனில் உள்ளீர்கள். சேமிக்கப்பட்ட திரைகள் கிடைக்கும், ஆனால் AI அம்சங்களுக்கு இணையம் தேவை.',
    demoMode: 'மாதிரி முறை: வீட்டில் செய்த ராகி மாவு',
    exitDemo: 'வெளியேறு',
  },
  hi: {
    back: 'पीछे',
    language: 'भाषा',
    new: 'नया',
    stepLabel: 'चरण',
    steps: { voice: 'बोलें', photo: 'फोटो', listing: 'लिस्टिंग', dashboard: 'डैशबोर्ड' },
    installApp: 'Speak_2_Sell को ऐप के रूप में इंस्टॉल करें',
    install: 'इंस्टॉल करें',
    installedSuccess: '✓ Speak_2_Sell सफलतापूर्वक इंस्टॉल हो गया!',
    offline: 'आप ऑफ़लाइन हैं। सहेजे गए पेज उपलब्ध हैं, लेकिन AI सुविधाओं के लिए इंटरनेट आवश्यक है।',
    demoMode: 'डेमो मोड: घर का बना रागी का आटा',
    exitDemo: 'बाहर निकलें',
  },
  te: {
    back: 'వెనుకకు',
    language: 'భాష',
    new: 'కొత్తది',
    stepLabel: 'దశ',
    steps: { voice: 'మాట్లాడండి', photo: 'ఫోటో', listing: 'జాబితా', dashboard: 'వివరాలు' },
    installApp: 'Speak_2_Sell ను యాప్‌గా ఇన్‌స్టాల్ చేయండి',
    install: 'ఇన్‌స్టాల్ చేయండి',
    installedSuccess: '✓ Speak_2_Sell విజయవంతంగా ఇన్‌స్టాల్ చేయబడింది!',
    offline: 'మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. కాష్ చేసిన స్క్రీన్‌లు అందుబాటులో ఉన్నాయి, కానీ AI ఫీచర్‌లకు ఇంటర్నెట్ అవసరం.',
    demoMode: 'డెమో మోడ్: ఇంట్లో తయారుచేసిన రాగి పిండి',
    exitDemo: 'నిష్క్రమించు',
  },
  en: {
    back: 'Back',
    language: 'Language',
    new: 'New',
    stepLabel: 'Step',
    steps: { voice: 'Voice', photo: 'Photo', listing: 'Listing', dashboard: 'Insights' },
    installApp: 'Install Speak_2_Sell as an App',
    install: 'Install',
    installedSuccess: '✓ Speak_2_Sell installed successfully!',
    offline: 'You are offline. Cached screens are available, but AI features require internet.',
    demoMode: 'Demo Mode: Homemade Ragi Flour',
    exitDemo: 'Exit Demo',
  },
};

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

  const lang = ['ta', 'hi', 'te', 'en'].includes(language) ? language : 'ta';
  const t = APP_TEXT[lang] || APP_TEXT.ta;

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
    <div className="h-[100dvh] w-full bg-[#FAF7F2] flex flex-col overflow-hidden selection:bg-[#F4B400]">
      {/* Top Header */}
      <div className="shrink-0 bg-white">
        <Header onOpenWelcome={() => setShowWelcomeModal(true)} />
      </div>

      {/* Offline Warning Banner */}
      {isOffline && (
        <div
          role="status"
          className="shrink-0 bg-red-600 text-white px-4 py-2 text-xs sm:text-sm font-bold shadow-xs z-30"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span>📡</span>
              <span>{t.offline}</span>
            </span>
          </div>
        </div>
      )}

      {/* PWA Installed Success Toast */}
      {showInstalledToast && (
        <div className="shrink-0 bg-[#2E7D32] text-white px-4 py-2 text-xs sm:text-sm font-bold text-center z-30 shadow-xs">
          <div className="max-w-7xl mx-auto">{t.installedSuccess}</div>
        </div>
      )}

      {/* Demo Mode Notice Banner if Active */}
      {isDemoMode && (
        <div className="shrink-0 bg-[#FFF8E1] border-b border-[#F4B400] px-4 sm:px-6 py-2 text-xs sm:text-sm font-bold text-gray-800">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span>🌾</span>
              <span>{t.demoMode}</span>
            </span>
            <button
              type="button"
              onClick={resetProduct}
              className="text-[#2E7D32] hover:underline uppercase text-[11px] sm:text-xs font-extrabold"
            >
              {t.exitDemo}
            </button>
          </div>
        </div>
      )}

      {/* 4-Step Progress Indicator */}
      <div className="shrink-0 bg-[#FAF7F2]">
        <StepProgress />
      </div>

      {/* Main Step Content Area wrapped in Error Boundary with internal scroll */}
      <main className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain">
        <ErrorBoundary key={step} onReset={() => setStep('voice')}>
          {showWelcomeModal ? (
            <WelcomeScreen onContinue={() => setShowWelcomeModal(false)} />
          ) : (
            <div className="flex-1 flex flex-col min-h-0 pb-3 w-full max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
              {step === 'voice' && (VoiceChat ? <VoiceChat /> : <VoicePlaceholder />)}
              {step === 'photo' && <PhotoCoach />}
              {step === 'listing' && <ListingCard />}
              {step === 'dashboard' && <Dashboard />}
            </div>
          )}
        </ErrorBoundary>
      </main>

      {/* PWA Install Banner (Bottom) */}
      {installPrompt && (
        <div className="shrink-0 bg-[#FFF8E1] border-t-2 border-[#F4B400] px-4 sm:px-6 py-2 z-20 shadow-xs">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">📲</span>
              <span className="text-xs sm:text-sm font-bold text-gray-800">{t.installApp}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleInstallClick}
                className="px-3.5 py-1.5 rounded-lg bg-[#2E7D32] text-white font-bold text-xs sm:text-sm shadow-xs active:scale-95 transition"
              >
                {t.install}
              </button>
              <button
                type="button"
                onClick={() => setInstallPrompt(null)}
                aria-label="Dismiss banner"
                className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 hover:bg-amber-200/60 font-bold text-sm transition"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Bottom Navigation & Controls */}
      {!showWelcomeModal && (
        <footer className="shrink-0 bg-white/95 backdrop-blur-xs border-t-2 border-amber-100 px-4 sm:px-6 py-3 z-20 shadow-md">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            {/* Back Button */}
            {step !== 'voice' ? (
              <button
                type="button"
                onClick={handleBack}
                className="px-5 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-bold text-base min-h-[48px] flex items-center gap-2 hover:bg-gray-50 active:scale-95 transition"
              >
                <span>←</span>
                <span>{t.back}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowWelcomeModal(true)}
                className="px-4 py-2.5 rounded-xl border-2 border-gray-200 bg-[#FAF7F2] text-gray-700 font-bold text-sm sm:text-base min-h-[48px] flex items-center gap-2 hover:bg-white active:scale-95 transition"
              >
                <span>🌐</span>
                <span>{t.language}</span>
              </button>
            )}

            {/* Step indicator pill */}
            <div className="text-xs sm:text-sm font-bold text-gray-500 uppercase tracking-wide">
              {t.stepLabel}: <span className="text-[#2E7D32] font-black">{t.steps[step] || step}</span>
            </div>

            {/* Start New Product Button */}
            <button
              type="button"
              onClick={handleStartNew}
              className="px-4 sm:px-5 py-2.5 rounded-xl border-2 border-[#F4B400] bg-[#FFF8E1] text-gray-900 font-bold text-sm sm:text-base min-h-[48px] flex items-center gap-1.5 hover:bg-[#ffefa8] active:scale-95 transition"
            >
              <span>✨</span>
              <span>{t.new}</span>
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
