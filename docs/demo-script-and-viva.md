# Demo Video Script (3–5 Minutes) & Viva Prep

## Part 1: Timed Demo Video Script (Section 16.3)

### 0:00–0:30 — The Problem & Target User
- Show the VoltWise landing page (`/`) or slide 2.
- Say: *"Every month, households and small shopkeepers get hit by sudden electricity tariff slab jumps—crossing 200 units into 201+ units can nearly double the per-unit rate. Existing utility apps only show how much to pay, not why your bill jumped or what to adjust next month."*
- Briefly show your user interview quote / persona.

### 0:30–3:30 — Live Walkthrough on the Vercel URL
1. **Sign up / Log in (`/register` or `/login`):** Log in or create a fresh account; show redirect to `/dashboard`.
2. **Meters (`/meters`):** Show `Home Main Meter` with its appliances (`1.5 Ton Inverter AC`, `Refrigerator`, `Water Pump`, `Iron`).
3. **Core AI Workflow (`/analyze`):**
   - Select `Home Main Meter`.
   - Upload a real bill photo (or paste a bill text sample like `"LESCO Bill Aug 2026: Units Consumed 194 kWh, Total Payable Rs 5,620"`).
   - Submit and show the loading state → redirects to `/bills/[id]`.
   - Walk through the `SlabGauge` ("6 units away from 201–300 slab"), the personalized appliance savings plan, and click "Yes, accurate" on the feedback widget.
4. **History & Dashboard (`/history`, `/dashboard`):**
   - Filter or search in `/history`, then open `/dashboard` to show the Recharts monthly kWh vs PKR chart and updated KPIs.
5. **Graceful Error Case:**
   - On `/analyze`, try uploading a `.pdf` file (or submitting empty text) to show the clear validation error without crashing or calling the AI API.
6. **Settings (`/settings`):**
   - Switch preferred language to **Urdu + English** and show the daily AI quota meter (`X / 20 used today`).

### 3:30–4:30 — Under the Hood
- Show the architecture diagram in `docs/design.md`.
- Briefly explain the 7-step pipeline in `app/api/bills/route.js`: auth + Zod + daily limit → last 3 bills context → Gemini OCR (`lib/ai.js`) → deterministic slab math (`lib/tariff.js`) → Gemini Appliance Advisor → Zod verification → MongoDB storage.
- Mention `docs/ai-evaluation.md` (v1 vs v2 prompt improvements) and `npm test`.

### 4:30–5:00 — Impact, Limitations & Future Work
- Summarize impact (helps families stay under protected slabs), note honest limitations (indicative tariff rates vs live regional DISCO FCA), and mention next steps (regional DISCO selector, PDF export).

---

## Part 2: Viva Questions & Grounded Answers (Section 16.4)

1. **Walk me through what happens, from click to database, when a user uses your main AI feature.**
   - In `app/analyze/page.jsx`, if an image is chosen, `compressImageFile()` in `lib/imageCompression.js` resizes it to max 1280px JPEG in the browser and sends a `POST /api/bills` request.
   - `app/api/bills/route.js` checks `getCurrentUser()` (`lib/auth.js`), validates the body with `AnalyzeBillInputSchema` (`lib/validators.js`), verifies meter ownership (`Meter.findOne({ _id: meterId, userId: session.id })`), enforces the 20/day limit via `Bill.countDocuments`, fetches the last 3 bills for context, calls `extractBillFromImage` or `extractBillFromText` (`lib/ai.js`), computes `calculateSlabInfo` (`lib/tariff.js`), calls `generateApplianceAdvice` (`lib/ai.js`), validates outputs with Zod, saves to MongoDB via `Bill.create`, and returns `201`.

2. **Show me where you validate input and where you check that the data belongs to the logged-in user.**
   - **Input validation:** `lib/validators.js` defines `RegisterSchema`, `LoginSchema`, `MeterInputSchema`, `AnalyzeBillInputSchema`, `BillUpdateSchema`, and `BillFeedbackSchema`, all enforced via `.safeParse()` in `app/api/**`.
   - **User ownership:** Every query in `app/api/meters/[id]/route.js`, `app/api/bills/route.js`, `app/api/bills/[id]/route.js`, and `app/api/bills/[id]/feedback/route.js` filters strictly by `{ _id: id, userId: session.id }`. Attempting to open another user's bill or meter ID returns `404`.

3. **What happens if the AI returns invalid output or the API is down?**
   - In `lib/ai.js`, `callGeminiJSON` extracts the JSON block and validates it against `AIExtractionOutputSchema` or `AIAdviceOutputSchema`. If parsing/validation fails, it retries once with a stricter JSON instruction. If it still fails or the Gemini API errors out, `POST /api/bills` catches the error, logs it server-side, and returns HTTP `502` with a friendly message (`"AI bill analysis failed..."`), never exposing stack traces or saving corrupt records.

4. **How accurate is your AI feature? How did you measure that?**
   - Measured with the evaluation cases in `docs/ai-evaluation.md` (comparing `v1` vs `v2` prompts for peak/off-peak summing, low-confidence `< 0.6` rejection, and prompt-injection safety) plus an in-app `"Was this accurate?"` feedback endpoint (`POST /api/bills/[id]/feedback`) whose aggregate accuracy rate is surfaced on `/dashboard`.

5. **Why did you choose this database / model / library?**
   - **Next.js App Router:** Single codebase for React UI and Node.js API routes, native Vercel deployment, zero CORS setup.
   - **MongoDB Atlas + Mongoose:** Flexible document structure for nested `slabInfo` and `aiAdvice.appliancePlan` arrays, cached via `global._mongoose` in `lib/db.js`.
   - **Google Gemini (`gemini-3.5-flash-lite`):** Supports multimodal Vision OCR + structured JSON output on a free tier, isolated in `lib/ai.js` so switching providers only touches one file.
   - **Zod + `jose` + `bcryptjs`:** Type-safe runtime validation for both HTTP inputs and AI outputs, standard salted password hashing, and stateless HS256 JWT cookies compatible with Vercel serverless functions.

6. **Change this small thing in your code and deploy it now.**
   - Be ready to edit a UI label (e.g. in `app/page.jsx`) or a tariff constant (in `lib/tariff.js`), run `npm test`, `git commit`, and `git push origin main` to trigger automatic Vercel deployment.

7. **Which parts did you write with help from AI tools, and can you explain them?**
   - Declared honestly in `docs/final-report.md` (Section 19), and you can walk through every file in `lib/`, `models/`, `app/api/`, and `components/`.
