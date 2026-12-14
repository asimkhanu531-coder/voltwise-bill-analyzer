# VoltWise — AI Electricity Bill & Slab Analyzer

> **For households and small shopkeepers who get shocked by sudden tariff slab jumps on their monthly electricity bills**, VoltWise is a mobile-friendly AI web app that extracts bill details from a photo, warns before crossing costly tariff slabs, and builds a personalized appliance-usage plan.

- **Live Vercel URL:** https://voltwise-bill-analyzer.vercel.app
- **GitHub Repository:** https://github.com/asimkhanu531-coder/voltwise-bill-analyzer
- **Tech Stack:** Next.js 15 (App Router), React, Tailwind CSS, Recharts, MongoDB Atlas (Mongoose), Zod, `bcryptjs`, `jose` (JWT), Google Gemini API (`@google/generative-ai`)

---

## Key Features
- **Level 3 AI Pipeline:**
  1. **Step 1 (Vision / Text Extraction):** Extracts units (kWh), total payable, billing month, due date, and confidence score from a compressed bill photo or pasted text.
  2. **Deterministic Tariff Slab Engine (`lib/tariff.js`):** Calculates current tariff bracket, proximity to the next expensive slab (e.g., 200-unit protected jump), and month-over-month % change.
  3. **Step 2 (History-Aware Appliance Advisor):** Uses the user's meter appliances and last 3 months of bills to generate actionable kWh/PKR savings (with optional **Urdu** summary).
- **Full-Stack Security & Isolation:** HTTP-only JWT sessions, `bcryptjs` password hashing, Zod server-side validation, 20/day per-user AI rate limiting, and strict `userId` ownership checks on every query.
- **Complete Product Workflow:** Landing page, Auth, Meter CRUD (`/meters`), Bill Analyzer (`/analyze`), Searchable/Paginated History (`/history`), Bill Detail + Edit + Accuracy Feedback (`/bills/[id]`), Dashboard with Recharts (`/dashboard`), and Profile/Settings (`/settings`).

## Project Structure
- `app/` — Next.js App Router pages & Node.js API route handlers (`/api/*`)
- `components/` — Reusable UI (`Navbar`, `SlabGauge`, `BillTrendChart`, `StatusBanner`)
- `lib/` — `db.js` (cached Mongoose), `auth.js`, `ai.js` (isolated Gemini provider), `prompts.js`, `tariff.js`, `validators.js`, `imageCompression.js`
- `models/` — `User.js`, `Meter.js`, `Bill.js`
- `docs/` — Proposal (`proposal.md`), System Design (`design.md`), AI Evaluation (`ai-evaluation.md`), Testing (`testing.md`)
- `scripts/seed.mjs` — Seeds evaluator test account & 5 months of sample bills
- `tests/` — Vitest unit tests

## Running Locally
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your values:
   - `MONGODB_URI` — MongoDB Atlas connection string
   - `AUTH_SECRET` — Random 32+ character string
   - `AI_API_KEY` — Google Gemini API key (free tier at [Google AI Studio](https://aistudio.google.com/apikey))
   - `AI_MODEL` — `gemini-3.5-flash-lite`
3. **Seed sample data (optional, recommended for demo):**
   ```bash
   node --env-file=.env.local scripts/seed.mjs
   ```
4. **Start the dev server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Run unit tests:**
   ```bash
   npm test
   ```

## Evaluator Test Credentials
After running `scripts/seed.mjs`:
- **Email:** `demo@voltwise.app`
- **Password:** `DemoPass123!`

## Deploying to Vercel
1. Push this repository to GitHub (never commit `.env.local`).
2. Import the repository in [Vercel](https://vercel.com) (Hobby plan).
3. Add `MONGODB_URI`, `AUTH_SECRET`, `AI_API_KEY`, and `AI_MODEL` in **Project Settings → Environment Variables**.
4. In MongoDB Atlas **Network Access**, allow `0.0.0.0/0` so Vercel serverless functions can connect.
5. Click **Deploy**.
