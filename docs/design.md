# System Design Document — VoltWise

## 1. User Stories & Acceptance Criteria

### US-01: Analyze Bill Photo
> As a household user, I want to upload a photo of my electricity bill so that I know my tariff slab risk and how to lower next month's bill.
- **Acceptance Criteria:**
  - Accepts JPG/PNG/WebP; compresses in browser to max 1280px wide before upload.
  - Rejects invalid file types with a clear error message.
  - Shows a loading indicator while running the 2-step AI pipeline.
  - Displays extracted units, total bill, tariff slab gauge, and 3–5 appliance actions.
  - If extraction confidence < 0.6, warns the user to verify or edit values.
  - Saves the analysis to MongoDB history.

### US-02: Manage Meters & Appliances
> As a user with both a home and a shop meter, I want to manage separate meter profiles with their own appliances so AI advice matches each location.
- **Acceptance Criteria:**
  - Users can create, view, and delete meters on `/meters`.
  - Deleting a meter removes its associated bills.
  - User A cannot view or delete User B's meters.

### US-03: Track Monthly Trends
> As a user, I want a dashboard showing my monthly kWh and cost trends so I can see if my usage is improving.
- **Acceptance Criteria:**
  - Shows KPI cards (Latest Units, Avg Monthly Bill, Latest AI Savings, Active Meters).
  - Renders a Recharts dual-axis chart of monthly kWh and PKR.

## 2. Architecture
```
[User Browser (React / Tailwind / Canvas Compression)]
        |  HTTPS (JSON + HTTP-only JWT Cookie)
        v
[Vercel Serverless Next.js App Router + API Routes]
   ├── /api/auth/*     (bcryptjs + jose JWT)
   ├── /api/meters/*   (Meter CRUD, user-scoped)
   ├── /api/bills/*    (7-Step AI Pipeline, History, Feedback)
   └── /api/stats      (Dashboard aggregations)
        |                               |
        v                               v
[MongoDB Atlas (Mongoose)]     [Google Gemini API (lib/ai.js)]
```

## 3. Database Schema
- **users:** `_id, name, email (unique), passwordHash, preferredLanguage (en|ur), monthlyUnitTarget, appliances[], createdAt`
- **meters:** `_id, userId (ref User), label, meterType (residential|commercial), provider, referenceNumber, sanctionedLoadKw, appliances[], createdAt`
- **bills:** `_id, userId, meterId, inputMode (image|text), imageThumbnail, billingMonth, dueDate, unitsConsumed, totalAmount, fixedCharges, taxesAndSurcharges, tariffCategory, extractionConfidence, extractionNotes, slabInfo{}, aiAdvice{}, modelVersion, feedback{}, createdAt`
  - Indexes: `{ userId: 1, createdAt: -1 }`, `{ userId: 1, meterId: 1, billingMonth: -1 }`

## 4. API Design
| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET | `/api/health` | Service health check | Public |
| POST | `/api/auth/register` | Create account + default meter | Public |
| POST | `/api/auth/login` | Authenticate & set JWT cookie | Public |
| POST | `/api/auth/logout` | Clear session cookie | Public |
| GET/PATCH | `/api/auth/me` | Get/update profile, preferences & quota | User |
| GET/POST | `/api/meters` | List or create meters | User |
| GET/PATCH/DELETE | `/api/meters/[id]` | Read, update, or delete own meter | User |
| GET/POST | `/api/bills` | Paginated history / Run AI bill pipeline | User |
| GET/PATCH/DELETE | `/api/bills/[id]` | View, edit, or delete own bill | User |
| POST | `/api/bills/[id]/feedback` | Submit accuracy feedback | User |
| GET | `/api/stats` | Dashboard KPIs and chart data | User |
