/**
 * speak.js - Spoken replies via browser speechSynthesis
 * Contract:
 * - speak(text, languageCode): speaks text using browser speechSynthesis, selecting best matching voice
 * - stopSpeaking(): cancels any ongoing speech
 */

const LOCALE_MAP = {
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  en: 'en-IN',
};

export function speak(text, languageCode = 'en') {
  if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  try {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const targetLocale = LOCALE_MAP[languageCode] || 'en-IN';
    utterance.lang = targetLocale;
    utterance.rate = 0.95; // slightly slower for high clarity

    const voices = window.speechSynthesis.getVoices() || [];
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(languageCode.toLowerCase())) ||
      voices.find((v) => v.lang.toLowerCase().includes(languageCode.toLowerCase()));

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('[speak.js] Speech synthesis error:', err);
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (err) {
      // Ignore
    }
  }
}

export default {
  speak,
  stopSpeaking,
};
