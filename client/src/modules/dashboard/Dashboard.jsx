import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../../context/AppState.jsx';
import { getInsights } from '../../lib/api.js';
import * as speakLib from '../../lib/speak.js';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  BarController,
  LineController,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  BarController,
  LineController
);

const LOCALE_MAP = {
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  en: 'en-IN',
};

const UI_TEXT = {
  en: {
    heading: 'Your Sales Insights',
    subheading: 'See how your homemade products are performing over the last 30 days.',
    demoBadge: 'Demo data',
    bestSellerTitle: 'Best Selling',
    mostViewedTitle: 'Most Viewed',
    needsImprovementTitle: 'Needs Improvement',
    insightHeading: 'Spoken Sales Insight',
    replayInsight: 'Hear Insight Again',
    stopSpeech: 'Stop',
    barChartTitle: 'Product Views vs Orders',
    lineChartTitle: '30-Day Revenue Trend (₹)',
    askTitle: 'Ask About Your Sales',
    askHint: 'Press Wispr Flow or type a question',
    askPlaceholder: "e.g. 'Which product is selling best?'",
    askBtn: 'Ask',
    retryBtn: 'Retry Loading Data',
    loadingText: 'Loading sales insights...',
    errorHeading: 'Could not load sales insights',
    errorSub: 'Please check your connection and tap retry.',
    conversionLabel: 'Conversion',
    viewsLabel: 'Views',
    ordersLabel: 'Orders',
    revenueLabel: 'Revenue',
  },
  ta: {
    heading: 'உங்கள் விற்பனை விவரங்கள்',
    subheading: 'கடந்த 30 நாட்களில் உங்கள் தயாரிப்புகளின் விற்பனை நிலவரம்.',
    demoBadge: 'மாதிரித் தரவு',
    bestSellerTitle: 'அதிக விற்பனை',
    mostViewedTitle: 'அதிகம் பார்த்தவை',
    needsImprovementTitle: 'மேம்படுத்த வேண்டியவை',
    insightHeading: 'குரல் வழிகாட்டுதல்',
    replayInsight: 'மீண்டும் கேள்',
    stopSpeech: 'நிறுத்து',
    barChartTitle: 'பார்வைகள் மற்றும் ஆர்டர்கள்',
    lineChartTitle: '30 நாள் வருவாய் வளர்ச்சி (₹)',
    askTitle: 'விற்பனை பற்றி கேளுங்கள்',
    askHint: 'Wispr Flow மூலம் பேசவும் அல்லது தட்டச்சு செய்யவும்',
    askPlaceholder: "எ.கா: 'எந்தப் பொருள் அதிகம் விற்கிறது?'",
    askBtn: 'கேள்',
    retryBtn: 'மீண்டும் முயற்சி செய்',
    loadingText: 'விவரங்கள் ஏற்றப்படுகின்றன...',
    errorHeading: 'விவரங்களை ஏற்ற முடியவில்லை',
    errorSub: 'இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    conversionLabel: 'விற்பனை விகிதம்',
    viewsLabel: 'பார்வைகள்',
    ordersLabel: 'ஆர்டர்கள்',
    revenueLabel: 'வருவாய்',
  },
  hi: {
    heading: 'आपकी बिक्री की जानकारी',
    subheading: 'पिछले 30 दिनों में आपके उत्पादों का प्रदर्शन देखें।',
    demoBadge: 'डेमो डेटा',
    bestSellerTitle: 'सबसे ज्यादा बिकने वाला',
    mostViewedTitle: 'सबसे ज्यादा देखा गया',
    needsImprovementTitle: 'सुधार की आवश्यकता',
    insightHeading: 'बिक्री का सुझाव',
    replayInsight: 'सुझाव फिर से सुनें',
    stopSpeech: 'रोकें',
    barChartTitle: 'उत्पाद व्यूज बनाम ऑर्डर',
    lineChartTitle: '30 दिनों का आय रुझान (₹)',
    askTitle: 'अपनी बिक्री के बारे में पूछें',
    askHint: 'Wispr Flow से बोलें या प्रश्न लिखें',
    askPlaceholder: "जैसे: 'कौन सा उत्पाद सबसे ज्यादा बिक रहा है?'",
    askBtn: 'पूछें',
    retryBtn: 'पुनः प्रयास करें',
    loadingText: 'जानकारी लोड हो रही है...',
    errorHeading: 'जानकारी लोड नहीं हो सकी',
    errorSub: 'कृपया इंटरनेट जांचें और पुनः प्रयास करें।',
    conversionLabel: 'कन्वर्जन दर',
    viewsLabel: 'व्यूज',
    ordersLabel: 'ऑर्डर',
    revenueLabel: 'आय',
  },
  te: {
    heading: 'మీ అమ్మకాల సమాచారం',
    subheading: 'గత 30 రోజుల్లో మీ ఉత్పత్తుల పనితీరును పరిశీలించండి.',
    demoBadge: 'డెమో డేటా',
    bestSellerTitle: 'అత్యధికంగా అమ్ముడైనది',
    mostViewedTitle: 'ఎక్కువ మంది చూసినది',
    needsImprovementTitle: 'మెరుగుపరచాల్సినది',
    insightHeading: 'వాయిస్ సలహా',
    replayInsight: 'సలహాను మళ్ళీ వినండి',
    stopSpeech: 'ఆపు',
    barChartTitle: 'ఉత్పత్తి వ్యూస్ vs ఆర్డర్లు',
    lineChartTitle: '30 రోజుల ఆదాయ ధోరణి (₹)',
    askTitle: 'మీ అమ్మకాల గురించి అడగండి',
    askHint: 'Wispr Flow ద్వారా మాట్లాడండి లేదా ప్రశ్నను నమోదు చేయండి',
    askPlaceholder: "ఉదా: 'ఏ ఉత్పత్తి ఎక్కువగా అమ్ముడవుతోంది?'",
    askBtn: 'అడగండి',
    retryBtn: 'మళ్ళీ ప్రయత్నించండి',
    loadingText: 'సమాచారం లోడ్ అవుతోంది...',
    errorHeading: 'సమాచారం లోడ్ కాలేదు',
    errorSub: 'దయచేసి ఇంటర్నెట్ తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.',
    conversionLabel: 'కన్వర్షన్ రేటు',
    viewsLabel: 'వ్యూస్',
    ordersLabel: 'ఆర్డర్లు',
    revenueLabel: 'ఆదాయం',
  },
};

