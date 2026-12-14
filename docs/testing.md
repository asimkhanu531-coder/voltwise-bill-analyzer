# Testing Evidence (Section 14)

## Automated Unit Tests
Run `npm test` (Vitest) to verify:
- `tests/tariff.test.js`: Progressive slab brackets, protected-to-unprotected jump detection, commercial slabs, and month-over-month calculation.
- `tests/validators.test.js`: Registration password rules, non-image upload rejection, and AI JSON schema validation.

## Functional Test Cases
| ID | Test Case | Steps | Expected Result | Status |
|----|-----------|-------|-----------------|--------|
| TC-01 | Register valid user | Open `/register`, fill name/email/password (8+ chars), submit | Account + default meter created, redirected to `/dashboard` | Ready |
| TC-02 | Duplicate email | Register with an existing email | `409` error: "Email already in use" | Ready |
| TC-03 | Unauthenticated access | Open `/dashboard` logged out | Redirected to `/login` | Ready |
| TC-04 | Upload non-image file | Select a `.pdf` on `/analyze` | Clear client error, no AI call made | Ready |
| TC-05 | Core AI workflow | Select meter, paste bill text or upload JPG, submit | Extracts units, calculates slab, saves to DB, opens `/bills/[id]` | Ready |
| TC-06 | User isolation | Log in as User B, request User A's `/api/bills/:id` | `404` "Bill not found" | Ready |
| TC-07 | Daily AI quota | Exceed 20 analyses in one day | `429` "Daily AI analysis limit reached" | Ready |
| TC-08 | Responsive mobile UI | Open on 360px viewport | Navbar collapses to menu, cards stack cleanly | Ready |
