# VoltWise — AI Electricity Bill & Slab Analyzer

> **For households and small shopkeepers who get shocked by sudden tariff slab jumps on their monthly electricity bills**, VoltWise is a mobile-friendly AI web app that extracts bill details from a photo, warns before crossing costly tariff slabs, projects mid-month meter readings, and builds a personalized appliance-usage plan.

- **Live Vercel URL:** https://voltwise-bill-analyzer.vercel.app
- **GitHub Repository:** https://github.com/asimkhanu531-coder/voltwise-bill-analyzer
- **Tech Stack:** Next.js 15 (App Router), React, Tailwind CSS, Lenis, Recharts, MongoDB Atlas (Mongoose), Zod, `bcryptjs`, `jose` (JWT), Google Gemini API (`@google/generative-ai`)

---

## Key Features
- **Level 3 AI Pipeline:**
  1. **Step 1 (Vision / Text Extraction):** Extracts units (kWh), total payable, billing month, due date, and confidence score from a browser-compressed bill photo or pasted text.
  2. **Deterministic Regional DISCO Tariff Engine (`lib/tariff.js`):** Models 8 Pakistani DISCOs (`LESCO`, `IESCO`, `MEPCO`, `K-Electric`, `GEPCO`, `FESCO`, `PESCO`, `HESCO`), calculating current tariff bracket, proximity to the next slab jump (e.g., 200-unit protected threshold), and month-over-month % change.
  3. **Mid-Month Meter Reading Calculator:** Enter previous and current meter readings plus elapsed days to compute daily burn rate and project 30-day consumption before the bill arrives.
  4. **Step 2 (History-Aware Appliance Advisor):** Uses the user's meter appliances and last 3 months of bills to generate actionable kWh/PKR savings (with optional **Urdu** summary).
- **Role-Based Access & Admin Control Center (`/admin`):**
  - HTTP-only HS256 JWT sessions (`jose`), `bcryptjs` password hashing, Zod server-side validation, IP rate limiting on auth, and 20/day per-user AI rate limiting.
  - Strict user isolation on `/api/meters/*`, `/api/bills/*`, and `/api/stats`, plus an Admin dashboard (`/admin`) and protected `/api/admin/*` endpoints for platform metrics, DISCO breakdown, and user role/account management.
- **Complete Product Workflow:** Lumora-inspired landing page with custom smart-meter liquid cursor reveal, Auth (`/login`, `/register`), Meter CRUD (`/meters`), Bill Analyzer (`/analyze`), Searchable/Paginated History (`/history`), Bill Detail + Edit + Accuracy Feedback (`/bills/[id]`), Energy Dashboard with Recharts (`/dashboard`), Profile/Settings (`/settings`), Privacy (`/privacy`), and Admin Portal (`/admin`).

## Project Structure
- `app/` — Next.js App Router pages & Node.js API route handlers (`/api/*`, including `/api/admin/*`)
- `components/` — Reusable UI (`Navbar`, `SlabGauge`, `BillTrendChart`, `StatusBanner`, and `lumora/*`)
- `lib/` — `db.js` (cached Mongoose), `auth.js` (JWT + `requireAdminUser`), `ai.js` (isolated Gemini provider with fallback), `prompts.js`, `tariff.js`, `validators.js`, `rateLimit.js`, `imageCompression.js`
- `models/` — `User.js`, `Meter.js`, `Bill.js`
- `docs/` — IEEE Report (`VoltWise-IEEE-Report.pdf`), Proposal, System Design, AI Evaluation, Testing, Postman Collection
- `scripts/seed.mjs` — Seeds evaluator Admin & User accounts plus sample billing history
- `tests/` — Vitest unit tests

## Evaluator Test Credentials
### Admin Account (`/admin` Control Center)
- **Email:** `admin@voltwise.app`
- **Password:** `AdminPass123!`

### Standard User Account (`/dashboard` Household Portal)
- **Email:** `demo@voltwise.app`
- **Password:** `DemoPass123!`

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
3. **Seed sample data (optional):**
   ```bash
   node --env-file=.env.local scripts/seed.mjs
   ```
4. **Start the dev server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Run unit tests & lint:**
   ```bash
   npm test
   npm run lint
   ```

## Deploying to Vercel
1. Push this repository to GitHub (never commit `.env.local`).
2. Import the repository in [Vercel](https://vercel.com) (Hobby plan).
3. Add `MONGODB_URI`, `AUTH_SECRET`, `AI_API_KEY`, and `AI_MODEL` in **Project Settings → Environment Variables**.
4. In MongoDB Atlas **Network Access**, allow `0.0.0.0/0` so Vercel serverless functions can connect.
5. Click **Deploy**.
