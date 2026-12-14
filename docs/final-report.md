# Final Project Report — VoltWise: AI Electricity Bill & Tariff Slab Analyzer

**Student Name & ID:** `[TODO: Add your full name and student ID]`  
**Live Vercel URL:** https://voltwise-bill-analyzer.vercel.app  
**GitHub Repository:** https://github.com/asimkhanu531-coder/voltwise-bill-analyzer  
**Test Account:** `demo@voltwise.app` / `DemoPass123!`

---

## Chapter 1: Introduction

### 1.1 Problem & Motivation
Households and small shopkeepers frequently receive unexpectedly high electricity bills because progressive utility tariffs jump sharply at fixed unit thresholds (most notably crossing from 200 units in the protected residential slab to 201+ units in the unprotected slab, where the per-unit rate increases by over 80%). Paper bills contain dense charge tables, making it difficult for non-technical users to see how close they are to a slab jump or which household appliances are driving the spike.

### 1.2 Objectives
1. Automate extraction of units consumed (kWh), payable amount, due date, and charges from a bill photo or pasted text using vision-capable AI.
2. Combine AI extraction with deterministic tariff slab rules to warn users before crossing costly slabs.
3. Deliver personalized, actionable appliance-level saving steps (with optional Urdu summaries) grounded in the user's meter profile and billing history.
4. Persist multi-month data securely per user in MongoDB Atlas behind authenticated Next.js API routes deployed on Vercel.

### 1.3 Target Users & Scope
- **Primary Users:** Residential households and small shopkeepers using mobile phones (360px+) or laptops.
- **In Scope:** Account auth, meter CRUD, 2-step AI bill analysis (photo OCR or text), deterministic slab gauge, searchable/paginated history, Recharts dashboard, accuracy feedback loop, and EN/UR preferences.
- **Out of Scope:** Direct utility payment processing, native mobile apps, and smart-meter IoT hardware.

---

## Chapter 2: Background & Related Work

### 2.1 Existing Solutions & Gap
| Alternative | Limitation for Target Users |
|---|---|
| Reading paper bills manually | Dense layout; no slab-proximity alert or appliance-specific breakdown |
| Utility provider portals/apps | Display billing/payment status only; no personalized kWh reduction plan |
| Pasting bill text into ChatGPT | No persistent meter history, no browser-compressed image pipeline, no deterministic slab table, and no dashboard trends |

### 2.2 AI Techniques Used & Why
VoltWise implements a **Level 3 (Engineered)** AI pipeline in `lib/ai.js` and `lib/tariff.js`:
1. **Vision OCR & Structured Extraction (`extractBillFromImage` / `extractBillFromText`):** Uses Google Gemini (`gemini-3.5-flash-lite`) with strict JSON-mode prompting (`BILL_EXTRACTION_PROMPT`) and Zod validation (`AIExtractionOutputSchema`).
2. **Deterministic Tariff Engine (`calculateSlabInfo`):** Computes exact slab bracket, rate per kWh, units remaining to the next slab, risk level (`low`, `medium`, `high`, `critical`), and month-over-month percentage change without relying on LLM arithmetic.
3. **History-Aware Appliance Advisor (`generateApplianceAdvice`):** Injects the user's meter appliances, monthly unit target, preferred language (`en`/`ur`), and last 3 bills from MongoDB to produce structured savings actions (`AIAdviceOutputSchema`).

---

## Chapter 3: Requirements

### 3.1 User Research Summary
`[TODO: Summarize your 5 real target user interviews here, including genuine quotes and dates/permissions as required by Section 7 Step 3 and Section 19.]`

### 3.2 Primary Persona
- **Name:** Tariq Mahmood, 42 — Household head & small grocery shop owner.
- **Device & Language:** Android smartphone (360px), English or Urdu summaries.
- **Goal:** Stay within the 200-unit protected residential bracket and reduce summer AC/pump spikes.

### 3.3 Functional & Non-Functional Requirements
- **Functional:** Registration/login/logout, Meter CRUD, Bill analysis (image & text), Bill history with search/filter/pagination, Bill detail edit/delete, Accuracy feedback, Dashboard charts, Profile & quota settings.
- **Non-Functional:** Passwords hashed with `bcryptjs` (cost 10), HTTP-only JWT cookies (`jose`), strict `userId` query scoping, server-side Zod validation, 20/day AI rate limit, 10 req/15 min auth rate limit, and responsive UI (360px mobile to desktop).

---

## Chapter 4: System Design

