/**
 * api.js - Centralized API fetch helpers for Speak_2_Sell backend endpoints
 */

export async function postChat({ language, history, productCard, userText }) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language, history, productCard, userText }),
  });
  if (!res.ok) throw new Error(`Chat API error (${res.status})`);
  return res.json();
}

export async function postTranslate({ text, targetLanguage }) {
  const res = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, targetLanguage }),
  });
  if (!res.ok) throw new Error(`Translate API error (${res.status})`);
  return res.json();
}

export async function postPhotoTip({ imageBase64, language, productName }) {
  const res = await fetch('/api/photo/tip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64, language, productName }),
  });
  if (!res.ok) throw new Error(`Photo tip API error (${res.status})`);
  return res.json();
}

export async function postListing({ productCard, language, marketplace }) {
  const res = await fetch('/api/listing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productCard, language, marketplace }),
  });
  if (!res.ok) throw new Error(`Listing API error (${res.status})`);
  return res.json();
}

export async function postPublish({ listing }) {
  const res = await fetch('/api/publish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ listing }),
  });
  if (!res.ok) throw new Error(`Publish API error (${res.status})`);
  return res.json();
}

export async function getInsights(language = 'en') {
  const res = await fetch(`/api/insights?language=${encodeURIComponent(language)}`);
  if (!res.ok) throw new Error(`Insights API error (${res.status})`);
  return res.json();
}
