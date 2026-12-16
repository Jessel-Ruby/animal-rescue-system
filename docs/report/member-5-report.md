# Team 5 – Member 5 Development Report
## Home, Adoption Flows, Public Sign-ups, Sponsorship & Staff Dashboard

**Branch:** `m5-features`  
**Date:** 2026-12-17  

---

## 1. Summary of Implemented Features

Member 5 completed all assigned public-facing pages, adoption workflows, public sign-ups, passive sponsorship flow, staff dashboard visualizations, and staff adoption management enhancements while preserving existing authentication, database contracts, and other members' files.

### Implemented vs Pending / Outside Ownership

| Item | Status | Notes |
|---|---|---|
| `Home.jsx` redesign | Implemented | Hero (4 buttons), `get_public_stats()`, Services, How It Works, Get Involved, `v_alumni`, `v_available_animals` gallery |
| `Adopt.jsx` enhancements | Implemented | Species filter, `?q=` URL search, placeholder image, clear instructions, required post-submit notice |
| `AdoptionStatus.jsx` | Implemented | Public status lookup via `get_adoption_status(p_adoption_req_id)` |
| `GetInvolved.jsx`, `Volunteer.jsx`, `BecomeFoster.jsx` | Implemented | Involvement hub and `submit_signup` forms (`volunteer` vs `foster_parent`) |
| `Sponsor.jsx` | Implemented | `v_sponsorable_animals` + `submit_sponsorship` + post-submit UPI QR & mandatory disclaimer |
| `staff/Dashboard.jsx` charts | Implemented | Responsive Recharts visualizations (`PieChart`, `BarChart`) with loading/empty/error states |
| `staff/Adoptions.jsx` upgrades | Implemented | `ConfirmDialog` for Approve/Reject + `v_followups_due` follow-ups list with `StatusBadge` & filter |
| `Navbar.jsx` links & Member 3 staff routes | Pending (Member 1) | Left untouched because `Navbar.jsx` is owned by Member 1; routes for Member 5 pages were added in `src/App.jsx` |
| Live staff-authenticated browser walkthrough | NOT RUN | Automated component tests + live anonymous Supabase RPC checks passed; live staff login in browser requires staff credentials |

---

## 2. Pages, Components & Files Created or Modified

### Member 5 Files
- `src/pages/Home.jsx` — Redesigned homepage using `siteInfo.js`, `get_public_stats()`, `v_alumni`, and `v_available_animals`.
- `src/pages/Adopt.jsx` — Added species filter, `?q=` URL query sync (`useSearchParams`), image fallback placeholder, instructions, and post-submission confirmation message.
- `src/pages/AdoptionStatus.jsx` *(new)* — Application status lookup via `get_adoption_status`.
- `src/pages/GetInvolved.jsx` *(new)* — Involvement hub linking to `/volunteer`, `/become-foster`, `/sponsor`, `/adopt`, `/report`, `/adoption-status`, `/track`.
- `src/pages/Volunteer.jsx` *(new)* — Volunteer registration form submitting `p_kind: 'volunteer'`.
- `src/pages/BecomeFoster.jsx` *(new)* — Foster parent registration form submitting `p_kind: 'foster_parent'`.
- `src/pages/Sponsor.jsx` *(new)* — Sponsorship selection and pledge submission showing `/upi-qr.png` only after confirmed database pledge.
- `src/pages/staff/Dashboard.jsx` — Added 3 responsive Recharts charts (Animal status breakdown, Pending actions & alerts, Foster home capacity vs occupancy) plus loading/empty/error handling.
- `src/pages/staff/Adoptions.jsx` — Added `ConfirmDialog` around Approve/Reject actions and added the `v_followups_due` follow-ups table with state filter.
- `src/lib/siteInfo.js` *(new)* — Shared branding, services, process steps, involvement cards, and UPI config (`sahilnassar48-2@oksbi`, `/upi-qr.png`, payment disclaimer).
- `public/upi-qr.png` *(new)* — Configured UPI QR image displayed post-pledge on `/sponsor`.
- `tests/member5.test.jsx`, `tests/setup.js`, `tests/test-cases.md`, `vitest.config.js` — Automated Vitest + Testing Library suite and updated test report.

### Shared Files Touched (with rationale)
- `src/App.jsx` — Added routes `/adoption-status`, `/get-involved`, `/volunteer`, `/become-foster`, and `/sponsor` so the new Member 5 pages are navigable.
- `package.json` & `package-lock.json` — Installed `recharts` (required for Dashboard charts) and dev-only test runner packages (`vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`), plus added `"test": "vitest run"`.

---

## 3. Supabase Views & RPCs Used

