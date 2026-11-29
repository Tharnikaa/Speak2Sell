# Speak_2_Sell: Team Execution Guide (3 people, 1 merged app)

**One-liner:** A woman says what she makes in her own language. Speak_2_Sell asks questions by voice, coaches her photo, writes the listing and captions, and prepares a marketplace-ready listing (publish is **simulated** in the prototype).

**Stack (fixed, do not change):**
- Voice input: **Wispr Flow only** (dictation into the app's text field; no custom speech-to-text)
- LLM + vision: **Gemini API** (use a current Gemini Flash model, e.g. `gemini-2.5-flash`; confirm the model name in Google AI Studio)
- Spoken replies: browser `speechSynthesis` (Wispr Flow is dictation only and cannot speak back)
- Frontend: React (Vite) + Tailwind, mobile-first PWA
- Backend: Node.js + Express (keeps the Gemini key server-side)
- Data: SQLite (or a JSON file) for products + sample sales
- Charts: Chart.js

---

## 0. READ FIRST: the shared contract (all 3 people)

Agree on this in the first 15 minutes. Do not change it without telling everyone.

### 0.1 Repo structure

```
speak2sell/
  server/
    index.js                # Express app, mounts all routes (Person 3 owns)
    gemini.js               # shared Gemini helper (Person 1 owns, others import)
    routes/
      chat.js               # Person 1
      translate.js          # Person 1
      photo.js              # Person 2
      listing.js            # Person 2
      publish.js            # Person 2
      insights.js           # Person 3
    data/sample_sales.json  # Person 3
  client/
    src/
      App.jsx               # shell + step navigation (Person 3)
      context/AppState.jsx  # shared state (Person 3)
      modules/
        voice/VoiceChat.jsx         # Person 1
        photo/PhotoCoach.jsx        # Person 2
        listing/ListingCard.jsx     # Person 2
        dashboard/Dashboard.jsx     # Person 3
      lib/api.js            # fetch wrappers (Person 3)
      lib/speak.js          # speechSynthesis helper (Person 1)
  .env                      # GEMINI_API_KEY=...  (never commit)
```

### 0.2 Shared JSON shapes

**productCard**
```json
{
  "id": "p1",
  "language": "ta",
  "name": "Homemade ragi flour",
  "category": "Grains & Flour",
  "quantity": 1,
  "unit": "kg",
  "price": 80,
  "currency": "INR",
  "ingredients": ["ragi"],
  "location": "Madurai",
  "photoUrl": null,
  "status": "collecting"
}
```
`status` is one of `"collecting"` (still asking questions), `"confirmed"` (she said yes to the read-back).
Language codes: `ta` Tamil, `hi` Hindi, `te` Telugu, `en` English.

**listing**
```json
{
  "marketplace": "amazon",
  "title": "...",
  "description": "...",
  "bullets": ["...", "..."],
  "price": 80,
  "currency": "INR",
  "category": "Grains & Flour",
  "hashtags": ["#ragi", "#homemade"],
  "instagramCaption": "...",
  "whatsappMessage": "...",
  "language": "ta",
  "photoUrl": "data:image/jpeg;base64,...",
  "published": false,
  "publishNote": "Demo: simulated publish"
}
```

### 0.3 API contract (backend endpoints)

| Endpoint | Owner | Request | Response |
|---|---|---|---|
| `POST /api/chat` | P1 | `{ language, history: [{role, text}], productCard, userText }` | `{ reply, productCard, command }` |
| `POST /api/translate` | P1 | `{ text, targetLanguage }` | `{ text }` |
| `POST /api/photo/tip` | P2 | `{ imageBase64, language, productName }` | `{ tip, isGood, issues: [] }` |
| `POST /api/listing` | P2 | `{ productCard, language, marketplace }` | `listing` |
| `POST /api/publish` | P2 | `{ listing }` | `{ ok: true, simulated: true, message }` |
| `GET /api/insights?language=xx` | P3 | n/a | `{ products: [...], insight, language }` |

`command` (returned by `/api/chat`) is `null` or one of:
`{ "type": "caption" | "translate" | "make_listing" | "publish" | "insights" | "retake_photo", "args": { "language"?: "hi", "marketplace"?: "amazon" } }`

### 0.4 Frontend component contract

Each module exports one React component that reads/writes shared state through the `useApp()` hook from `context/AppState.jsx`:

```
useApp() => {
  language, setLanguage,
  productCard, setProductCard,
  photoUrl, setPhotoUrl,
  listing, setListing,
  step, setStep            // "voice" | "photo" | "listing" | "dashboard"
}
```

- `<VoiceChat />`: when `productCard.status === "confirmed"`, calls `setStep("photo")`.
- `<PhotoCoach />`: on "take it", saves `setPhotoUrl(...)` then `setStep("listing")`.
- `<ListingCard />`: shows the listing, copy/export, simulated publish.
- `<Dashboard />`: sample data + Gemini insight.

### 0.5 Shared Gemini helper (Person 1 writes first, in the first 30 min, others import it)

`server/gemini.js` exports:
- `generateJSON({ systemInstruction, userParts, schemaHint })` returns parsed JSON (uses `responseMimeType: "application/json"`)
- `generateText({ systemInstruction, userParts })` returns a string
- `userParts` can include `{ text }` and `{ inlineData: { mimeType, data } }` (for images)

Use the official `@google/genai` SDK. Read the key from `process.env.GEMINI_API_KEY`.

### 0.6 Ground rules
- Publish is **simulated** and labelled "Demo". Dashboard data is **sample data** labelled "Demo data". Say this honestly in the demo.
- Never publish without her explicit "yes".
- Replies are short, warm, simple words, one question at a time.
- Commit small, pull often, work on your own folders only.

---

## 1. PERSON 1: Voice Conversation Engine

**Goal:** Wispr Flow speech goes in, Gemini runs the conversation, a confirmed `productCard` comes out, and voice commands are routed.

### Prompt to give your AI coding tool / app builder

```
You are building Module 1 of "Speak_2_Sell", a voice-first selling assistant for women home-producers in India (SHG members, farmers) who sell products like ragi flour, pickles, masalas and honey. Voice input comes from Wispr Flow, which types dictated text into a normal text field. DO NOT build speech-to-text. LLM is the Gemini API via the @google/genai SDK.

FILES YOU OWN: server/gemini.js, server/routes/chat.js, server/routes/translate.js, client/src/modules/voice/VoiceChat.jsx, client/src/lib/speak.js.
FILES YOU MUST NOT EDIT: anything owned by the others. Use the shared contract exactly (productCard JSON, POST /api/chat request/response, command object, useApp() hook).

1) server/gemini.js
Export generateJSON({systemInstruction, userParts}) and generateText({systemInstruction, userParts}). Use GEMINI_API_KEY from env. generateJSON sets responseMimeType "application/json" and parses the result safely (retry once on parse failure).

2) POST /api/chat
Input: { language, history:[{role:'user'|'assistant', text}], productCard, userText }.
Use this system instruction for Gemini:
"You are Speak_2_Sell, a warm, respectful voice assistant helping a woman home-producer in India list her product for sale. Always reply in the language code given (ta=Tamil, hi=Hindi, te=Telugu, en=English). The user may mix languages (Hinglish/Tanglish) or use number words; understand them and keep her own product words. Use short sentences and simple words. Ask ONE question at a time. Collect: name, quantity+unit, price in INR, ingredients, location. Normalise number words to digits. After all fields are filled, read them back and ask for confirmation. If she says yes, set productCard.status='confirmed'. If she corrects something ('change price to 90'), update that field and read back again. If the input is empty, garbled or unclear, set reply to a polite 'I didn't catch that, please say it again' in her language and change nothing. If she gives a command instead of product info, return it in 'command': caption, translate (args.language), make_listing, publish (args.marketplace), insights, retake_photo. Never invent product facts or claims (e.g. 'organic') she did not say. Return JSON only: {reply, productCard, command}."
Return the JSON to the client. Keep history to the last 10 turns.

3) POST /api/translate
Input {text, targetLanguage}. Translate faithfully, keep names and numbers, return {text}.

4) client/src/lib/speak.js
speak(text, languageCode) using window.speechSynthesis, picking the best available voice for ta-IN, hi-IN, te-IN, en-IN, with a safe fallback if no voice exists. Export stopSpeaking().

5) client/src/modules/voice/VoiceChat.jsx
Mobile-first chat UI: large chat bubbles (user and assistant), a big text input that Wispr Flow can dictate into (autofocus, auto-grow, send on Enter or a large Send button), a visible listening hint "Press your Wispr Flow key and speak", live transcript, a language switcher (ta/hi/te/en) wired to useApp().setLanguage, and tappable quick-reply chips as a typing fallback. After each reply, speak it with speak.js and show a Replay button. On each response update useApp().setProductCard. When productCard.status==='confirmed' call useApp().setStep('photo'). If response.command exists, dispatch it (retake_photo -> setStep('photo'), make_listing/caption/publish -> setStep('listing'), insights -> setStep('dashboard'), translate -> call /api/translate and show it). Show a live product card summary above the chat that fills in as she speaks. Handle loading and API errors with a friendly retry message.

Visual style: warm palette (turmeric #F4B400, leaf green #2E7D32, white), min 18px font, big touch targets.

Acceptance: the user can complete name/weight/price/ingredients/location in any of 4 languages, correct a field by voice, confirm, and be moved to the photo step. Test with mixed-language input like 'ragi flour ka price eighty rupees'.
```

**Done when:** you can have a full conversation in Tamil or Hindi and get a confirmed `productCard`.

---

## 2. PERSON 2: Photo Coach + Listing Generator

**Goal:** Camera feedback by voice, then a marketplace-ready listing and a simulated publish.

### Prompt to give your AI coding tool / app builder

```
You are building Module 2 of "Speak_2_Sell", a voice-first selling assistant for women home-producers in India. LLM and vision are the Gemini API via the @google/genai SDK (import the shared helper from server/gemini.js, which Person 1 provides: generateJSON and generateText accept userParts including {inlineData:{mimeType,data}}). Until it exists, stub it locally. Voice input is handled elsewhere; you build the photo coach and listing generation.

FILES YOU OWN: server/routes/photo.js, server/routes/listing.js, server/routes/publish.js, client/src/modules/photo/PhotoCoach.jsx, client/src/modules/listing/ListingCard.jsx.
DO NOT edit others' files. Use the shared contract exactly (productCard, listing JSON, endpoints, useApp() hook). For spoken tips import speak() from client/src/lib/speak.js (Person 1) with a fallback to window.speechSynthesis.

1) POST /api/photo/tip
Input {imageBase64, language, productName}. Send the image to Gemini vision with this instruction:
"You are a friendly product photography coach for a first-time seller in India photographing '{productName}' with a phone. Look at the image and give ONE short, specific tip in the language '{language}' (ta/hi/te/en), simple words, max 15 words. Check in this order: lighting (too dark/harsh shadow -> 'increase the light' or 'move near a window for sunlight'), background (cluttered -> 'try a plain or grassy background'), product visibility and framing (too far/cut off), label visibility ('turn the label towards the camera'), focus/blur. If the photo is already good, say so and set isGood=true. Return JSON only: {tip, isGood, issues:[...]}. Do not praise a bad photo."
Return the JSON.

2) POST /api/listing
Input {productCard, language, marketplace}. Gemini generates the listing JSON per the shared 'listing' shape in the language given, adapted to the marketplace (amazon, flipkart, meesho, generic): marketplace-style title (brand-free, includes quantity), 3-5 benefit bullets, description, category, hashtags (5-8), an Instagram caption, a short WhatsApp message with price and quantity. RULES: use only facts in productCard; never invent certifications, 'organic', health claims or ratings; if a fact is missing leave it out. Return the listing JSON with published:false.

3) POST /api/publish
Input {listing}. DO NOT call any real marketplace. Return {ok:true, simulated:true, message:'Demo: listing prepared and ready to publish'}.

4) client/src/modules/photo/PhotoCoach.jsx
Open the rear camera with getUserMedia (facingMode 'environment'). Every 3 seconds (and not while a request is in flight) capture a downscaled frame (max 640px, JPEG 0.6) and POST to /api/photo/tip. Show the tip as a big banner AND speak it, but do not repeat the same tip twice in a row. When isGood is true show 'Perfect, take it' and enable a large Capture button (it should also be enabled always, so she is never blocked). On capture: save the full photo with useApp().setPhotoUrl, show a preview with 'Use this photo' and 'Retake'. 'Use this photo' calls setStep('listing'). Include a typing/tap fallback for denied camera permission (file upload input) and a skip option.

5) client/src/modules/listing/ListingCard.jsx
On mount, call /api/listing with useApp().productCard, language and a marketplace selector (Amazon, Flipkart, Meesho, Generic). Show the listing as a clean card with her photo, title, price, bullets, description, hashtags, Instagram caption and WhatsApp message, each with a big Copy button. Add voice command support via a text field Wispr Flow can dictate into: 'translate to Telugu' (call POST /api/translate on the fields), 'write a caption in Hindi', 'publish on Amazon'. Also a visible 'Export' button that downloads a JSON/CSV of the listing, and a 'Publish' button that calls /api/publish and shows a green banner reading 'Demo: simulated publish'. Always label it Demo. Show a loading skeleton and error retry.

Style: warm palette (turmeric #F4B400, leaf green #2E7D32, white), min 18px font, large touch targets, mobile-first.

Acceptance: from a confirmed productCard she can capture a photo with spoken tips, get a listing in her language, copy/export it, and see the simulated publish.
```

**Done when:** you can point the camera at a packet, hear tips, take the photo and see a complete listing card.

---

## 3. PERSON 3: App Shell, UI, Insights Dashboard + Integration

**Goal:** The container app, shared state, navigation, dashboard, backend glue, and the final merge/demo.

### Prompt to give your AI coding tool / app builder

```
You are building Module 3 of "Speak_2_Sell", a voice-first selling assistant for women home-producers in India. You own the app shell, shared state, the Express server wiring, the insights dashboard and the final integration. LLM is the Gemini API via @google/genai (import the shared helper from server/gemini.js by Person 1; stub it until it exists). Voice input is Wispr Flow dictating into text fields, so every screen needs a clearly focused text input and a tap fallback.

FILES YOU OWN: server/index.js, server/routes/insights.js, server/data/sample_sales.json, client/src/App.jsx, client/src/context/AppState.jsx, client/src/lib/api.js, client/src/modules/dashboard/Dashboard.jsx, Tailwind/Vite config, PWA manifest, .env.example, README.
DO NOT edit others' module files; mount and import them. Use the shared contract exactly.

1) Project setup
Vite + React + Tailwind in /client, Express in /server with CORS, dotenv and JSON body limit of 10mb (images are sent as base64). One command 'npm run dev' at the root runs both (concurrently). Vite proxies /api to the server. Add a PWA manifest and a simple service worker caching the app shell.

2) server/index.js
Mount routes: /api/chat, /api/translate (Person 1), /api/photo, /api/listing, /api/publish (Person 2), /api/insights (yours). Use try/catch around the router imports so the server still starts when a teammate's route file is missing (return 501 'not ready yet').

3) context/AppState.jsx
Provide useApp() exactly as in the contract: language, setLanguage, productCard, setProductCard, photoUrl, setPhotoUrl, listing, setListing, step, setStep ('voice'|'photo'|'listing'|'dashboard'). Persist to localStorage so a refresh does not lose progress.

4) App.jsx shell
Mobile-first layout: top bar with the Speak_2_Sell logo and a language switcher (ta/hi/te/en), a progress bar of 4 steps (Speak, Photo, Listing, Insights) with big icons, and the current step's component: VoiceChat (Person 1), PhotoCoach and ListingCard (Person 2), Dashboard (yours). Until teammates deliver, render placeholder components with mock data so the app is demoable. Large thumb-friendly buttons, warm palette (turmeric #F4B400, leaf green #2E7D32, white), min 18px font, high contrast. A persistent 'Back' and a 'Start new product' button. Friendly error boundary.

5) server/routes/insights.js + data/sample_sales.json
Create 5 sample products with 30 days of views, orders, revenue and ratings (clearly sample data; include one product with many views but few orders, and one best seller). GET /api/insights?language=xx returns {products:[{name,views,orders,revenue,rating}], insight, language}. Generate 'insight' with Gemini from the actual numbers in the sample file: one plain-language spoken-style insight of max 30 words in the requested language naming the best seller and the product that needs improvement. Do not invent numbers that are not in the data. Fall back to a fixed insight string if the Gemini call fails.

6) Dashboard.jsx
A simple, mostly-visual screen: banner 'Demo data'. Cards for Most viewed, Best selling, Needs improvement; a Chart.js bar chart for views vs orders and a line chart of revenue over 30 days; the insight in a large speech-bubble with a Replay button that speaks it (use the speak() helper from Person 1 with fallback to window.speechSynthesis). A text field for asking 'Which of my products is selling best?' that re-requests insights.

7) Integration and demo (you lead this)
Own the merge: set up the shared repo, review the contract, run all three modules together, fix integration bugs, add a small 'Demo mode' toggle that pre-fills a sample ragi flour productCard so the demo works even if the voice step fails live. Write the README with run steps and the 3-minute demo script.

Acceptance: 'npm run dev' starts everything; stepping Speak -> Photo -> Listing -> Insights works end to end on a phone-sized screen; the dashboard shows 'Demo data'; the app does not crash if a teammate's module is missing.
```

**Done when:** the full journey runs end to end on a phone and the demo mode works.

---

## 4. Merge plan (all 3)

| Time block | Everyone | P1 | P2 | P3 |
|---|---|---|---|---|
| **Hour 0-0.5** | Agree on contract (section 0), create repo, add `.env` with the Gemini key | Write `server/gemini.js` and push | Read the contract, scaffold routes | Scaffold repo, shell, state, mock steps |
| **Hour 0.5-3** | n/a | Chat + VoiceChat | Photo tip + camera | Dashboard + insights + PWA |
| **Hour 3-5** | n/a | Translate + commands | Listing + publish + ListingCard | Wire all routes, error handling |
| **Hour 5-6** | **Merge**: pull everything into main, run the full journey, fix contract mismatches | n/a | n/a | n/a |
| **Final hours** | Test on a real phone, in noise, with mixed-language speech; record the demo video | Fix voice bugs | Fix photo/listing bugs | Polish UI, demo mode |

**Merge rules**
1. Each person works only in their own files and pushes to their own branch (`p1-voice`, `p2-photo`, `p3-shell`).
2. Merge into `main` in this order: P3 shell, then P1, then P2.
3. If a contract change is needed, post it in the group chat first and update section 0.

## 5. Demo script (3 minutes)

1. Open the app, pick Tamil or Hindi.
2. Dictate with Wispr Flow: "I make homemade ragi flour." Answer the questions by voice. Read-back, "yes".
3. Camera: hold the packet in dim light, hear "increase the light," move to a window, hear "try a plain background," then "Perfect, take it."
4. Listing: say "Write a caption in Hindi," then "Make my listing."
5. Say "Publish on Amazon," show the **Demo: simulated publish** banner. Be upfront that real marketplace publishing is the next step.
6. Insights: "Which of my products is selling best?" and the spoken insight (labelled Demo data).

## 6. Final checklist before submitting
- [ ] `.env` is not committed; Gemini key works
- [ ] Wispr Flow dictates into the chat input on the demo device
- [ ] Works in at least 2 languages with mixed-language input
- [ ] Camera works on a real phone; upload fallback works
- [ ] "Demo" labels are visible on publish and dashboard
- [ ] Demo mode works offline from the live voice step
- [ ] README has run steps; 3-minute video recorded
