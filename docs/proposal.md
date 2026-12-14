# Project Proposal — VoltWise (Electricity Bill Analyzer)

## 1. Project Title & One-Line Pitch
**VoltWise — AI Electricity Bill & Tariff Slab Analyzer**
> For households and small shopkeepers who get shocked by sudden tariff slab jumps on their monthly electricity bills, VoltWise is a mobile-friendly AI web app that extracts bill details from a photo, warns before crossing costly tariff slabs, and builds a personalized appliance-usage plan. Unlike generic chatbots, it knows local tariff slabs, tracks meter history over time, and gives actionable per-appliance savings.

## 2. Problem Statement
Every month, households and small shopkeepers receive paper electricity bills with dense tables of units, surcharges, and tariff slabs. Crossing a protected threshold (for example, 200 units → 201+ units) can nearly double the per-unit rate, yet users only realize this after the bill arrives.

*(Note: Add your 5 local user interview quotes and exact student name/ID here before submitting to your instructor.)*

## 3. Target User Persona
- **Name:** Tariq Mahmood (42, Household head & small grocery shop owner)
- **Device & Language:** Android smartphone (360px screen), prefers English or Urdu summaries
- **Goals:** Keep monthly residential consumption under 200 units and know which appliances drive spikes.
- **Frustrations:** Bills are hard to read, manual tracking in notebooks fails, and generic calculators do not explain what to change.

## 4. Existing Solutions & Gap
1. **Doing it manually / paper bills:** Confusing layout, no slab-proximity alert, no appliance advice.
2. **Utility provider apps:** Show payment status only; no personalized appliance plan or cross-month trend insights.
3. **Asking ChatGPT directly:** No persistent meter history, no browser-compressed bill workflow, no deterministic tariff slab calculator, and no structured dashboard.

## 5. Proposed Solution (Main User Flow)
1. User registers/logs in and selects or creates a meter profile (appliances + sanctioned load).
2. User uploads a bill photo (compressed in-browser) or pastes bill text/units.
3. Backend validates auth, inputs, and daily AI quota (20/day).
4. Step 1 AI (Gemini Vision) extracts units, amount, month, and confidence score.
5. Deterministic slab engine calculates current bracket, units to next slab, and month-over-month change.
6. Step 2 AI (Gemini Advisor) uses meter appliances + last 3 bills to generate a personalized action plan (with optional Urdu summary).
7. Result is saved to MongoDB and shown in a structured UI with a "Was this accurate?" feedback loop.

## 6. AI Component (Level 3 — Engineered)
- **Techniques:** Vision OCR + Structured Extraction (Call 1), Deterministic Tariff Rules (`lib/tariff.js`), History-Aware Personalized Recommendation (Call 2).
- **Provider:** Google Gemini API (`gemini-3.5-flash-lite`), isolated in `lib/ai.js`.
- **Verification:** Zod schema validation (`AIExtractionOutputSchema`, `AIAdviceOutputSchema`) with automatic 1-time retry and low-confidence (< 0.6) user warning.

## 7. MoSCoW Features
- **Must have:** Auth (register/login/logout), Meter CRUD, Bill photo/text AI pipeline, Tariff slab warning, Appliance action plan, Bill history (search/filter/pagination), Dashboard with charts, Profile/settings, Live on Vercel.
- **Should have:** Urdu summary option, "Was this accurate?" feedback loop, Daily AI quota (20/day), Editable bill values.
- **Could have:** PDF export of monthly report, Email slab alerts.
- **Won't have (now):** Native mobile app, smart-meter IoT hardware integration.

## 8. Tech Stack (Path A)
- **Frontend & Backend:** Next.js 15 (App Router, React, Tailwind CSS, Recharts)
- **Database:** MongoDB Atlas + Mongoose
- **Auth:** `bcryptjs` + HTTP-only JWT (`jose`)
- **Validation:** `zod`
- **AI:** Google Gemini API (`@google/generative-ai`)
- **Hosting:** Vercel

## 9. Idea Quality Test Score (15 / 16)
| # | Criterion | Score | Justification |
|---|-----------|-------|---------------|
| 1 | Real user | 2 | Households & small shopkeepers |
| 2 | Real, frequent pain | 2 | Monthly bill shocks & weekly slab-risk decisions |
| 3 | AI is essential | 2 | Vision OCR + personalized appliance reasoning |
| 4 | More than one AI call | 2 | 2-step pipeline (Extract → Slab Rules → Advise) |
| 5 | Data and memory | 2 | Stores meter & bill history; injects last 3 bills |
| 6 | Actionable output | 2 | Specific kWh & PKR savings per appliance |
| 7 | Feasible | 2 | Next.js + MongoDB Atlas + Gemini free tier on Vercel |
| 8 | Differentiated | 1 | Passes ChatGPT test; local slab rules + history |
| **Total** | | **15 / 16** | |
