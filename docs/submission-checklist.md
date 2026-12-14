# Final Submission Checklist (Appendix B)

## Completed in Codebase
- [x] Full-stack Next.js App Router application (`app/`, `components/`, `lib/`, `models/`)
- [x] Authentication (register, login, logout, `bcryptjs` cost 10, HTTP-only JWT cookies, rate limiting)
- [x] Strict user data isolation (`userId` scoped queries on all meters, bills, stats, feedback)
- [x] Level 3 AI pipeline (`lib/ai.js`, `lib/prompts.js`, `lib/tariff.js`) with Zod verification & 1-time retry
- [x] Mandatory features: Landing page, Dashboard (Recharts), Analyze Bill (photo compression + text), History (search/filter/pagination), Bill detail (edit/delete/feedback), Meters CRUD, Settings (EN/UR + quota), Privacy page
- [x] `.env.example`, `.gitignore`, `.eslintrc.json`, `.prettierrc`, `scripts/seed.mjs`
- [x] Automated unit tests (`tests/tariff.test.js`, `tests/validators.test.js`, `tests/rateLimit.test.js`)
- [x] Stage 2, 3, 6, 8 & 10 documentation (`docs/proposal.md`, `docs/design.md`, `docs/ai-evaluation.md`, `docs/testing.md`, `docs/final-report.md`, `docs/presentation-slides.md`, `docs/demo-script-and-viva.md`)

## Remaining Actions Requiring Your External Accounts & Real-World Evidence
- [ ] Create a free **MongoDB Atlas** cluster (allow `0.0.0.0/0` in Network Access) and copy `MONGODB_URI`
- [ ] Create a free **Google Gemini** API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
- [ ] Create `.env.local` locally and run `node --env-file=.env.local scripts/seed.mjs` to seed `demo@voltwise.app` / `DemoPass123!`
- [ ] Push this Git repository to **GitHub** and import into **Vercel** (set `MONGODB_URI`, `AUTH_SECRET`, `AI_API_KEY`, `AI_MODEL=gemini-2.0-flash`)
- [ ] Test the live `.vercel.app` URL on both phone (360px) and laptop across 5+ real bill inputs
- [ ] Collect genuine 5 user interviews & live user-testing notes and fill `[TODO]` placeholders in `docs/proposal.md` and `docs/final-report.md`
- [ ] Update `README.md` with your live Vercel URL and export `docs/final-report.md` + `docs/presentation-slides.md` to PDF
- [ ] Record the 3–5 minute demo video on the live Vercel URL following `docs/demo-script-and-viva.md`
