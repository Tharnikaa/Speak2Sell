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
    perfectBadge: 'Photo looks great!',
    coachingBadge: 'Live Photo Coach',
    captureBtn: 'Take Photo & Review',
    uploadBtn: 'Upload Photo Instead',
    skipBtn: 'Skip Photo',
    usePhotoBtn: 'Use this photo',
    retakeBtn: 'Retake Photo',
    recheckBtn: 'Re-check Photo',
    replayTipBtn: 'Hear Tip Again',
    cameraDenied: 'Camera access was denied or unavailable. Please upload a photo below.',
    analyzing: 'Reviewing photo quality...',
    invalidFileType: 'Please select a valid image file (JPG, PNG, WEBP, GIF, BMP, or AVIF).',
    fileTooLarge: 'Image file is too large (max 10 MB). Please choose a smaller photo.',
    imageLoadError: 'Could not load that image file. Please try another photo.',
    uploadApiError: 'Photo coach server is unavailable; showing local quality check.',
    lightingLabel: 'Lighting',
    sharpnessLabel: 'Focus',
    framingLabel: 'Framing',
    localTips: {
      good: 'Great lighting and clear focus — ready to use!',
      too_dark: 'Too dark. Move near a window or turn on more light.',
      too_bright: 'Too much glare. Tilt slightly away from direct light.',
      blurry: 'Slightly blurry. Hold steady and tap to focus.',
      low_contrast: 'Place the product on a plain contrasting background.',
      framing: 'Center the product so it is clearly visible in the frame.',
    },
  },
  ta: {
    heading: 'புகைப்பட வழிகாட்டி',
    subheading: 'பொருளை கேமராவில் காட்டுங்கள். நான் குரல் மூலம் வழிகாட்டுவேன்.',
    startingCamera: 'கேமரா திறக்கிறது...',
    perfectBadge: 'மிக அருமை, படம் தயார்!',
    coachingBadge: 'நேரடி வழிகாட்டி',
    captureBtn: 'புகைப்படம் எடு',
    uploadBtn: 'படத்தை பதிவேற்றவும்',
    skipBtn: 'தவிர்',
    usePhotoBtn: 'இந்தப் படத்தைப் பயன்படுத்து',
    retakeBtn: 'மீண்டும் எடு',
    recheckBtn: 'மீண்டும் சரிபார்',
    replayTipBtn: 'மீண்டும் கேள்',
    cameraDenied: 'கேமரா அனுமதி இல்லை. கீழே படத்தை பதிவேற்றவும்.',
    analyzing: 'படத்தின் தரத்தை பரிசோதிக்கிறது...',
    invalidFileType: 'சரியான படக் கோப்பைத் தேர்ந்தெடுக்கவும் (JPG, PNG, WEBP, GIF).',
    fileTooLarge: 'படம் மிகப் பெரியது (அதிகபட்சம் 10 MB). சிறிய படத்தைத் தேர்ந்தெடுக்கவும்.',
    imageLoadError: 'இந்தப் படக் கோப்பைப் படிக்க முடியவில்லை. வேறு படத்தைத் தேர்ந்தெடுக்கவும்.',
    uploadApiError: 'AI வழிகாட்டி கிடைக்கவில்லை; உள்ளூர் தரச் சரிபார்ப்பு காட்டப்படுகிறது.',
    lightingLabel: 'வெளிச்சம்',
    sharpnessLabel: 'தெளிவு',
    framingLabel: 'அமைப்பு',
    localTips: {
      good: 'படம் மிக அருமையாக உள்ளது, இதைப் பயன்படுத்தலாம்!',
      too_dark: 'வெளிச்சம் குறைவாக உள்ளது. நல்ல வெளிச்சத்தில் படம் எடுக்கவும்.',
      too_bright: 'வெளிச்சம் அதிகமாக உள்ளது. நேரடி வெளிச்சத்தை குறைக்கவும்.',
      blurry: 'படம் மங்கலாக உள்ளது. போனை அசைக்காமல் பிடித்து எடுக்கவும்.',
      low_contrast: 'பொருளை எளிய பின்னணியில் வைக்கவும்.',
      framing: 'பொருளை கேமராவின் நடுவில் வைக்கவும்.',
    },
  },
  hi: {
    heading: 'फोटो कोच',
    subheading: 'कैमरा अपने उत्पाद की ओर रखें। मैं बोलकर मदद करूँगी।',
    startingCamera: 'कैमरा खुल रहा है...',
    perfectBadge: 'बहुत बढ़िया, फोटो तैयार है!',
    coachingBadge: 'लाइव फोटो कोच',
    captureBtn: 'फोटो लें और जांचें',
    uploadBtn: 'फोटो अपलोड करें',
    skipBtn: 'आगे बढ़ें (Skip)',
    usePhotoBtn: 'यह फोटो इस्तेमाल करें',
    retakeBtn: 'दोबारा लें',
    recheckBtn: 'फिर से जांचें',
    replayTipBtn: 'सुझाव फिर से सुनें',
    cameraDenied: 'कैमरा उपलब्ध नहीं है। कृपया नीचे फोटो अपलोड करें।',
    analyzing: 'फोटो की जाँच हो रही है...',
    invalidFileType: 'कृपया एक मान्य इमेज फ़ाइल चुनें (JPG, PNG, WEBP, GIF)।',
    fileTooLarge: 'फ़ाइल बहुत बड़ी है (अधिकतम 10 MB)। कृपया छोटी फ़ोटो चुनें।',
    imageLoadError: 'यह इमेज फ़ाइल पढ़ी नहीं जा सकी। कृपया दूसरी फ़ोटो चुनें।',
    uploadApiError: 'AI फोटो कोच उपलब्ध नहीं है; स्थानीय गुणवत्ता जांच दिखाई जा रही है।',
    lightingLabel: 'रोशनी',
    sharpnessLabel: 'साफ़/फ़ोकस',
    framingLabel: 'फ़्रेमिंग',
    localTips: {
      good: 'फोटो बहुत अच्छी और साफ है, इसे इस्तेमाल करें!',
      too_dark: 'रोशनी कम है। खिड़की के पास या अच्छी रोशनी में फोटो लें।',
      too_bright: 'रोशनी बहुत तेज है। सीधी चमक से थोड़ा हटकर फोटो लें।',
      blurry: 'फोटो धुंधली है। फोन को स्थिर पकड़कर फोटो लें।',
      low_contrast: 'उत्पाद के पीछे सादा बैकग्राउंड रखें।',
      framing: 'उत्पाद को कैमरे के बीच में रखें।',
    },
  },
  te: {
    heading: 'ఫోటో కోచ్',
    subheading: 'కెమెరాను మీ ఉత్పత్తి వైపు ఉంచండి. నేను వాయిస్ ద్వారా సూచనలు ఇస్తాను.',
    startingCamera: 'కెమెరా తెరుచుకుంటోంది...',
    perfectBadge: 'చాలా బాగుంది, ఫోటో సిద్ధం!',
    coachingBadge: 'లైవ్ ఫోటో కోచ్',
    captureBtn: 'ఫోటో తీసి పరిశీలించండి',
    uploadBtn: 'ఫోటో అప్‌లోడ్ చేయండి',
    skipBtn: 'దాటవేయి (Skip)',
    usePhotoBtn: 'ఈ ఫోటోను ఉపయోగించండి',
    retakeBtn: 'మళ్ళీ తీయండి',
    recheckBtn: 'మళ్ళీ తనిఖీ చేయండి',
    replayTipBtn: 'సూచన మళ్ళీ వినండి',
    cameraDenied: 'కెమెరా అందుబాటులో లేదు. దయచేసి ఫోటోను అప్‌లోడ్ చేయండి.',
    analyzing: 'ఫోటో నాణ్యతను పరిశీలిస్తోంది...',
    invalidFileType: 'దయచేసి సరైన ఇమేజ్ ఫైల్‌ను ఎంచుకోండి (JPG, PNG, WEBP, GIF).',
    fileTooLarge: 'ఇమేజ్ చాలా పెద్దదిగా ఉంది (గరిష్టంగా 10 MB). చిన్న ఫోటోను ఎంచుకోండి.',
    imageLoadError: 'ఈ ఇమేజ్ ఫైల్‌ను చదవలేకపోయాము. దయచేసి వేరే ఫోటో ఎంచుకోండి.',
    uploadApiError: 'AI ఫోటో కోచ్ అందుబాటులో లేదు; స్థానిక నాణ్యత తనిఖీ చూపబడుతోంది.',
    lightingLabel: 'వెలుతురు',
    sharpnessLabel: 'స్పష్టత',
    framingLabel: 'ఫ్రేమింగ్',
    localTips: {
      good: 'ఫోటో చాలా బాగుంది, దీనిని ఉపయోగించవచ్చు!',
      too_dark: 'వెలుతురు తక్కువగా ఉంది. మంచి లైటింగ్‌లో తీయండి.',
      too_bright: 'వెలుతురు ఎక్కువగా ఉంది. నేరుగా పడే మెరుపును తగ్గించండి.',
      blurry: 'ఫోటో మసకగా ఉంది. ఫోన్‌ను కదలకుండా పట్టుకుని తీయండి.',
      low_contrast: 'సాధారణ బ్యాక్‌గ్రౌండ్‌లో ఉత్పత్తిని ఉంచండి.',
      framing: 'ఉత్పత్తిని కెమెరా మధ్యలో ఉంచండి.',
    },
  },
};

