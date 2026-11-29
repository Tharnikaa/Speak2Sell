import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../../context/AppState.jsx';
import * as speakLib from '../../lib/speak.js';

const LOCALE_MAP = {
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  en: 'en-IN',
};

const UI_TEXT = {
  en: {
    heading: 'Photo Coach',
    subheading: 'Point your camera at the product. I will guide you by voice.',
    startingCamera: 'Opening camera...',
    perfectBadge: 'Perfect, take it!',
    coachingBadge: 'Live Photo Coach',
    captureBtn: 'Take Photo',
    uploadBtn: 'Upload Photo Instead',
    skipBtn: 'Skip Photo',
    usePhotoBtn: 'Use this photo',
    retakeBtn: 'Retake',
    replayTipBtn: 'Hear Tip Again',
    cameraDenied: 'Camera access was denied or unavailable. Please upload a photo below.',
    analyzing: 'Checking photo...',
  },
  ta: {
    heading: 'புகைப்பட வழிகாட்டி',
    subheading: 'பொருளை கேமராவில் காட்டுங்கள். நான் குரல் மூலம் வழிகாட்டுவேன்.',
    startingCamera: 'கேமரா திறக்கிறது...',
    perfectBadge: 'மிக அருமை, புகைப்படம் எடுக்கவும்!',
    coachingBadge: 'நேரடி வழிகாட்டி',
    captureBtn: 'புகைப்படம் எடு',
    uploadBtn: 'படத்தை பதிவேற்றவும்',
    skipBtn: 'தவிர்',
    usePhotoBtn: 'இந்தப் படத்தைப் பயன்படுத்து',
    retakeBtn: 'மீண்டும் எடு',
    replayTipBtn: 'மீண்டும் கேள்',
    cameraDenied: 'கேமரா அனுமதி இல்லை. கீழே படத்தை பதிவேற்றவும்.',
    analyzing: 'பரிசோதிக்கிறது...',
  },
  hi: {
    heading: 'फोटो कोच',
    subheading: 'कैमरा अपने उत्पाद की ओर रखें। मैं बोलकर मदद करूँगी।',
    startingCamera: 'कैमरा खुल रहा है...',
    perfectBadge: 'बहुत बढ़िया, फोटो ले लें!',
    coachingBadge: 'लाइव फोटो कोच',
    captureBtn: 'फोटो लें',
    uploadBtn: 'फोटो अपलोड करें',
    skipBtn: 'आगे बढ़ें (Skip)',
    usePhotoBtn: 'यह फोटो इस्तेमाल करें',
    retakeBtn: 'दोबारा लें',
    replayTipBtn: 'सुझाव फिर से सुनें',
    cameraDenied: 'कैमरा उपलब्ध नहीं है। कृपया नीचे फोटो अपलोड करें।',
    analyzing: 'फोटो की जाँच हो रही है...',
  },
  te: {
    heading: 'ఫోటో కోచ్',
    subheading: 'కెమెరాను మీ ఉత్పత్తి వైపు ఉంచండి. నేను వాయిస్ ద్వారా సూచనలు ఇస్తాను.',
    startingCamera: 'కెమెరా తెరుచుకుంటోంది...',
    perfectBadge: 'చాలా బాగుంది, ఫోటో తీయండి!',
    coachingBadge: 'లైవ్ ఫోటో కోచ్',
    captureBtn: 'ఫోటో తీయండి',
    uploadBtn: 'ఫోటో అప్‌లోడ్ చేయండి',
    skipBtn: 'దాటవేయి (Skip)',
    usePhotoBtn: 'ఈ ఫోటోను ఉపయోగించండి',
    retakeBtn: 'మళ్ళీ తీయండి',
    replayTipBtn: 'సూచన మళ్ళీ వినండి',
    cameraDenied: 'కెమెరా అందుబాటులో లేదు. దయచేసి ఫోటోను అప్‌లోడ్ చేయండి.',
    analyzing: 'ఫోటోను పరిశీలిస్తోంది...',
  },
};

function pickBestVoice(language = 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const targetLocale = (LOCALE_MAP[language] || 'en-IN').toLowerCase();
  const langPrefix = language.toLowerCase();

  const matching = voices.filter((v) => {
    const vLang = (v.lang || '').toLowerCase().replace('_', '-');
    return vLang === targetLocale || vLang.startsWith(`${langPrefix}-`) || vLang === langPrefix;
  });
  if (matching.length === 0) return null;

  const score = (v) => {
    const name = (v.name || '').toLowerCase();
    let s = 0;
    if (name.includes('natural')) s += 100;
    if (name.includes('online')) s += 80;
    if (name.includes('google')) s += 70;
    if ((v.lang || '').toLowerCase().replace('_', '-') === targetLocale) s += 20;
    return s;
  };
  matching.sort((a, b) => score(b) - score(a));
  return matching[0];
}