### 4.1 Architecture
VoltWise follows **Path A (Next.js App Router full-stack)** deployed on Vercel:
- **Browser (`app/`, `components/`):** Compresses bill photos via HTML5 Canvas (`lib/imageCompression.js`, max 1280px wide) and sends HTTPS requests to `/api/*`. Never contacts Gemini or MongoDB directly.
- **Node.js Serverless Backend (`app/api/`):** Authenticates via JWT cookie, validates payloads with Zod (`lib/validators.js`), runs the AI pipeline (`lib/ai.js`), and persists records via cached Mongoose (`lib/db.js`).

### 4.2 Database Schema, API Design & User Stories
See [docs/design.md](./design.md) for the complete `User`, `Meter`, and `Bill` schemas (with compound indexes `{ userId: 1, createdAt: -1 }` and `{ userId: 1, meterId: 1, billingMonth: -1 }`), full API endpoint table, and user stories.

---

## Chapter 5: Implementation

### 5.1 Key Modules
- `lib/db.js`: Caches `global._mongoose` across serverless invocations to prevent connection exhaustion.
- `lib/auth.js`: Signs and verifies HS256 JWTs via `jose` stored in `httpOnly` cookies (`voltwise_session`).
- `lib/rateLimit.js`: Sliding-window IP rate limiter protecting `/api/auth/login` and `/api/auth/register`.
- `lib/prompts.js` & `lib/ai.js`: Versioned prompts (`PROMPT_VERSION = "v2.0"`) isolated in one provider module with automatic 1-time JSON retry and `maxOutputTokens` caps.
- `lib/tariff.js`: Pure JavaScript residential and commercial progressive slab calculator.

### 5.2 Key Engineering Challenges & Solutions
1. **Vercel 4.5 MB serverless body limit:** Solved by browser-side canvas resizing/JPEG compression in `lib/imageCompression.js` (max 1280px, quality 0.78) before upload.
2. **Reliable JSON from LLM:** Solved by combining `responseMimeType: "application/json"`, strict schema instructions, Zod parsing, and a 1-time automatic retry in `callGeminiJSON`.
3. **LLM arithmetic hallucinations on tariff jumps:** Solved by separating OCR extraction (AI) from tariff math (deterministic `calculateSlabInfo` in `lib/tariff.js`).

---

## Chapter 6: Testing & Evaluation

### 6.1 Unit & Functional Testing
Automated unit tests in `tests/tariff.test.js`, `tests/validators.test.js`, and `tests/rateLimit.test.js` verify slab boundaries, schema validation, invalid file rejection, and rate-limiting behavior. See [docs/testing.md](./testing.md) for the full test-case table.

### 6.2 AI Evaluation Set
See [docs/ai-evaluation.md](./ai-evaluation.md) for v1 vs v2 prompt evaluation results across edge cases (peak/off-peak summing, blurry image confidence flagging, and prompt-injection resistance).

### 6.3 User Testing Findings
`[TODO: Record observations from 5 real users testing your live Vercel URL and list UI/UX adjustments you made based on their feedback.]`

---

## Chapter 7: Deployment

- **Platform:** Vercel (Next.js App Router auto-detected).
- **Database:** MongoDB Atlas Free Tier (Network Access set to `0.0.0.0/0` for Vercel serverless functions).
- **Environment Variables:** `MONGODB_URI`, `AUTH_SECRET`, `AI_API_KEY`, `AI_MODEL=gemini-3.5-flash-lite` configured in Vercel Project Settings (never committed to Git).
- **Monitoring & Quotas:** Built-in `/api/health` endpoint, per-user 20/day AI limit in `app/api/bills/route.js`, and quota progress bar on `/settings`.

---

## Chapter 8: Conclusion & Future Work

### 8.1 Achievements & Honest Limitations
- **Achieved:** End-to-end full-stack Node.js web app with a 2-step + deterministic Level 3 AI pipeline, multi-meter support, historical trend charts, EN/UR summaries, and user accuracy feedback.
- **Limitations:** Tariff slabs in `lib/tariff.js` represent indicative progressive rates and do not automatically fetch live monthly fuel-price adjustment (FCA) notifications; in-memory IP rate limiting resets across cold serverless instances.

### 8.2 Future Work
- Support multiple regional DISCO tariff tables selectable per meter.
- Add Redis/Upstash-backed distributed rate limiting and scheduled bill-due reminders.
- Export monthly household audit reports as downloadable PDFs.

---

## References & Appendices

- **Frameworks & Libraries:** Next.js, React, Tailwind CSS, Recharts, Lucide Icons, Mongoose, Zod, `bcryptjs`, `jose`, `@google/generative-ai`, Vitest.
- **AI-Tool Usage Declaration (Section 19):**
  - AI coding assistants were used as productivity aids to scaffold Next.js routes, UI components, unit tests, and documentation drafts. All code was reviewed, tested locally (`npm test`, `npm run lint`, `npm run build`), and understood by the project author for viva explanation and live modification.