/**
 * Fast client-side canvas quality analysis (<5ms) for instant, deterministic
 * lighting, sharpness, and framing checks.
 */
function analyzeCanvasMetrics(sourceCanvas, lang = 'en') {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  try {
    const sampleSize = 96;
    const tmp = document.createElement('canvas');
    tmp.width = sampleSize;
    tmp.height = sampleSize;
    const ctx = tmp.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(sourceCanvas, 0, 0, sampleSize, sampleSize);
    const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

    const lum = new Float32Array(sampleSize * sampleSize);
    let sum = 0;
    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      lum[p] = l;
      sum += l;
    }

    const totalPixels = lum.length;
    const brightness = sum / totalPixels;

    let varSum = 0;
    for (let p = 0; p < totalPixels; p++) {
      const diff = lum[p] - brightness;
      varSum += diff * diff;
    }
    const contrast = Math.sqrt(varSum / totalPixels);

    // Edge gradient sharpness & center vs outer subject ratio
    let gradSum = 0;
    let gradCount = 0;
    let centerGradSum = 0;
    let centerGradCount = 0;

    const minC = Math.floor(sampleSize * 0.2);
    const maxC = Math.ceil(sampleSize * 0.8);

    for (let y = 1; y < sampleSize - 1; y++) {
      for (let x = 1; x < sampleSize - 1; x++) {
        const idx = y * sampleSize + x;
        const gx = Math.abs(lum[idx + 1] - lum[idx - 1]);
        const gy = Math.abs(lum[idx + sampleSize] - lum[idx - sampleSize]);
        const g = (gx + gy) * 0.5;
        gradSum += g;
        gradCount++;
        if (x >= minC && x <= maxC && y >= minC && y <= maxC) {
          centerGradSum += g;
          centerGradCount++;
        }
      }
    }

    const sharpness = gradCount > 0 ? gradSum / gradCount : 15;
    const centerSharpness = centerGradCount > 0 ? centerGradSum / centerGradCount : sharpness;
    const centerScore = sharpness > 0 ? centerSharpness / sharpness : 1;

    const checks = {
      lighting: 'ok',
      sharpness: 'ok',
      framing: 'ok',
    };
    const issues = [];
    let primaryKey = null;

    if (brightness < 55) {
      checks.lighting = 'bad';
      issues.push('Low lighting');
      primaryKey = 'too_dark';
    } else if (brightness > 235) {
      checks.lighting = 'bad';
      issues.push('Overexposed / glare');
      primaryKey = 'too_bright';
    }

    if (sharpness < 7) {
      checks.sharpness = 'bad';
      issues.push('Slightly blurry');
      if (!primaryKey) primaryKey = 'blurry';
    }

    if (contrast < 18) {
      checks.framing = 'bad';
      issues.push('Low contrast background');
      if (!primaryKey) primaryKey = 'low_contrast';
    } else if (centerScore < 0.55) {
      checks.framing = 'warn';
      issues.push('Center product in frame');
      if (!primaryKey) primaryKey = 'framing';
    }

    const isGood = issues.length === 0;
    const tip = isGood ? t.localTips.good : t.localTips[primaryKey] || t.localTips.too_dark;

    return {
      brightness: Number(brightness.toFixed(1)),
      contrast: Number(contrast.toFixed(1)),
      sharpness: Number(sharpness.toFixed(1)),
      centerScore: Number(centerScore.toFixed(2)),
      checks,
      issues,
      isGood,
      tip,
    };
  } catch (e) {
    return null;
  }
}

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB limit matching server JSON payload limit
const MAX_BASE64_LENGTH = 8 * 1024 * 1024;
const ALLOWED_IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|bmp|avif)$/i;
const PHOTO_TIP_TIMEOUT_MS = 12000;

