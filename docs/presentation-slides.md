# VoltWise — Presentation Slides & Speaker Notes (10 Slides)

## Slide 1: Title
- **VoltWise — AI Electricity Bill & Tariff Slab Analyzer**
- Stop getting shocked by sudden electricity slab jumps.
- `[Student Name & ID | Live Vercel URL]`
- *Speaker Note:* Introduce the product in one sentence: VoltWise helps households and small shops read bills, avoid expensive tariff slab jumps, and cut kWh waste.

## Slide 2: The Real-World Problem
- Crossing 200 kWh → 201+ kWh can jump the per-unit rate by **+84%**.
- Paper bills hide slab proximity in dense tables.
- People notice spikes *after* the bill arrives.
- `[Insert 1–2 genuine user interview quotes]`
- *Speaker Note:* Explain who suffers (households and small shopkeepers) and why existing paper bills or payment apps do not prevent slab jumps.

## Slide 3: Target User & Why Existing Tools Fail
- **Persona:** Tariq (42), manages home + shop meters on an Android phone.
- **Paper bills:** No actionable advice.
- **Utility apps:** Payment balance only.
- **ChatGPT alone:** No persistent meter history, no deterministic slab calculator, no trend dashboard.
- *Speaker Note:* Highlight how VoltWise passes both the **ChatGPT Test** and the **Remove-the-AI Test**.

## Slide 4: Live Solution Walkthrough
- Register / Login → Manage Meters (`/meters`)
- Snap Bill Photo or Paste Text (`/analyze`)
- Instant `SlabGauge` + Appliance Action Plan (`/bills/[id]`)
- Monthly Trend Chart (`/dashboard`) + Searchable History (`/history`)
- *Speaker Note:* Switch to the live Vercel URL and walk through a bill analysis end-to-end.

## Slide 5: System Architecture (Path A — Next.js Full-Stack)
- Browser (React + Tailwind + Canvas Compression) → HTTPS → Vercel Serverless Next.js API Routes → MongoDB Atlas + Google Gemini API.
- Zero secrets or AI keys in browser code (`lib/ai.js` server-only).
- *Speaker Note:* Point out that all auth, validation, AI calls, and DB queries execute on the Node.js server.

## Slide 6: Level 3 AI Pipeline (7 Steps)
1. **Input:** Photo (compressed ≤1280px) or text + meter selection
2. **Validate:** JWT auth, Zod schema, 20/day quota
3. **Prepare:** Load meter appliances + last 3 bills from MongoDB
4. **AI Step 1 + Rules:** Gemini Vision OCR → Deterministic `calculateSlabInfo()`
5. **AI Step 2 + Verify:** Gemini Appliance Advisor → Zod schema + 1-time retry
6. **Store:** Save structured record + `modelVersion`
7. **Present:** Slab gauge, EN/UR plan, "Was this accurate?" feedback
- *Speaker Note:* Emphasize why separating OCR (AI) from slab math (deterministic JS) eliminates calculation hallucinations.

## Slide 7: Security & Engineering Quality
- `bcryptjs` (cost 10) + HS256 HTTP-only JWT cookies (`jose`).
- Strict `userId` scoping on every `/api/meters/*`, `/api/bills/*`, `/api/stats` query.
- Sliding-window IP rate limiter on auth + 20/day AI quota.
- ESLint + Prettier + cached Mongoose connection (`lib/db.js`).

## Slide 8: Testing & AI Evaluation
- Automated Vitest suites (`tests/tariff.test.js`, `tests/validators.test.js`, `tests/rateLimit.test.js`).
- Prompt v1 → v2 evaluation improvements: peak/off-peak unit summing, stricter low-confidence (< 0.6) flagging, prompt-injection resistance.
- In-app user accuracy feedback loop tracked on `/dashboard`.

## Slide 9: Deployment & Reliability
- Deployed on **Vercel** with MongoDB Atlas (`0.0.0.0/0` network access).
- Environment variables (`MONGODB_URI`, `AUTH_SECRET`, `AI_API_KEY`, `AI_MODEL`) managed securely in Vercel.
- `/api/health` endpoint + graceful error banners on AI or network failure.

## Slide 10: Limitations & Future Work
- Indicative slabs (regional DISCO selector & live FCA adjustments next).
- Distributed Redis rate limiting and automated due-date reminders.
- Thank you — Questions & Live Demo!