function speakWithFallback(text, language = 'en') {
  if (!text) return;
  try {
    if (typeof speakLib?.speak === 'function') {
      speakLib.speak(text, language);
      return;
    }
  } catch (e) {
    // fallback
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const targetLocale = LOCALE_MAP[language] || 'en-IN';
      utterance.lang = targetLocale;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      // ignore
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
    // ignore
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export default function Dashboard() {
  const { language = 'en', setStep = () => {} } = useApp() || {};
  const lang = ['ta', 'hi', 'te', 'en'].includes(language) ? language : 'en';
  const t = UI_TEXT[lang] || UI_TEXT.en;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Question answering state
  const [questionInput, setQuestionInput] = useState('');
  const [answer, setAnswer] = useState(null);

  // Chart Canvas Refs
  const barChartRef = useRef(null);
  const lineChartRef = useRef(null);
  const barChartInstanceRef = useRef(null);
  const lineChartInstanceRef = useRef(null);

  // Fetch sales insights from backend
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getInsights(lang);
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to fetch sales insights');
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    fetchData();
    return () => {
      stopSpeakingWithFallback();
    };
  }, [fetchData]);

  // Handle Spoken Insight
  const handlePlayInsight = useCallback(
    (textToSpeak) => {
      const speechText = textToSpeak || data?.insight;
      if (!speechText) return;
      setIsSpeaking(true);
      speakWithFallback(speechText, lang);
    },
    [data, lang]
  );

  const handleStopSpeech = () => {
    stopSpeakingWithFallback();
    setIsSpeaking(false);
  };

  // Render Bar Chart (Views vs Orders)
  useEffect(() => {
    if (!data?.products || !barChartRef.current) return;

    if (barChartInstanceRef.current) {
      barChartInstanceRef.current.destroy();
    }

    const labels = data.products.map((p) => p.name.replace('Homemade ', ''));
    const viewsData = data.products.map((p) => p.totalViews);
    const ordersData = data.products.map((p) => p.totalOrders);

    const ctx = barChartRef.current.getContext('2d');
    barChartInstanceRef.current = new ChartJS(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: t.viewsLabel,
            data: viewsData,
            backgroundColor: '#F4B400',
            borderRadius: 6,
            barPercentage: 0.7,
            categoryPercentage: 0.8,
          },
          {
            label: t.ordersLabel,
            data: ordersData,
            backgroundColor: '#2E7D32',
            borderRadius: 6,
            barPercentage: 0.7,
            categoryPercentage: 0.8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              boxWidth: 14,
              font: { size: 13, weight: 'bold' },
            },
          },
          tooltip: {
            padding: 10,
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 13 },
          },
        },
        scales: {
          x: {
            ticks: {
              font: { size: 11, weight: '600' },
              maxRotation: 45,
              minRotation: 25,
            },
            grid: { display: false },
          },
          y: {
            beginAtZero: true,
            ticks: { font: { size: 12 } },
            grid: { color: '#E2E8F0' },
          },
        },
      },
    });

    return () => {
      if (barChartInstanceRef.current) {
        barChartInstanceRef.current.destroy();
      }
    };
  }, [data, t]);

  // Render Line Chart (30-Day Revenue Trend)
  useEffect(() => {
    if (!data?.dailyHistory || !lineChartRef.current) return;

    if (lineChartInstanceRef.current) {
      lineChartInstanceRef.current.destroy();
    }

    // Simplify labels to "Day 1", "Day 5", etc. or "11/01"
    const labels = data.dailyHistory.map((d) => d.date.slice(5)); // '11-01'
    const revenueData = data.dailyHistory.map((d) => d.revenue);

    const ctx = lineChartRef.current.getContext('2d');
    lineChartInstanceRef.current = new ChartJS(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: `${t.revenueLabel} (₹)`,
            data: revenueData,
            borderColor: '#2E7D32',
            backgroundColor: 'rgba(46, 125, 50, 0.12)',
            fill: true,
            tension: 0.35,
            pointRadius: 2.5,
            pointHoverRadius: 6,
            pointBackgroundColor: '#2E7D32',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              boxWidth: 14,
              font: { size: 13, weight: 'bold' },
            },
          },
          tooltip: {
            padding: 10,
            callbacks: {
              label: (item) => ` ₹${item.raw.toLocaleString('en-IN')}`,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              font: { size: 10 },
              maxTicksLimit: 10,
            },
            grid: { display: false },
          },
          y: {
            beginAtZero: true,
            ticks: {
              callback: (val) => `₹${val}`,
              font: { size: 11 },
            },
            grid: { color: '#E2E8F0' },
          },
        },
      },
    });

    return () => {
      if (lineChartInstanceRef.current) {
        lineChartInstanceRef.current.destroy();
      }
    };
  }, [data, t]);

  // Answer seller questions deterministically from retrieved sales data
  const handleAnswerQuestion = (questionText) => {
    const raw = (questionText || questionInput).trim();
    if (!raw || !data) return;

    const lower = raw.toLowerCase();
    const summary = data.summary || {};
    const products = data.products || [];

    let answerText = '';

    // 1. Best selling question
    if (
      lower.includes('best') ||
      lower.includes('selling') ||
      lower.includes('top') ||
      lower.includes('விற்பனை') ||
      lower.includes('बिक्री') ||
      lower.includes('అమ్మకాలు')
    ) {
      const best = summary.bestSeller || products[0];
      answerText = `🏆 Your best-selling product is ${best.name} with ${best.orders} orders and ₹${best.revenue.toLocaleString('en-IN')} in revenue!`;
    }
    // 2. Most viewed question
    else if (
      lower.includes('view') ||
      lower.includes('popular') ||
      lower.includes('பார்வை') ||
      lower.includes('व्यू') ||
      lower.includes('చూసిన')
    ) {
      const mv = summary.mostViewed || products[0];
      answerText = `👀 Your most viewed product is ${mv.name} with ${mv.views.toLocaleString('en-IN')} total views.`;
    }
    // 3. Needs improvement question
    else if (
      lower.includes('improve') ||
      lower.includes('low') ||
      lower.includes('poor') ||
      lower.includes('bad') ||
      lower.includes('மேம்படுத்த') ||
      lower.includes('सुधार') ||
      lower.includes('తక్కువ')
    ) {
      const imp = summary.needsImprovement || products[products.length - 1];
      answerText = `⚠️ ${imp.name} has ${imp.views} views but only ${imp.orders} orders (${imp.conversionRate}% conversion). Updating its photo or reducing the price could boost sales!`;
    }
    // 4. Revenue question
    else if (
      lower.includes('revenue') ||
      lower.includes('money') ||
      lower.includes('total') ||
      lower.includes('कमाई') ||
      lower.includes('வருவாய்') ||
      lower.includes('ఆదాయం')
    ) {
      answerText = `💰 In the last 30 days, you made ₹${summary.totalRevenue?.toLocaleString('en-IN')} across ${summary.totalOrders} total orders!`;
    }
    // General fallback
    else {
      answerText = `You have 5 products listed. Your top seller is ${summary.bestSeller?.name} (₹${summary.bestSeller?.revenue}). Try asking: "Which product is selling best?" or "Which product needs improvement?"`;
    }

    setAnswer(answerText);
    speakWithFallback(answerText, lang);
  };

  return (
    <div className="w-full max-w-5xl lg:max-w-6xl mx-auto p-4 sm:p-6 space-y-6 text-gray-900 text-[16px]">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-gray-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-gray-900 leading-tight tracking-tight">
              {t.heading}
            </h2>
          </div>
          <p className="text-sm font-medium text-gray-600 mt-1">
            {t.subheading}
          </p>
        </div>
        <span className="shrink-0 px-3 py-1 rounded-full bg-[#FFF8E1] border border-[#F4B400] text-gray-900 text-xs font-black uppercase tracking-wider">
          {t.demoBadge}
        </span>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4 animate-pulse">
          <div className="h-28 bg-amber-100/50 rounded-2xl border-2 border-amber-200" />
          <div className="grid grid-cols-3 gap-2">
            <div className="h-24 bg-gray-200 rounded-xl" />
            <div className="h-24 bg-gray-200 rounded-xl" />
            <div className="h-24 bg-gray-200 rounded-xl" />
          </div>
          <div className="h-64 bg-gray-200 rounded-2xl" />
          <p className="text-center font-bold text-gray-600 text-sm">{t.loadingText}</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="p-5 rounded-2xl bg-red-50 border-2 border-red-300 text-red-900 space-y-3 text-center">
          <span className="text-3xl">⚠️</span>
          <h3 className="text-lg font-bold">{t.errorHeading}</h3>
          <p className="text-sm text-red-700">{t.errorSub}</p>
          <button
            type="button"
            onClick={fetchData}
            className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-sm"
          >
            {t.retryBtn}
          </button>
        </div>
      )}

      {/* Content when loaded */}
      {!loading && data && (
        <>
          {/* Spoken AI Insight Bubble */}
          <div className="p-4 rounded-2xl bg-[#FFF8E1] border-2 border-[#F4B400] shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4B400] text-gray-900 text-xs font-extrabold uppercase">
                🎙️ {t.insightHeading}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handlePlayInsight()}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#F4B400] text-gray-900 font-bold text-xs min-h-[38px] flex items-center gap-1.5 active:scale-95 transition"
                >
                  <span>🔊</span>
                  <span>{t.replayInsight}</span>
                </button>
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={handleStopSpeech}
                    className="px-2.5 py-1.5 rounded-xl bg-gray-200 text-gray-800 font-bold text-xs"
                  >
                    {t.stopSpeech}
                  </button>
                )}
              </div>
            </div>

            <p className="text-lg font-bold text-gray-900 leading-snug">
              "{data.insight}"
            </p>
          </div>

          {/* Dynamic Summary Cards */}
          <div className="grid grid-cols-3 gap-2">
            {/* Best Seller */}
            <div className="p-3 rounded-2xl bg-white border-2 border-green-200 shadow-xs flex flex-col justify-between">
              <span className="text-[11px] font-black uppercase text-[#2E7D32] tracking-tight">
                🏆 {t.bestSellerTitle}
              </span>
              <div className="my-1">
                <div className="text-sm font-extrabold text-gray-900 line-clamp-2 leading-tight">
                  {data.summary?.bestSeller?.name}
                </div>
              </div>
              <div className="text-xs font-black text-[#2E7D32]">
                {data.summary?.bestSeller?.orders} {t.ordersLabel}
              </div>
            </div>

            {/* Most Viewed */}
            <div className="p-3 rounded-2xl bg-white border-2 border-amber-200 shadow-xs flex flex-col justify-between">
              <span className="text-[11px] font-black uppercase text-amber-700 tracking-tight">
                👀 {t.mostViewedTitle}
              </span>
              <div className="my-1">
                <div className="text-sm font-extrabold text-gray-900 line-clamp-2 leading-tight">
                  {data.summary?.mostViewed?.name}
                </div>
              </div>
              <div className="text-xs font-black text-amber-800">
                {data.summary?.mostViewed?.views} {t.viewsLabel}
              </div>
            </div>

            {/* Needs Improvement */}
            <div className="p-3 rounded-2xl bg-white border-2 border-red-200 shadow-xs flex flex-col justify-between">
              <span className="text-[11px] font-black uppercase text-red-700 tracking-tight">
                ⚠️ {t.needsImprovementTitle}
              </span>
              <div className="my-1">
                <div className="text-sm font-extrabold text-gray-900 line-clamp-2 leading-tight">
                  {data.summary?.needsImprovement?.name}
                </div>
              </div>
              <div className="text-xs font-black text-red-700">
                {data.summary?.needsImprovement?.conversionRate}% {t.conversionLabel}
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Chart 1: Product Views vs Orders (Bar Chart) */}
            <div className="p-4 rounded-2xl bg-white border-2 border-gray-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-gray-900">
                  {t.barChartTitle}
                </h3>
                <span className="text-xs text-gray-500 font-semibold">5 Products</span>
              </div>
              <div className="w-full h-64 relative">
                <canvas ref={barChartRef} />
              </div>
            </div>

            {/* Chart 2: 30-Day Revenue Trend (Line Chart) */}
            <div className="p-4 rounded-2xl bg-white border-2 border-gray-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-gray-900">
                  {t.lineChartTitle}
                </h3>
                <span className="text-xs font-extrabold text-[#2E7D32]">
                  Total: ₹{data.summary?.totalRevenue?.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="w-full h-64 relative">
                <canvas ref={lineChartRef} />
              </div>
            </div>
          </div>

          {/* Seller Voice Question Interaction */}
          <div className="p-4 rounded-2xl bg-white border-2 border-[#2E7D32] shadow-sm space-y-3">
            <div>
              <h3 className="text-base font-extrabold text-gray-900">
                💬 {t.askTitle}
              </h3>
              <p className="text-xs font-semibold text-gray-600">
                {t.askHint}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAnswerQuestion();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder={t.askPlaceholder}
                className="flex-1 px-3 py-2.5 rounded-xl border-2 border-gray-300 text-base focus:outline-none focus:border-[#2E7D32]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#2E7D32] text-white font-bold text-base min-h-[46px] active:scale-95 transition"
              >
                {t.askBtn}
              </button>
            </form>

            {/* Quick Question Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                'Which product is selling best?',
                'Which product has the most views?',
                'Which product needs improvement?',
                'What is my total sales revenue?',
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setQuestionInput(chip);
                    handleAnswerQuestion(chip);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#FAF7F2] border border-gray-300 text-xs font-bold text-gray-800 hover:border-[#F4B400] active:scale-95 transition"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Question Answer Result */}
            {answer && (
              <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-gray-900 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2E7D32] uppercase">
                    Answer
                  </span>
                  <button
                    type="button"
                    onClick={() => speakWithFallback(answer, lang)}
                    className="text-xs font-bold text-[#2E7D32] hover:underline flex items-center gap-1"
                  >
                    <span>🔊 Listen</span>
                  </button>
                </div>
                <p className="text-base font-semibold text-gray-900 leading-snug">
                  {answer}
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