function isMobileBrowser() {
  if (typeof navigator === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent || ''
  );
}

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

const COACHING_SPEECH_GAP_MS = 8000; // 8 seconds gap between completed voice comment and next comment (5-10s)

async function speakWithFallback(text, language = 'en') {
  if (!text) return { spoken: false, reason: 'empty' };
  try {
    if (typeof speakLib?.speak === 'function') {
      return await speakLib.speak(text, language);
    }
  } catch (e) {
    // Fallback to browser speechSynthesis below
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    return new Promise((resolve) => {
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

        let settled = false;
        let watchdog = null;
        let resumeTicker = null;

        const settle = (result) => {
          if (settled) return;
          settled = true;
          if (watchdog) clearTimeout(watchdog);
          if (resumeTicker) clearInterval(resumeTicker);
          utterance.onend = null;
          utterance.onerror = null;
          resolve(result);
        };

        const maxDuration = Math.max(4000, Math.min(20000, text.length * 150 + 3000));
        watchdog = setTimeout(() => settle({ spoken: true, reason: 'timeout' }), maxDuration);

        resumeTicker = setInterval(() => {
          try {
            if (window.speechSynthesis.paused) window.speechSynthesis.resume();
          } catch {
            // Ignore
          }
        }, 1500);

        utterance.onend = () => settle({ spoken: true });
        utterance.onerror = (err) => settle({ spoken: false, reason: err?.error || 'error' });

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        resolve({ spoken: false, reason: 'error' });
      }
    });
  }
  return { spoken: false, reason: 'unsupported' };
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
  const abortControllerRef = useRef(null);
  const requestSeqRef = useRef(0);
  const lastSpokenTipRef = useRef('');
  const lastMetricsRef = useRef(null);
  const fileInputRef = useRef(null);
  const mobileCameraInputRef = useRef(null);
  const isSpeakingRef = useRef(false);
  const speechEndTimeRef = useRef(0);

  const isVoiceActive = useCallback(() => {
    if (isSpeakingRef.current) return true;
    if (typeof speakLib?.isSpeaking === 'function' && speakLib.isSpeaking()) return true;
    if (typeof window !== 'undefined' && window.speechSynthesis?.speaking) return true;
    return false;
  }, []);

  const speakCoachingTip = useCallback(
    async (text, language) => {
      if (!text) return;
      try {
        isSpeakingRef.current = true;
        await speakWithFallback(text, language);
      } catch {
        // Ignore speech failure
      } finally {
        isSpeakingRef.current = false;
        speechEndTimeRef.current = Date.now();
      }
    },
    []
  );

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [tip, setTip] = useState('');
  const [isGood, setIsGood] = useState(false);
  const [issues, setIssues] = useState([]);
  const [checks, setChecks] = useState({
    lighting: 'ok',
    sharpness: 'ok',
    framing: 'ok',
  });
  const [isChecking, setIsChecking] = useState(false);
  const [capturedImage, setCapturedImage] = useState(photoUrl || null);
  const [uploadError, setUploadError] = useState('');

  const abortPendingRequest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    inFlightRef.current = false;
  }, []);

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
      return () => {
        stopCamera();
      };
    }
    stopCamera();
    return undefined;
  }, [capturedImage, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      abortPendingRequest();
      stopCamera();
      stopSpeakingWithFallback();
    };
  }, [abortPendingRequest, stopCamera]);

  const extractFrameWithMetrics = useCallback(
    (maxDim = 640, quality = 0.65) => {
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
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const metrics = analyzeCanvasMetrics(canvas, lang);
      return { dataUrl, metrics };
    },
    [lang]
  );

  const requestPhotoTip = useCallback(
    async (imageBase64, clientMetrics = null, { force = false } = {}) => {
      if (!imageBase64) return;
      if (inFlightRef.current && !force) return;

      if (force) {
        abortPendingRequest();
      }

      const seq = ++requestSeqRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;
      inFlightRef.current = true;
      setIsChecking(true);

      let timedOut = false;
      const timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, PHOTO_TIP_TIMEOUT_MS);

      // Apply instant local check feedback right away so UI feels responsive
      if (clientMetrics) {
        lastMetricsRef.current = clientMetrics;
        if (clientMetrics.checks) {
          setChecks(clientMetrics.checks);
        }
        if (force) {
          setIsGood(Boolean(clientMetrics.isGood));
          setIssues(Array.isArray(clientMetrics.issues) ? clientMetrics.issues : []);
          if (clientMetrics.tip) setTip(clientMetrics.tip);
        }
      }

      try {
        const res = await fetch('/api/photo/tip', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64,
            language: lang,
            productName,
            clientMetrics: clientMetrics
              ? {
                  brightness: clientMetrics.brightness,
                  contrast: clientMetrics.contrast,
                  sharpness: clientMetrics.sharpness,
                  centerScore: clientMetrics.centerScore,
                }
              : null,
          }),
          signal: controller.signal,
        });

        if (seq !== requestSeqRef.current) return;
        if (res.status === 413) {
          setUploadError(t.fileTooLarge);
          throw new Error('HTTP 413');
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (seq !== requestSeqRef.current) return;

        const nextTip = typeof data?.tip === 'string' ? data.tip.trim() : '';
        const nextIsGood = Boolean(data?.isGood);
        const nextIssues = Array.isArray(data?.issues) ? data.issues : [];
        const nextChecks =
          data?.checks && typeof data.checks === 'object'
            ? data.checks
            : nextIsGood
              ? { lighting: 'ok', sharpness: 'ok', framing: 'ok' }
              : clientMetrics?.checks || { lighting: 'warn', sharpness: 'ok', framing: 'ok' };

        setIsGood(nextIsGood);
        setIssues(nextIssues);
        setChecks(nextChecks);
        setIsChecking(false);

        const resolvedTip = nextTip || (nextIsGood ? t.localTips.good : '');
        if (resolvedTip) {
          setTip(resolvedTip);
          const timeSinceSpeech = Date.now() - speechEndTimeRef.current;
          const outsideCooldown = speechEndTimeRef.current === 0 || timeSinceSpeech >= COACHING_SPEECH_GAP_MS;
          const shouldSpeak = force || (resolvedTip !== lastSpokenTipRef.current && !isVoiceActive() && outsideCooldown);

          if (shouldSpeak) {
            lastSpokenTipRef.current = resolvedTip;
            await speakCoachingTip(resolvedTip, lang);
          }
        }
      } catch (err) {
        if ((err?.name === 'AbortError' && !timedOut) || seq !== requestSeqRef.current) return;
        setIsChecking(false);
        // Fall back to deterministic client metrics so review never stalls or fails
        if (clientMetrics) {
          setIsGood(Boolean(clientMetrics.isGood));
          setIssues(Array.isArray(clientMetrics.issues) ? clientMetrics.issues : []);
          if (clientMetrics.checks) setChecks(clientMetrics.checks);
          if (clientMetrics.tip) {
            setTip(clientMetrics.tip);
            const timeSinceSpeech = Date.now() - speechEndTimeRef.current;
            const outsideCooldown = speechEndTimeRef.current === 0 || timeSinceSpeech >= COACHING_SPEECH_GAP_MS;
            const shouldSpeak = force || (clientMetrics.tip !== lastSpokenTipRef.current && !isVoiceActive() && outsideCooldown);

            if (shouldSpeak) {
              lastSpokenTipRef.current = clientMetrics.tip;
              await speakCoachingTip(clientMetrics.tip, lang);
            }
          }
        } else if (force) {
          setTip((prev) => prev || t.uploadApiError);
        }
      } finally {
        clearTimeout(timeoutId);
        if (seq === requestSeqRef.current) {
          inFlightRef.current = false;
          setIsChecking(false);
        }
      }
    },
    [abortPendingRequest, isVoiceActive, lang, productName, speakCoachingTip, t.fileTooLarge, t.localTips.good, t.uploadApiError]
  );

  // Live camera coaching: let voice complete current sentence, then wait 5-10s gap before next comment
  useEffect(() => {
    if (!cameraReady || capturedImage) return;

    let timer = null;
    let isCancelled = false;

    const scheduleNext = (delayMs) => {
      if (isCancelled) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(runCoachingCycle, delayMs);
    };

    const runCoachingCycle = async () => {
      if (isCancelled || !cameraReady || capturedImage) return;

      // 1. If voice is currently speaking, do NOT interrupt; let current sentence complete
      if (isVoiceActive()) {
        scheduleNext(1000);
        return;
      }

      // 2. If within the 5-10s gap after speech finished, wait out remaining gap
      const elapsedSinceSpeech = Date.now() - speechEndTimeRef.current;
      if (speechEndTimeRef.current > 0 && elapsedSinceSpeech < COACHING_SPEECH_GAP_MS) {
        const remainingGap = Math.max(1000, COACHING_SPEECH_GAP_MS - elapsedSinceSpeech);
        // While waiting in the gap, smoothly update visual checklist pills without speaking
        const fastFrame = extractFrameWithMetrics(640, 0.65);
        if (fastFrame?.metrics?.checks) {
          setChecks(fastFrame.metrics.checks);
        }
        scheduleNext(remainingGap);
        return;
      }

      // 3. Gap has passed: analyze frame and give the next comment if needed
      if (!inFlightRef.current) {
        const extracted = extractFrameWithMetrics(640, 0.65);
        if (extracted) {
          await requestPhotoTip(extracted.dataUrl, extracted.metrics);
        }
      }

      // 4. Schedule next check cycle
      scheduleNext(1500);
    };

    // Initial check 1 second after camera is ready
    timer = setTimeout(runCoachingCycle, 1000);

    return () => {
      isCancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [cameraReady, capturedImage, extractFrameWithMetrics, isVoiceActive, requestPhotoTip]);

  const handleReplayTip = async () => {
    if (!tip) return;
    stopSpeakingWithFallback();
    isSpeakingRef.current = false;
    speechEndTimeRef.current = 0;
    await speakCoachingTip(tip, lang);
  };

  const handleCapture = () => {
    abortPendingRequest();
    stopSpeakingWithFallback();
    isSpeakingRef.current = false;
    speechEndTimeRef.current = 0;
    setUploadError('');
    const extracted = extractFrameWithMetrics(1280, 0.85);
    if (extracted?.dataUrl) {
      stopCamera();
      setCapturedImage(extracted.dataUrl);
      requestPhotoTip(extracted.dataUrl, extracted.metrics, { force: true });
    } else if (isMobileBrowser() && mobileCameraInputRef.current) {
      mobileCameraInputRef.current.click();
    } else if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = (e) => {
    const inputEl = e.target;
    const file = inputEl?.files?.[0];
    if (inputEl) {
      inputEl.value = '';
    }
    if (!file) return;

    const mime = (file.type || '').toLowerCase();
    const hasValidMime = mime.startsWith('image/') && mime !== 'image/svg+xml';
    const hasValidExt = ALLOWED_IMAGE_EXT_RE.test(file.name || '');

    if ((mime && !hasValidMime) || (!mime && !hasValidExt)) {
      setUploadError(t.invalidFileType);
      return;
    }

    if (file.size === 0) {
      setUploadError(t.imageLoadError);
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError(t.fileTooLarge);
      return;
    }

    setUploadError('');
    abortPendingRequest();
    stopSpeakingWithFallback();
    isSpeakingRef.current = false;
    speechEndTimeRef.current = 0;

    const reader = new FileReader();
    reader.onerror = () => {
      setUploadError(t.imageLoadError);
    };
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => {
        setUploadError(t.imageLoadError);
      };
      img.onload = () => {
        try {
          if (!img.width || !img.height) {
            setUploadError(t.imageLoadError);
            return;
          }
          const maxDim = 1280;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setUploadError(t.imageLoadError);
            return;
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          let dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          if (dataUrl.length > MAX_BASE64_LENGTH) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.65);
          }
          if (!dataUrl || dataUrl === 'data:,' || dataUrl.length > MAX_BASE64_LENGTH) {
            setUploadError(t.fileTooLarge);
            return;
          }

          const metrics = analyzeCanvasMetrics(canvas, lang);
          stopCamera();
          setUploadError('');
          setCapturedImage(dataUrl);
          requestPhotoTip(dataUrl, metrics, { force: true });
        } catch {
          setUploadError(t.imageLoadError);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleRecheckCaptured = () => {
    if (!capturedImage) return;
    abortPendingRequest();
    stopSpeakingWithFallback();
    isSpeakingRef.current = false;
    speechEndTimeRef.current = 0;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width || 640;
      canvas.height = img.height || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const metrics = analyzeCanvasMetrics(canvas, lang);
      requestPhotoTip(capturedImage, metrics, { force: true });
    };
    img.src = capturedImage;
  };

  const handleUsePhoto = () => {
    if (!capturedImage || isChecking) return;
    abortPendingRequest();
    stopSpeakingWithFallback();
    isSpeakingRef.current = false;
    speechEndTimeRef.current = 0;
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
    abortPendingRequest();
    stopSpeakingWithFallback();
    isSpeakingRef.current = false;
    speechEndTimeRef.current = 0;
    lastSpokenTipRef.current = '';
    setUploadError('');
    setCapturedImage(null);
    setIsGood(false);
    setIssues([]);
    setTip('');
  };

  const handleSkip = () => {
    abortPendingRequest();
    stopCamera();
    stopSpeakingWithFallback();
    isSpeakingRef.current = false;
    speechEndTimeRef.current = 0;
    setStep('listing');
  };

  const renderCheckPill = (label, status) => {
    const isOk = status === 'ok';
    const isBad = status === 'bad';
    return (
      <div
        className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border ${
          isGood
            ? 'bg-white/20 text-white border-white/40'
            : isOk
              ? 'bg-green-50 text-[#2E7D32] border-green-300'
              : isBad
                ? 'bg-red-50 text-red-700 border-red-300'
                : 'bg-white text-amber-800 border-amber-300'
        }`}
      >
        <span>{isOk ? '✓' : isBad ? '✕' : '!'}</span>
        <span>{label}</span>
      </div>
    );
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-4 text-[16px] text-gray-900">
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

      {/* Spoken Tip & Quality Review Banner */}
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
              onClick={handleReplayTip}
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
          {isChecking && !tip ? t.analyzing : tip || t.subheading}
        </p>

        {/* 3-Point Quality Checklist (Lighting, Focus, Framing) */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          {renderCheckPill(t.lightingLabel, checks.lighting)}
          {renderCheckPill(t.sharpnessLabel, checks.sharpness)}
          {renderCheckPill(t.framingLabel, checks.framing)}
        </div>

        {issues.length > 0 && !isGood && (
          <div className="flex flex-wrap gap-2 mt-2.5">
            {issues.map((issue, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 rounded-lg bg-white/90 text-gray-800 text-sm font-semibold border border-[#F4B400]"
              >
                {issue}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Upload / Validation Error Alert */}
      {uploadError && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-red-50 border-2 border-red-400 text-red-900 text-sm font-bold flex items-start gap-2 shadow-xs"
        >
          <span>⚠️</span>
          <span>{uploadError}</span>
        </div>
      )}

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
                {/* Center Framing Guide Overlay */}
                {cameraReady && (
                  <div className="pointer-events-none absolute inset-6 border-2 border-dashed border-white/50 rounded-xl" />
                )}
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
              onChange={handleFileUpload}
              className="hidden"
            />
            <input
              ref={mobileCameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => {
                setUploadError('');
                fileInputRef.current?.click();
              }}
              className="w-full py-3.5 px-5 rounded-2xl border-2 border-[#2E7D32] bg-white text-[#2E7D32] font-bold text-lg min-h-[54px] flex items-center justify-center gap-2 active:scale-98 transition"
            >
              <span>📁</span>
              <span>{t.uploadBtn}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Preview & Review Mode */
        <div className="space-y-4">
          <div
            className={`relative w-full aspect-[4/3] bg-gray-100 rounded-2xl overflow-hidden border-4 shadow-md ${
              isGood ? 'border-[#2E7D32]' : 'border-[#F4B400]'
            }`}
          >
            <img
              src={capturedImage}
              alt={productName}
              className="w-full h-full object-contain bg-black"
            />
            {isChecking && (
              <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/75 text-white text-sm font-semibold">
                {t.analyzing}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3">
            <button
              type="button"
              onClick={handleUsePhoto}
              disabled={isChecking}
              className="w-full py-4 px-6 rounded-2xl bg-[#2E7D32] text-white font-bold text-xl shadow-md min-h-[60px] flex items-center justify-center gap-2 active:scale-98 transition disabled:opacity-60"
            >
              <span>✓</span>
              <span>{isChecking ? t.analyzing : t.usePhotoBtn}</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleRecheckCaptured}
                disabled={isChecking}
                className="w-full py-3.5 px-4 rounded-2xl border-2 border-[#F4B400] bg-[#FFF8E1] text-gray-900 font-bold text-base min-h-[54px] flex items-center justify-center gap-1.5 active:scale-98 transition disabled:opacity-60"
              >
                <span>🔍</span>
                <span>{t.recheckBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleRetake}
                className="w-full py-3.5 px-4 rounded-2xl border-2 border-gray-400 bg-white text-gray-800 font-bold text-base min-h-[54px] flex items-center justify-center gap-1.5 active:scale-98 transition"
              >
                <span>↺</span>
                <span>{t.retakeBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
