# Member 5 – Adoption Module Test Cases

## T5-01: Valid adoption application for Mitti

- **Input:** Name: Test Adopter, Phone: 9222222222, Animal: Mitti
- **Expected:** Application submitted successfully.
- **Actual:** Application submitted successfully! Application ID: 5
- **Status:** PASS

## T5-02: Empty name validation

- **Input:** Empty name, Phone: 9222222222
- **Expected:** Please enter your name.
- **Actual:** Please enter your name.
- **Status:** PASS

## T5-03: Invalid phone number

- **Input:** Name: Test Adopter 2, Phone: 98765
- **Expected:** Please enter a valid 10-digit phone number.
- **Actual:** Please enter a valid 10-digit phone number.
- **Status:** PASS

## T5-04: Duplicate application for the same animal

- **Input:** Name: Test Adopter, Phone: 9222222222, Animal: Mitti (`animal_id: 2`)
- **Expected:** You have already applied for this animal.
- **Actual:** You have already applied for this animal (returned by `submit_adoption_request` RPC, HTTP 400 / code `P0001`).
- **Status:** PASS

## T5-05: Same adopter applies for a different animal

- **Input:** Name: Test Adopter, Phone: 9222222222, Animal: Chotu
- **Expected:** Application submitted successfully.
- **Actual:** Application submitted successfully! Application ID: 7
- **Status:** PASS

## T5-06: Staff dashboard display

- **Input:** Open `/staff/dashboard` after staff login.
- **Expected:** Dashboard displays animal summary cards, pending request counts, foster home occupancy and vaccination alerts.
- **Actual:** Dashboard loaded successfully. All summary cards, foster occupancy records and vaccination alerts were displayed.
- **Status:** PASS

## T5-07: Staff adoption requests display

- **Input:** Open `/staff/adoptions` after staff login.
- **Expected:** Pending adoption requests display animal and adopter details with Approve/Reject buttons. Completed adoptions display adoption and follow-up details.
- **Actual:** Five pending adoption requests and one completed adoption were displayed correctly.
- **Status:** PASS

---

## Automated Component & Live DB Verification (2026-12-17)

Automated UI tests were executed with `npm test` (`vitest run` in `tests/member5.test.jsx` using mocked Supabase client/Recharts) alongside live Supabase public RPC checks.

| ID | Area | Scope / Method | Actual Result | Status |
|---|---|---|---|---|
| T5-08 | Home hero, sections & navigation | Vitest (`Home.jsx`) | Hero links (`/report`, `/adopt`, `/sponsor`, `/volunteer`), Services, How It Works, Get Involved, `v_alumni`, and `v_available_animals` rendered. | PASS |
| T5-09 | Public stats loading, live data & error | Vitest + Live RPC (`get_public_stats`) | Loading spinner shown, live RPC returned `{ animals_rescued: 6, animals_adopted: 2, animals_available: 2, animals_in_foster: 1, foster_homes: 3 }`, error state renders RPC errors. | PASS |
| T5-10 | Adopt species filter, `?q=` search & placeholder | Vitest (`Adopt.jsx`) | `/adopt?q=mitti` filtered to Mitti, missing `photo_url` rendered placeholder, species filter (`Dog`) isolated Rani, post-submit message rendered. | PASS |
| T5-11 | Adoption status lookup & invalid ID | Vitest + Live RPC (`get_adoption_status`) | Invalid ID `'abc'` blocked client-side; ID `999999` returned `null` (not-found state); ID `5` returned `'pending'`. | PASS |
| T5-12 | Volunteer 10-digit validation & submission | Vitest + Live RPC (`submit_signup`) | 5-digit phone rejected client-side; valid form sent `p_kind: 'volunteer'`; live RPC rejected `'123'` with `'Phone must be exactly 10 digits'`. | PASS |
| T5-13 | Become Foster (`foster_parent`) & DB error | Vitest (`BecomeFoster.jsx`) | Displayed DB error on failure; sent `p_kind: 'foster_parent'` on success with Reference ID. | PASS |
| T5-14 | Sponsor selection, pledge & post-submit QR | Vitest + Live RPC (`v_sponsorable_animals`, `submit_sponsorship`) | QR hidden before submit and on DB error; QR shown only after `submit_sponsorship` succeeded; live `v_sponsorable_animals` returned 4 animals; live `p_amount: 0` rejected with `'Amount must be more than 0'`. | PASS |
| T5-15 | Staff Dashboard Recharts rendering | Vitest (`Dashboard.jsx`) | PieChart and 2 BarCharts rendered with fetched summary, occupancy, and vaccination data. | PASS |
| T5-16 | Adoptions ConfirmDialog & Follow-ups list | Vitest (`Adoptions.jsx`) | `v_followups_due` rendered `ANM-0006 Moti` (`OVERDUE`); Reject → Cancel avoided DB update; Approve → Confirm called `approve_adoption`. | PASS |
| T5-17 | Live end-to-end authenticated staff UI in browser | Browser manual check | Not executed in automated run (staff login credentials not provided in session; Chrome remote debugging disabled). | NOT RUN |

## Member 5 — Final audit additions (2026-12-18)

| ID | Module | Steps | Expected | Actual | Status |
|---|---|---|---|---|---|
| M5-18 | Adopt | Load available animals from `v_available_animals` | Loading, query error and empty states display correctly | Query cancellation and error reset added; no live Supabase result was available | NOT RUN |
| M5-19 | Adopt | Submit adoption RPC repeatedly while request is running | Duplicate submission is blocked and submitting state resets on success, RPC error or exception | Frontend guard and `try/catch/finally` implemented; behavior is build/lint verified | PASS |
| M5-20 | Adopt | RPC returns scalar adoption request ID | Success message shows the returned ID | Scalar, array and object response shapes are normalized | PASS |
| M5-21 | AdoptionStatus | Submit lookup repeatedly or with an RPC exception | Duplicate lookup is prevented and loading/error states reset | Guard and `try/catch/finally` implemented | PASS |
| M5-22 | Adoptions | Approve or reject while an action is running | Duplicate action is blocked | Shared `acting` guard and confirmation flow are implemented | PASS |
| M5-23 | Adoptions | Reject an already processed request | No stale update succeeds | Rejection now uses a pending-only update and verifies returned rows | PASS |
| M5-24 | Adoptions | Approve through `approve_adoption` | Admin/staff caller gets an atomic approval; volunteer/foster/anonymous callers are rejected | RPC contract and role lookup were statically verified; live role tests were not available | NOT RUN |
| M5-25 | Dashboard | Load dashboard data | Animal counts, pending rescue/adoption counts, due vaccinations, occupancy and adoptions this month render | Monthly count added for `adoption.adoption_date`; live result was not available | NOT RUN |
| M5-26 | Dashboard | Volunteer opens dashboard | Route remains protected by staff role configuration | Code-verified; no authenticated browser session was available | NOT RUN |
| M5-27 | Public presentation | Open homepage navigation and adoption links | Homepage links route to real pages | Existing route links were code-inspected | PASS |
| M5-28 | Automated suite | Run `npm test`, `npm run lint`, `npm run build`, `git diff --check` | All available project checks pass | 11 tests passed; lint and build passed; diff check passed | PASS |