| Object | Type | Where Used | Contract Details |
|---|---|---|---|
| `get_public_stats()` | Public RPC | `Home.jsx` | Returns row `{ animals_rescued, animals_adopted, animals_available, animals_in_foster, foster_homes }` |
| `v_alumni` | Public View | `Home.jsx` | `animal_id, name, species, breed, photo_url, adoption_date` |
| `v_available_animals` | Public View | `Home.jsx`, `Adopt.jsx` | `animal_id, name, species, breed, sex, photo_url, current_status` |
| `submit_adoption_request(p_name, p_phone, p_animal_id)` | Public RPC | `Adopt.jsx` | Returns `adoption_req_id`; enforces 10-digit phone and duplicate check |
| `get_adoption_status(p_adoption_req_id)` | Public RPC | `AdoptionStatus.jsx` | Returns status text (`pending`, `approved`, `rejected`) or `null` |
| `submit_signup(p_kind, p_name, p_phone, p_email, p_message)` | Public RPC | `Volunteer.jsx`, `BecomeFoster.jsx` | `p_kind` is `'volunteer'` or `'foster_parent'`; returns `signup_id` |
| `v_sponsorable_animals` | Public View | `Sponsor.jsx` | `animal_id, name, species, breed, photo_url, current_status` |
| `submit_sponsorship(p_animal_id, p_name, p_phone, p_amount, p_frequency)` | Public RPC | `Sponsor.jsx` | `p_frequency` is `'one_time'` or `'monthly'`; `p_amount > 0`; returns `sponsorship_id` |
| `v_animal_summary`, `v_foster_occupancy`, `v_vaccinations_due`, `rescue_requests`, `adoption_requests` | Staff Views/Tables | `staff/Dashboard.jsx` | Preserved existing queries |
| `approve_adoption(p_adoption_req_id)`, `adoption_requests`, `adoption`, `v_followups_due` | Staff RPC/View/Tables | `staff/Adoptions.jsx` | Preserved existing approval/rejection; added `v_followups_due` (`OVERDUE` / `DUE SOON`) |

---

## 4. Validation & Error-Handling Behaviour

- **10-digit phone validation (`/^\d{10}$/`):** Enforced client-side in `Adopt.jsx`, `Volunteer.jsx`, `BecomeFoster.jsx`, and `Sponsor.jsx` (matching SQL `^[0-9]{10}$`).
- **Required fields & positive numeric checks:**
  - `AdoptionStatus.jsx` rejects non-numeric/zero/negative IDs before calling `get_adoption_status`.
  - `Volunteer.jsx` & `BecomeFoster.jsx` validate name, 10-digit phone, optional email format, and message/preference fields.
  - `Sponsor.jsx` validates whole-number INR amounts `> 0` and valid frequency (`one_time` / `monthly`), and hides the UPI QR unless `submit_sponsorship` returns success.
- **Duplicate submission protection:** Submit buttons disable and handlers short-circuit while `submitting` / `acting` / `loading` is `true`.
- **Database errors:** All RPC/query errors render `error.message` via `ErrorMessage` (or inline alert text) without clearing user input.

---

## 5. Testing Performed & Actual Results

1. **Automated Test Suite (`npm test` → `vitest run`):**
   - `tests/member5.test.jsx`: **11/11 tests PASSED** (1 test file, `1.26s` test runtime) covering `Home`, `Adopt`, `AdoptionStatus`, `GetInvolved`, `Volunteer`, `BecomeFoster`, `Sponsor`, `Dashboard`, and `Adoptions`.
2. **ESLint (`npx eslint` on all Member 5 files, `App.jsx`, `siteInfo.js`, and test config):**
   - **PASSED** (0 errors, 0 warnings). *(Note: full-repo `npm run lint` reports 3 pre-existing `react-hooks/set-state-in-effect` errors in untouched files: `AuthContext.jsx`, `Foster.jsx`, and `Vaccinations.jsx`.)*
3. **Production Build (`npm run build`):**
   - **PASSED** (`✓ 699 modules transformed`, `✓ built in 1.95s`).
4. **Live Supabase Public RPC Verification:**
   - `submit_adoption_request` duplicate check (`T5-04`): **PASS** (`You have already applied for this animal`).
   - `get_public_stats()`: **PASS** (`{ animals_rescued: 6, animals_adopted: 2, animals_available: 2, animals_in_foster: 1, foster_homes: 3 }`).
   - `get_adoption_status(5)` / `get_adoption_status(999999)`: **PASS** (`'pending'` and `null`).
   - `submit_signup` invalid phone `'123'`: **PASS** (rejected with `'Phone must be exactly 10 digits'`).
   - `submit_sponsorship` invalid amount `0`: **PASS** (rejected with `'Amount must be more than 0'`).
   - `v_sponsorable_animals`: **PASS** (returned 4 animals).
5. **Live Authenticated Staff Browser Walkthrough (`T5-17`):**
   - **NOT RUN** (requires staff login credentials in browser; UI logic verified via mocked Vitest tests instead).

---

## 6. Dependencies & Notes Involving Members 2 and 4

- **Member 2 (Database):** All required RPCs and views (`get_public_stats`, `get_adoption_status`, `submit_signup`, `v_sponsorable_animals`, `submit_sponsorship`, `v_alumni`, `v_followups_due`) were already deployed in Supabase and matched `docs/database-integration.md`.
- **Member 4 (Shared UI Kit):** `ConfirmDialog.jsx`, `Spinner.jsx`, `ErrorMessage.jsx`, `EmptyState.jsx`, `PageHeader.jsx`, `StatusBadge.jsx`, and `DataTable.jsx` were committed at the **repository root** instead of `src/components/`. To avoid modifying Member 4's file locations, Member 5 imported them directly from their root paths (`../../...` / `../../../...`). If the team moves them into `src/components/` later, those relative import paths should be updated.
- **`siteInfo.js`:** Did not exist in the repository, so Member 5 created `src/lib/siteInfo.js` following the project instructions.
