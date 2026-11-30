<a id="top"></a>

<div align="center">

# Speak_2_Sell 🎙️📦✨

### **"If she can speak it, she can sell it."**

*A voice-first, multimodal AI commerce assistant built for women-led micro-enterprises, rural Self-Help Groups (SHGs), and home artisans — powered by Wispr Flow and Gemini 3.5 Flash.*

[![Scaler X Wispr Flow Hackathon](https://img.shields.io/badge/Scaler%20X%20Wispr%20Flow-Hackathon%20Submission-6366f1?style=for-the-badge&logo=sound)](https://hackos.scaler.com/wispr/)
[![Gemini 3.5 Flash](https://img.shields.io/badge/Gemini%203.5%20Flash-Multimodal%20LLM-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![React PWA](https://img.shields.io/badge/PWA-Installable%20Mobile--First-00d8ff?style=for-the-badge&logo=react)](https://vitejs.dev/)
[![Node Express](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=for-the-badge&logo=express)](https://expressjs.com/)

**[💡 Summary](#executive-summary)** &nbsp;•&nbsp;
**[✨ Features](#key-features)** &nbsp;•&nbsp;
**[🏗️ Architecture](#system-architecture)** &nbsp;•&nbsp;
**[🚀 Setup](#getting-started)** &nbsp;•&nbsp;
**[🎬 Demo](#demo-guide)** &nbsp;•&nbsp;
**[🔌 API](#api-reference)**

</div>

---

## 📋 Table of Contents

| 🌟 Overview | ⚙️ Technical | 🧭 Run & Beyond |
| :--- | :--- | :--- |
| [Executive Summary](#executive-summary) | [System Architecture](#system-architecture) | [Getting Started & Local Setup](#getting-started) |
| [The Problem We Solve](#problem) | [Tech Stack](#tech-stack) | [Demonstration & Evaluation Guide](#demo-guide) |
| [Key Features](#key-features) | [Repository Structure](#repository-structure) | [Resilience, Demo Mode & Fallbacks](#resilience) |
| [Why Wispr Flow?](#why-wispr-flow) | [Supported Languages](#supported-languages) | [Security, Privacy & Responsible AI](#security) |
| [User Journey Workflow](#user-journey) | [API Reference](#api-reference) | [Project Roadmap](#roadmap) |
| | | [Team Contributions](#team) |

---

<a id="executive-summary"></a>

## 💡 Executive Summary

Over **70 million micro-entrepreneurs and Self-Help Group (SHG) artisans** across India produce high-quality handcrafted goods, organic foods, and indigenous textiles. Yet, less than **10%** participate in mainstream digital commerce.

> [!IMPORTANT]
> The obstacle is not product quality—it is the **digital interface barrier**:

- 🧾 Complex e-commerce seller portals (Amazon Seller Central, Flipkart Seller Hub, Meesho Supplier) require English literacy, form navigation, category taxonomy mapping, and digital marketing copywriting.
- ⌨️ Standard mobile keyboards struggle with native vernacular scripts, complex transliteration, and code-switching dialects.
- 📷 Home sellers lack photography equipment and studio lighting, resulting in rejected or low-converting product photos.

### 🌉 How Speak_2_Sell Bridges the Divide

**Speak_2_Sell** bridges this divide completely. A woman home-producer simply taps the mic and describes her product naturally in her native dialect (**Tamil, Hindi, Telugu, or English**) using **Wispr Flow** dictation. Speak_2_Sell:

1. 👂 **Listens & converses:** Asks clarifying questions using **Gemini 3.5 Flash** to extract product name, price, quantity, unit, and category.
2. 📸 **Coaches photography in real time:** Uses Gemini multimodal vision to evaluate framing, illumination, background cleanliness, and label legibility, giving spoken guidance.
3. 📝 **Generates marketplace-ready listings:** Crafts optimized titles, high-conversion bullet points, SEO search tags, and social captions tailored for Amazon, Flipkart, Meesho, or WhatsApp.
4. 🚀 **Enables simulated publishing:** Allows risk-free demonstration and immediate preview.
5. 📊 **Provides conversational sales intelligence:** Empowers sellers to ask voice questions about views, best-sellers, and conversion rates through an interactive Chart.js dashboard.

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="problem"></a>

## 🥊 The Problem We Solve

### ❌ Traditional Seller Flow

`Complex Web Portal` ➜ `English Forms` ➜ `Category Taxonomies` ➜ `Studio Lighting` ➜ `Frustration & Abandonment`

| ❌ Requires typing | ❌ Requires English | ❌ Rigid taxonomies | ❌ Professional gear | ❌ Excludes rural women |
| :---: | :---: | :---: | :---: | :---: |

### ✅ Speak_2_Sell Flow

`Natural Speech via Wispr Flow` ➜ `Conversational Extraction` ➜ `Real-Time Photo Coaching` ➜ `1-Tap Multilingual Listing`

| ✅ Zero typing required | ✅ 4 Indic languages | ✅ Multimodal AI feedback | ✅ Instant marketplace readiness |
| :---: | :---: | :---: | :---: |

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="key-features"></a>

## ✨ Key Features

### 1. 🎙️ Voice Conversational Intake

- Powered by **Wispr Flow** dictation into a clean conversational input field.
- **Gemini 3.5 Flash** extracts structured product entities (`name`, `price`, `quantity`, `unit`, `category`) without rigid form validation.
- Handles natural code-switching (e.g., *"I have 5 bottles of homemade mango pickle for 150 rupees each"*).
- Instant browser `speechSynthesis` response in native scripts (Tamil, Hindi, Telugu, English).

### 2. 📸 Intelligent Real-Time Photo Coach

- Live camera stream and instant file upload evaluation.
- Multimodal vision model inspects 4 vital quality dimensions:

| Dimension | What it checks |
| :--- | :--- |
| 💡 **Lighting** | Flags underexposed, harsh shadow, or overexposed captures. |
| 🖼️ **Framing & Centering** | Ensures the product fills the frame without clipping edges. |
| 🧹 **Background** | Detects distracting household clutter and suggests neutral backgrounds. |
| 🔍 **Focus & Labels** | Verifies text readability on packages and product sharpness. |

- Visual badge scoring (`good` / `retry`) with actionable, empathetic spoken advice.

### 3. 📝 One-Tap Multilingual Listing & Caption Generator

- Generates marketplace-compliant listings tailored for:

| Channel | Listing style |
| :--- | :--- |
| **Amazon** | Search-indexed title, 3 feature bullet points, search terms. |
| **Flipkart** | Value-driven descriptions, warranty/origin highlights. |
| **Meesho** | Reseller-friendly bullet points, margin-friendly copy. |
| **Generic / WhatsApp** | Conversational, emoji-friendly copy ready to share in chat groups. |

- One-tap translation across all 4 supported languages with strict numeral preservation.

### 4. 🚀 Simulated Marketplace Publishing

- Instant sandbox publishing simulation (`POST /api/publish`).
- Generates published listing state, marketplace reference tokens, and live confirmation cards without requiring live seller credentials during testing.

### 5. 📊 Sales Intelligence & Voice Seller Q&A

- Interactive **Chart.js** performance dashboard loaded with 30-day realistic sales trends (views, orders, revenue, conversion rates).
- Deterministic voice Q&A answering questions like:
  - 🗣️ *"Which product is my best seller?"*
  - 🗣️ *"Why are my millet mix sales low?"*
  - 🗣️ *"How much did I earn this month?"*
- AI-generated executive summaries highlighting top-performing items and actionable optimization tips.

### 6. 📱 Mobile-First Offline-Resilient PWA

- Fast, mobile-first design built with Tailwind CSS.
- Service Worker caching (`speak2sell-shell-v1`) enabling instant page loads even on flaky 2G/3G connections.
- Offline demo fallbacks: All core screens, photo guides, listings, and dashboard metrics remain functional even when disconnected.

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="why-wispr-flow"></a>

## 🎙️ Why Wispr Flow?

Wispr Flow serves as the **foundational voice input interface** that makes Speak_2_Sell accessible to individuals with limited digital literacy:

| Dimension | Traditional On-Screen Keyboard | Generic Speech-to-Text | **Wispr Flow Dictation** |
| :--- | :--- | :--- | :--- |
| **Literacy Barrier** | High (must spell in script) | Medium (struggles with dialects) | **Zero (speak naturally)** |
| **Vernacular Nuance** | Requires switching script layouts | Often mistranscribes Indian English & terms | **Flawless Indian English & vernacular term capture** |
| **Speed & Flow** | Slow (~12 words/min on phone) | Pauses and timeout cut-offs | **Fast, continuous dictation into app inputs** |
| **Integration Simplicity** | Native OS keyboard required | Heavy client-side SDKs required | **Clean input-level dictation, zero frontend bloat** |

> [!NOTE]
> **Note on Voice Architecture:**
> - **Input (User -> App):** **Wispr Flow** captures the seller's spoken words into the active text input without typing friction.
> - **Output (App -> User):** The browser's native `window.speechSynthesis` speaks responses back in the selected language script.

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="system-architecture"></a>

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend: React + Vite + Tailwind (PWA)"]
        UI["App Shell (App.jsx)"]
        WF["Wispr Flow Dictation (Voice Input)"]
        TTS["SpeechSynthesis (Voice Output)"]
        VC["VoiceChat.jsx"]
        PC["PhotoCoach.jsx"]
        LC["ListingCard.jsx"]
        DB["Dashboard.jsx (Chart.js)"]
        SW["Service Worker (Cache Shell)"]
    end

    subgraph Server["Backend: Node.js + Express (Port 3001)"]
        EXP["Express Server (server/index.js)"]
        R_CHAT["/api/chat (Person 1)"]
        R_TRANS["/api/translate (Person 1)"]
        R_PHOTO["/api/photo (Person 2)"]
        R_LIST["/api/listing (Person 2)"]
        R_PUB["/api/publish (Person 2)"]
        R_INS["/api/insights (Person 3)"]
        GEM["Gemini Helper (server/gemini.js)"]
        DATA[("Sample Sales Data (sample_sales.json)")]
    end

    subgraph External["External Cloud & AI Services"]
        G_AI["Google Gemini API"]
        MKT["Simulated Marketplaces (Amazon / Flipkart / Meesho)"]
    end

    WF -->|Dictates text| VC
    VC -->|POST /api/chat| R_CHAT
    PC -->|POST /api/photo| R_PHOTO
    LC -->|POST /api/listing| R_LIST
    LC -->|POST /api/translate| R_TRANS
    LC -->|POST /api/publish| R_PUB
    DB -->|GET /api/insights| R_INS

    R_CHAT --> GEM
    R_PHOTO --> GEM
    R_LIST --> GEM
    R_TRANS --> GEM
    R_INS --> GEM
    R_INS --> DATA
    GEM --> G_AI
    R_PUB -.-> MKT

    R_CHAT -->|JSON Reply| VC
    VC -->|Speak text| TTS
```

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="user-journey"></a>

## 🔄 User Journey Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Seller as 👩 Rural Seller
    participant Mic as 🎙️ Wispr Flow
    participant App as 📱 Speak_2_Sell App
    participant Backend as ⚡ Express Backend
    participant Gemini as 🧠 Gemini 3.5 Flash

    Seller->>Mic: "I have 5 jars of homemade mango pickle for 150 rupees each"
    Mic->>App: Transcribes text into chat input
    App->>Backend: POST /api/chat { message, language: "ta", productCard }
    Backend->>Gemini: Parse entities + generate conversational reply
    Gemini-->>Backend: JSON: { reply, productCard: { name, price: 150, quantity: 5, unit: "pack" } }
    Backend-->>App: Return reply + updated productCard
    App->>Seller: Speaks confirmation via browser TTS
    
    Seller->>App: Proceeds to Photo Coaching step
    Seller->>App: Captures product image via camera
    App->>Backend: POST /api/photo { imageBase64, language }
    Backend->>Gemini: Multimodal vision evaluation (lighting, angle, focus)
    Gemini-->>Backend: JSON: { isGood: true, tip: "Lighting is clear! Great photo." }
    Backend-->>App: Display visual badges + speak tips
    
    Seller->>App: Taps "Listing"
    App->>Backend: POST /api/listing { productCard, marketplace: "amazon", language }
    Backend->>Gemini: Draft SEO title, bullet points, tags
    Gemini-->>Backend: JSON: Listing copy & social caption
    Backend-->>App: Display ListingCard
    
    Seller->>App: Taps "Publish"
    App->>Backend: POST /api/publish { listing }
    Backend-->>App: { ok: true, simulated: true, message: "Demo: listing prepared and ready to publish" }
    
    Seller->>App: Views Sales Dashboard
    App->>Backend: GET /api/insights
    Backend-->>App: 30-day analytics, top seller, AI performance advice
```

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="tech-stack"></a>

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Voice Input** | **Wispr Flow** | Effortless voice dictation directly into mobile input fields |
| **Voice Output** | **Web Speech API (`speechSynthesis`)** | Native spoken responses in Tamil, Hindi, Telugu, and English |
| **Frontend Framework** | **React 18 + Vite 5** | High-performance, reactive mobile application shell |
| **Styling & Icons** | **Tailwind CSS 3** | Warm, accessible mobile-first UI with high contrast |
| **Visual Charts** | **Chart.js 4** | Interactive sales trend and conversion rate visualisations |
| **Offline & PWA** | **Service Worker + Web App Manifest** | Standalone homescreen installation and offline asset caching |
| **Backend Runtime** | **Node.js (v18+) + Express 4** | Secure API server keeping API keys server-side |
| **AI & Multimodal LLM** | **Google Gemini 3.5 Flash (`@google/genai`)** | Conversational extraction, multimodal photo inspection, copy generation |
| **Data Storage** | **JSON / In-Memory Demo Store** | 30-day realistic sales dataset for 5 authentic home-made products |

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="repository-structure"></a>

## 📁 Repository Structure

<details open>
<summary><b>📂 Click to collapse / expand the folder tree</b></summary>

```
Speak2Sell/
├── client/                     # Frontend React (Vite) Application
│   ├── public/
│   │   ├── manifest.webmanifest# PWA installation manifest
│   │   ├── sw.js               # Service Worker for offline shell caching
│   │   ├── favicon.svg         # App favicon
│   │   └── icons/
│   │       ├── icon-192.png    # Standard PWA homescreen icon
│   │       ├── icon-512.png    # High-res PWA splash icon
│   │       └── icon.svg        # Vector PWA icon
│   ├── src/
│   │   ├── components/
│   │   │   ├── ErrorBoundary.jsx  # Localized step error boundary
│   │   │   ├── Header.jsx         # Top brand bar & language switcher
│   │   │   ├── StepProgress.jsx   # 4-step localized progress indicator
│   │   │   └── WelcomeScreen.jsx  # Language picker & demo launcher
│   │   ├── context/
│   │   │   └── AppState.jsx    # Centralised application context & state
│   │   ├── lib/
│   │   │   ├── api.js          # Client-side API fetch wrappers with fallbacks
│   │   │   ├── i18n.js         # Shared UI translations (ta, hi, te, en)
│   │   │   ├── registerServiceWorker.js # PWA service worker registration
│   │   │   └── speak.js        # Multilingual speech synthesis utility
│   │   ├── modules/
│   │   │   ├── voice/
│   │   │   │   └── VoiceChat.jsx     # Conversational intake & Wispr Flow target
│   │   │   ├── photo/
│   │   │   │   └── PhotoCoach.jsx    # Real-time camera & AI photo coaching
│   │   │   ├── listing/
│   │   │   │   └── ListingCard.jsx   # Marketplace listing & caption generator
│   │   │   └── dashboard/
│   │   │       └── Dashboard.jsx     # Chart.js analytics & seller voice Q&A
│   │   ├── App.jsx             # Top-level shell navigation & PWA install banner
│   │   ├── index.css           # Tailwind CSS directives
│   │   └── main.jsx            # React root mount point
│   ├── index.html              # HTML shell entry point
│   ├── package.json            # Client dependencies
│   ├── tailwind.config.js      # Custom theme colors and layout rules
│   └── vite.config.js          # Vite config with /api proxy to localhost:3001
│
├── server/                     # Backend Node.js + Express API
│   ├── data/
│   │   └── sample_sales.json   # 30-day realistic sales numbers for demo items
│   ├── routes/
│   │   ├── chat.js             # Conversational entity extraction endpoint
│   │   ├── translate.js        # Multilingual translation endpoint
│   │   ├── photo.js            # Multimodal photo coaching endpoint
│   │   ├── listing.js          # Marketplace listing generation endpoint
│   │   ├── publish.js          # Simulated marketplace publish endpoint
│   │   └── insights.js         # Sales analytics & Q&A insight endpoint
│   ├── gemini.js               # Shared Gemini 3.5 Flash SDK wrapper
│   └── index.js                # Express app entry point & static file server
│
│
├── .env.example                # Safe environment variable template
├── .gitignore                  # Git ignore rules
├── package.json                # Root concurrent scripts & dependencies
└── README.md                   # Project documentation (this file)
```

</details>

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="supported-languages"></a>

## 🌐 Supported Languages

Speak_2_Sell natively supports 4 major languages across conversation, photo coaching, listing generation, and dashboard voice guidance:

| Language | Code | Native Script | TTS Voice Support | Numeral Handling |
| :--- | :---: | :---: | :---: | :---: |
| **Tamil** | `ta` | தமிழ் | `ta-IN` / Tamil browser voice | Arabic digits preserved (₹150, 5 kg) |
| **Hindi** | `hi` | हिन्दी | `hi-IN` / Hindi browser voice | Standardised currency & quantity |
| **Telugu** | `te` | తెలుగు | `te-IN` / Telugu browser voice | Standardised metrics & prices |
| **English** | `en` | English | `en-IN` / `en-US` | Conversational Indian English |

### 🔤 Script Isolation & Transliteration Resilience

- In non-English modes, output is strictly validated to ensure **native Unicode script** (Devanagari, Tamil, Telugu) rather than awkward romanised transliteration.
- Preserves universal currency symbols (`₹`) and numbers across all translation layers to prevent critical e-commerce pricing errors.

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="api-reference"></a>

## 🔌 API Reference

The backend exposes a unified REST API on port `3001` (or `PORT` from `.env`, defaulting to `3000` if unset).

### 📑 Summary Table

| Method | Endpoint | Module | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | System | Health check, server uptime, and demo status |
| `POST` | `/api/chat` | Person 1 | Conversational entity extraction & spoken response |
| `POST` | `/api/translate` | Person 1 | Text translation between supported Indic languages |
| `POST` | `/api/photo` | Person 2 | Multimodal inspection of product photo (Base64) |
| `POST` | `/api/listing` | Person 2 | AI copy generation for Amazon, Flipkart, Meesho, Generic |
| `POST` | `/api/publish` | Person 2 | Simulated one-tap marketplace publication |
| `GET` | `/api/insights` | Person 3 | 30-day sales metrics, best-seller, and AI tips |

---

### 🔍 Detailed Endpoint Specifications

> [!TIP]
> Click on an endpoint to see its request and response examples.

<details>
<summary><b>1. <code>POST /api/chat</code></b> — Extracts product attributes from user speech and maintains conversational state.</summary>

<br>

**📤 Request Body:**

```json
{
  "message": "I made 10 bottles of natural wild honey, 250 rupees each",
  "language": "en",
  "history": [],
  "productCard": { "name": "", "price": null, "quantity": null, "unit": "pack", "category": "" }
}
```

**📥 Response Format:**

```json
{
  "reply": "That sounds wonderful! I've noted 10 bottles of natural wild honey at ₹250 each. Would you like to take a photo now?",
  "productCard": {
    "name": "Natural Wild Honey",
    "price": 250,
    "quantity": 10,
    "unit": "pack",
    "category": "Honey & Sweeteners"
  },
  "command": "retake_photo"
}
```

</details>

<details>
<summary><b>2. <code>POST /api/photo</code></b> — Inspects image quality using multimodal vision.</summary>

<br>

**📤 Request Body:**

```json
{
  "image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "language": "en"
}
```

**📥 Response Format:**

```json
{
  "lighting": "good",
  "background": "good",
  "label": "good",
  "focus": "good",
  "overall": "good",
  "tip": "The lighting is great and your product label is clearly readable!"
}
```

</details>

<details>
<summary><b>3. <code>POST /api/listing</code></b> — Generates formatted marketplace listings and social captions.</summary>

<br>

**📤 Request Body:**

```json
{
  "productCard": {
    "name": "Organic Ragi Flour",
    "price": 80,
    "quantity": 1,
    "unit": "kg",
    "category": "Grains & Flour"
  },
  "marketplace": "amazon",
  "language": "en"
}
```

**📥 Response Format:**

```json
{
  "title": "Fresh Homemade Organic Ragi Flour - 1 kg Pack",
  "description": "Pure farm-milled finger millet (ragi) flour made with traditional stone-grinding methods...",
  "bulletPoints": [
    "100% pure organic finger millet flour",
    "Traditionally stone ground to preserve vital fiber and nutrients",
    "Rich in calcium and iron, ideal for diabetic-friendly rotis and porridge"
  ],
  "tags": ["ragi flour", "organic millet", "healthy breakfast", "gluten free flour"],
  "caption": "🌾 Treat your family to fresh, stone-ground Organic Ragi Flour! Packed with calcium & iron. ₹80/kg. DM to order today! 📦✨"
}
```

</details>

<details>
<summary><b>4. <code>POST /api/publish</code></b> — Simulates publication to the target marketplace.</summary>

<br>

**📤 Request Body:**

```json
{
  "listing": { "title": "Fresh Homemade Organic Ragi Flour", "marketplace": "amazon" }
}
```

**📥 Response Format:**

```json
{
  "ok": true,
  "simulated": true,
  "marketplace": "amazon",
  "message": "Demo: listing prepared and ready to publish"
}
```

</details>

<details>
<summary><b>5. <code>GET /api/insights</code></b> — Returns aggregate performance statistics, best-seller analysis, and AI recommendations.</summary>

<br>

**📥 Response Format:**

```json
{
  "totalRevenue": 28450,
  "totalOrders": 312,
  "totalViews": 4820,
  "conversionRate": 6.47,
  "bestSeller": { "name": "Homemade Ragi Flour", "totalOrders": 142, "totalRevenue": 11360 },
  "needsImprovement": { "name": "Millet Dosa Mix", "totalViews": 1450, "totalOrders": 22 },
  "insight": "Homemade ragi flour is your top seller with 142 orders. Millet dosa mix has 1,450 views but only 22 orders—try updating its photo or price.",
  "periodDays": 30
}
```

</details>

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="getting-started"></a>

## 🚀 Getting Started & Local Setup

### ✅ Prerequisites

| Requirement | Details |
| :--- | :--- |
| **Node.js** | v18.0.0 or higher |
| **npm** | v9.0.0 or higher |
| **Google Gemini API Key** | Free tier from [Google AI Studio](https://aistudio.google.com/) |
| **Wispr Flow App** | Installed on your desktop or phone ([wisprflow.ai](https://wisprflow.ai)) |

### 1️⃣ Clone & Install Dependencies

```bash
# Clone the repository
git clone https://github.com/Tharnikaa/Speak2Sell.git
cd Speak2Sell

# Install root & server dependencies
npm install

# Install client dependencies
npm --prefix client install
```

### 2️⃣ Configure Environment Variables

Create a `.env` file in the project root based on `.env.example`:

```bash
cp .env.example .env
```

Open `.env` and set your Gemini API key:

```env
# Speak_2_Sell Environment Configuration
GEMINI_API_KEY=your_actual_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=3001
```


### 3️⃣ Run the Development Server

Run both client and backend concurrently with one command:

```bash
npm run dev
```

| Service | URL | Details |
| :--- | :--- | :--- |
| **Frontend** | `http://localhost:5173` | Vite dev server with automatic proxy to `/api` (`localhost:3001`) |
| **Backend** | `http://localhost:3001` | Express server |

### 4️⃣ Running Individual Components

```bash
# Start backend only
npm run server

# Start frontend only
npm run client

# Build frontend PWA bundle for production
npm run build

# Start production server (serves client/dist on port 3000)
npm start
```

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="demo-guide"></a>

## 🎬 Demonstration & Evaluation Guide

Follow this step-by-step path to evaluate the end-to-end seller experience:

### 🎙️ Step 1: Voice Product Intake

1. Launch the app in your browser (`http://localhost:5173`).
2. Select your preferred language (Tamil, Hindi, Telugu, or English) using the header language toggle.
3. Place focus on the chat input box and trigger **Wispr Flow** to dictate:
   - **English:** *"I make pure homemade mango pickle in 500 gram bottles for 180 rupees."*
   - **Tamil:** *"நான் வீட்டில் செய்த மாங்காய் ஊறுகாய் அரை கிலோ பாட்டில் 180 ரூபாய்க்கு விற்கிறேன்."*
   - **Hindi:** *"मैं घर का बना आम का अचार 500 ग्राम 180 रुपये में बेचती हूँ।"*
   - **Telugu:** *"నేను ఇంట్లో తయారుచేసిన మామిడికాయ పచ్చడి అర కిలో 180 రూపాయలకు అమ్ముతున్నాను."*
4. Listen as Speak_2_Sell acknowledges your product in your chosen language and populates the structured product card.

### 📸 Step 2: Photo Coaching

1. Tap **"Take Photo"** to open the Photo Coach.
2. Grant camera permissions (or upload a product image from your device).
3. The AI inspects lighting, background, and focus:
   - ✅ Good lighting triggers a green checkmark: *"Perfect, take it!"*
   - 🌙 Dark captures trigger helpful coaching: *"Move near a window for better light."*

### 📝 Step 3: Marketplace Listing & Caption

1. Tap **"Create Listing"**.
2. Select your target channel: **Amazon**, **Flipkart**, **Meesho**, or **Generic / WhatsApp**.
3. Review the generated title, bullet points, search tags, and social captions.
4. Try the one-tap language translation to view the listing in another Indic script.

### 📊 Step 4: Simulated Publishing & Dashboard

1. Tap **"Publish"**. Notice the simulated confirmation badge and reference token.
2. Navigate to **"Sales Dashboard"** to inspect 30-day sales curves, top-seller analytics, and spoken AI performance insights.
3. Test natural language voice queries such as: *"Which item has the highest revenue?"*

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="resilience"></a>

## 🛡️ Resilience, Demo Mode & Fallbacks

Speak_2_Sell is designed with **zero-failure demo resilience**:

| Failure Condition | System Behavior |
| :--- | :--- |
| **No `GEMINI_API_KEY` set** | Gracefully activates deterministic rule-based fallbacks. Chat, photo tips, listings, and dashboard Q&A remain fully functional for demonstration. |
| **Network Disconnected (Offline)** | Service worker serves the cached PWA shell. Pre-calculated local sales metrics and fallback templates display cleanly without blank screens. |
| **Camera Unavailable** | Automatically provides a clean file upload picker and demo photo presets. |
| **Browser Speech Unavailable** | Visual text bubbles ensure zero communication loss if the device has no speech engine installed. |

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="security"></a>

## 🔒 Security, Privacy & Responsible AI

- 🔑 **Server-Side API Key Isolation:** The `GEMINI_API_KEY` resides strictly on the Node.js backend. It is never exposed to the client bundle or browser network tabs.
- 🖼️ **Ephemeral Image Processing:** Uploaded product photos are processed in memory as Base64 buffers for multimodal analysis and are never written to disk or shared with third-party tracking services.
- 🙋 **Transparent Human-in-the-Loop:** All generated titles, prices, and quantities remain fully editable by the seller. No item can be published without explicit seller confirmation.
- 💰 **No Hallucinated Pricing:** Gemini prompts enforce strict extraction bounds—the model cannot invent higher prices or altered quantities beyond what the seller stated.

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="roadmap"></a>

## 🗺️ Project Roadmap

### 🟢 Phase 1: Core Voice & Multimodal Prototype (Completed)

- [x] Wispr Flow voice dictation integration.
- [x] Gemini 3.5 Flash conversational entity extraction.
- [x] Multimodal photo coach (lighting, framing, labels).
- [x] Multilingual listing & social caption generator.
- [x] Interactive Chart.js sales analytics dashboard.
- [x] Installable PWA with offline caching.

### 🟡 Phase 2: Live Marketplace & Open Network Integration

- [ ] **ONDC (Open Network for Digital Commerce):** Direct Beckn protocol adapter to publish catalogs directly to buyer apps like Paytm, Magicpin, and Mystore.
- [ ] **WhatsApp Commerce:** Export catalog directly into WhatsApp Business API for instant conversational ordering.

### 🔵 Phase 3: Hyper-Local Voice Evolution

- [ ] Regional Indic TTS fine-tuned for colloquial dialects.
- [ ] Direct Wispr Flow bidirectional audio integration once external speech streaming APIs open.
- [ ] Community peer learning: Voice audio snippets from successful SHG micro-sellers sharing pricing strategies.

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="team"></a>

## 👥 Team Contributions

Built with dedication for the **Wispr Flow Hackathon**:

| Member | Focus Area | Core Responsibilities |
| :--- | :--- | :--- |
| **Person 1** | **Conversational Voice & LLM Backend** | • `VoiceChat.jsx` conversational module<br>• `server/gemini.js` shared API wrapper<br>• `/api/chat` conversational entity extraction<br>• `/api/translate` multilingual translation engine |
| **Person 2** | **Vision Coach & Listing Engine** | • `PhotoCoach.jsx` camera interface & visual guidance<br>• `ListingCard.jsx` marketplace copy generation<br>• `/api/photo` multimodal vision prompt engineering<br>• `/api/listing` & `/api/publish` routes |
| **Person 3** | **App Shell, Analytics & System Integration** | • Top-level navigation, theme & mobile PWA setup<br>• Centralised `AppState.jsx` shared context<br>• `Dashboard.jsx` Chart.js visual analytics & voice Q&A<br>• Express server routing, static PWA hosting & demo resilience |

---

<div align="center">
  <sub>Built with ❤️ for rural women micro-entrepreneurs and Self-Help Groups across India.</sub><br>
  <sub><b>Speak_2_Sell — If she can speak it, she can sell it.</b></sub>
</div>