function speakWithFallback(text, language = 'en') {
  if (!text) return;
  try {
    if (typeof speakLib?.speak === 'function') {
      speakLib.speak(text, language);
      return;
    }
  } catch (e) {
    // Fallback to browser speechSynthesis below
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const targetLocale = LOCALE_MAP[language] || 'en-IN';
      utterance.lang = targetLocale;
      utterance.rate = 0.95;
      const match = pickBestVoice(language);
      if (match) {
        utterance.voice = match;
        utterance.lang = match.lang;
      }
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      // Ignore TTS autoplay errors
    }
  }
}

function stopSpeakingWithFallback() {
  try {
    if (typeof speakLib?.stopSpeaking === 'function') {
      speakLib.stopSpeaking();
      return;
    }
  } catch (e) {
    // Ignore
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export default function PhotoCoach() {
  const appState = useApp() || {};
  const {
    language = 'en',
    productCard = {},
    photoUrl,
    setPhotoUrl = () => {},
    setProductCard = () => {},
    setStep = () => {},
  } = appState;

  const lang = ['ta', 'hi', 'te', 'en'].includes(language) ? language : 'en';
  const t = UI_TEXT[lang];
  const productName = productCard?.name || 'homemade product';

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const inFlightRef = useRef(false);
  const lastSpokenTipRef = useRef('');
  const fileInputRef = useRef(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [tip, setTip] = useState('');
  const [isGood, setIsGood] = useState(false);
  const [issues, setIssues] = useState([]);
  const [isChecking, setIsChecking] = useState(false);
  const [capturedImage, setCapturedImage] = useState(photoUrl || null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError(false);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraReady(true);
    } catch (err) {
      setCameraError(true);
      setCameraReady(false);
    }
  }, [stopCamera]);

  useEffect(() => {
    if (!capturedImage) {
      startCamera();
    }
    return () => {
      stopCamera();
      stopSpeakingWithFallback();
    };
  }, [capturedImage, startCamera, stopCamera]);

  const extractDownscaledFrame = useCallback((maxDim = 640, quality = 0.6) => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return null;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const scale = Math.min(1, maxDim / Math.max(vw, vh));
    const width = Math.round(vw * scale);
    const height = Math.round(vh * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', quality);
  }, []);

  const requestPhotoTip = useCallback(
    async (imageBase64) => {
      if (!imageBase64 || inFlightRef.current) return;
      inFlightRef.current = true;
      setIsChecking(true);

      try {
        const res = await fetch('/api/photo/tip', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64,
            language: lang,
            productName,
          }),
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        const nextTip = typeof data?.tip === 'string' ? data.tip.trim() : '';
        const nextIsGood = Boolean(data?.isGood);
        const nextIssues = Array.isArray(data?.issues) ? data.issues : [];

        setIsGood(nextIsGood);
        setIssues(nextIssues);

        if (nextTip) {
          setTip(nextTip);
          // Do not repeat the exact same tip twice in a row by voice
          if (nextTip !== lastSpokenTipRef.current) {
            lastSpokenTipRef.current = nextTip;
            speakWithFallback(nextTip, lang);
          }
        }
      } catch (err) {
        // Keep previous tip on transient error so camera UX stays smooth
      } finally {
        inFlightRef.current = false;
        setIsChecking(false);
      }
    },
    [lang, productName]
  );

  // Every 3 seconds (and not while a request is in flight) capture downscaled frame & POST
  useEffect(() => {
    if (!cameraReady || capturedImage) return;

    // Trigger an initial check shortly after camera stabilizes
    const initialTimer = setTimeout(() => {
      const frame = extractDownscaledFrame(640, 0.6);
      if (frame) requestPhotoTip(frame);
    }, 800);

    const interval = setInterval(() => {
      if (inFlightRef.current) return;
      const frame = extractDownscaledFrame(640, 0.6);
      if (frame) requestPhotoTip(frame);
    }, 3000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [cameraReady, capturedImage, extractDownscaledFrame, requestPhotoTip]);

  const handleCapture = () => {
    const fullFrame = extractDownscaledFrame(1280, 0.85);
    if (fullFrame) {
      stopCamera();
      setCapturedImage(fullFrame);
    } else if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        stopCamera();
        setCapturedImage(dataUrl);
        requestPhotoTip(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleUsePhoto = () => {
    stopSpeakingWithFallback();
    setPhotoUrl(capturedImage);
    if (productCard && typeof setProductCard === 'function') {
      setProductCard({
        ...productCard,
        photoUrl: capturedImage,
      });
    }
    setStep('listing');
  };

  const handleRetake = () => {
    lastSpokenTipRef.current = '';
    setCapturedImage(null);
    setIsGood(false);
    setTip('');
  };

  const handleSkip = () => {
    stopCamera();
    stopSpeakingWithFallback();
    setStep('listing');
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-4 text-[18px] text-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#2E7D32]">{t.heading}</h2>
          <p className="text-base text-gray-700">{t.subheading}</p>
        </div>
        <button
          type="button"
          onClick={handleSkip}
          className="px-4 py-2 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-semibold min-h-[48px] active:scale-95 transition"
        >
          {t.skipBtn}
        </button>
      </div>

      {/* Spoken Tip Banner */}
      <div
        role="status"
        aria-live="polite"
        className={`p-4 rounded-2xl border-2 shadow-sm transition-colors ${
          isGood
            ? 'bg-[#2E7D32] text-white border-[#1b5e20]'
            : 'bg-[#FFF8E1] text-gray-900 border-[#F4B400]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold ${
              isGood ? 'bg-white text-[#2E7D32]' : 'bg-[#F4B400] text-gray-900'
            }`}
          >
            {isGood ? `✓ ${t.perfectBadge}` : `📷 ${t.coachingBadge}`}
          </span>

          {tip && (
            <button
              type="button"
              onClick={() => speakWithFallback(tip, lang)}
              className={`px-3 py-1.5 rounded-xl text-sm font-bold min-h-[40px] ${
                isGood
                  ? 'bg-white/20 text-white hover:bg-white/30'
                  : 'bg-white text-gray-900 border border-[#F4B400]'
              }`}
            >
              🔊 {t.replayTipBtn}
            </button>
          )}
        </div>

        <p className="text-xl font-bold leading-snug mt-2">
          {tip || (isChecking ? t.analyzing : t.subheading)}
        </p>

        {issues.length > 0 && !isGood && (
          <div className="flex flex-wrap gap-2 mt-2">
            {issues.map((issue, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 rounded-lg bg-white/80 text-gray-800 text-sm font-medium border border-[#F4B400]"
              >
                {issue}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Camera Viewport or Captured Preview */}
      {!capturedImage ? (
        <div className="space-y-4">
          <div className="relative w-full aspect-[4/3] bg-gray-900 rounded-2xl overflow-hidden border-4 border-[#F4B400] shadow-md flex items-center justify-center">
            {!cameraError ? (
              <>
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  className="w-full h-full object-cover"
                />
                {!cameraReady && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-white font-semibold p-4 text-center">
                    {t.startingCamera}
                  </div>
                )}
                {isChecking && (
                  <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/70 text-white text-sm font-semibold">
                    {t.analyzing}
                  </div>
                )}
              </>
            ) : (
              <div className="p-6 text-center text-white space-y-3">
                <p className="text-lg font-semibold">{t.cameraDenied}</p>
              </div>
            )}
          </div>

          {/* Primary Capture Button (Always enabled so user is never blocked) */}
          <button
            type="button"
            onClick={handleCapture}
            className={`w-full py-4 px-6 rounded-2xl font-bold text-xl shadow-md min-h-[60px] flex items-center justify-center gap-3 active:scale-98 transition ${
              isGood
                ? 'bg-[#2E7D32] text-white ring-4 ring-[#2E7D32]/30'
                : 'bg-[#F4B400] text-gray-900'
            }`}
          >
            <span>📸</span>
            <span>{isGood ? t.perfectBadge : t.captureBtn}</span>
          </button>

          {/* Upload File Fallback */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3.5 px-5 rounded-2xl border-2 border-[#2E7D32] bg-white text-[#2E7D32] font-bold text-lg min-h-[54px] flex items-center justify-center gap-2 active:scale-98 transition"
            >
              <span>📁</span>
              <span>{t.uploadBtn}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Preview Mode */
        <div className="space-y-4">
          <div className="relative w-full aspect-[4/3] bg-gray-100 rounded-2xl overflow-hidden border-4 border-[#2E7D32] shadow-md">
            <img
              src={capturedImage}
              alt={productName}
              className="w-full h-full object-contain bg-black"
            />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <button
              type="button"
              onClick={handleUsePhoto}
              className="w-full py-4 px-6 rounded-2xl bg-[#2E7D32] text-white font-bold text-xl shadow-md min-h-[60px] flex items-center justify-center gap-2 active:scale-98 transition"
            >
              <span>✓</span>
              <span>{t.usePhotoBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleRetake}
              className="w-full py-3.5 px-6 rounded-2xl border-2 border-gray-400 bg-white text-gray-800 font-bold text-lg min-h-[54px] flex items-center justify-center gap-2 active:scale-98 transition"
            >
              <span>↺</span>
              <span>{t.retakeBtn}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
