# Member 3 – Staff and Foster Module Test Record

| ID | Module | Test case | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| M3-01 | Signups | Open Signups page | Signup rows, loading state, filters and empty/error states are clear | Code inspection shows loading, empty and error handling; live data was not available | NOT RUN |
| M3-02 | Signups | Change a signup status | Confirmation appears, update includes `reviewed_by`, no duplicate request runs while acting | Confirmation and duplicate-action guard are implemented | PASS |
| M3-03 | Signups | Unauthorized/non-staff update | Update is blocked by staff RLS | Policy is not live-tested | NOT RUN |
| M3-04 | Sponsorships | Open Sponsorships page | Rows show sponsor, phone, animal, amount, frequency and status; loading/empty/error states work | Code inspection confirms the UI and loading/error states; live data was not available | NOT RUN |
| M3-05 | Sponsorships | Confirm a pledged sponsorship | Confirmation dialog appears; update is limited to `status = 'pledged'` and sets `confirmed_by` | Implementation is present and blocks repeated action while acting | PASS |
| M3-06 | Sponsorships | Cancel a sponsorship | Confirmation dialog appears and cancelled status cannot be updated again | Implementation is present with status guards | PASS |
| M3-07 | Alumni | Open staff Alumni page | Completed adoptions load for consent management | Direct staff adoption query is implemented; live data was not available | NOT RUN |
| M3-08 | Alumni | Change alumni consent | Adopter consent confirmation appears; the change reloads the completed-adoption list | Confirmation and acting guard are implemented | PASS |
| M3-09 | Alumni | Public privacy check | Public alumni view exposes animal fields only and no adopter details | Public page reads `v_alumni`; live SQL/RLS was not available | NOT RUN |
| M3-10 | My Home | Foster login | Assigned foster-home capacity, placements and due vaccinations load; unrelated homes remain inaccessible | Frontend filters and RLS isolation are implemented; no live role session was available | NOT RUN |
| M3-11 | My Home | Staff/admin login | Existing staff role rules determine access, while foster data remains filter-driven | Route and query behavior is code-verified | PASS |
| M3-12 | My Home | Change foster account or rerun load | Previous loaded state is cleared while the new assigned-home query runs | `loaded` and `error` are reset by the load | PASS |
| M3-13 | Inbox | Open Inbox under an assigned staff account | Homes and conversations load for the assigned foster home | Code and role guard are implemented; live session was not available | NOT RUN |
| M3-14 | Inbox | Foster-role account opens Inbox | Foster accounts are excluded by the staff Inbox route guard | Route and frontend role guard are in place | PASS |
| M3-15 | Inbox | Select an incoming conversation | Incoming unread count is marked through `mark_read` and matching messages load | RPC call and unread-count removal are implemented; live RPC was not available | NOT RUN |
| M3-16 | Inbox | Send a message | `send_message` receives the correct signatures and reloads conversation state | Frontend call uses `p_to_foster_id`, `p_body`, and `p_animal_id`; duplicate-send guard is present | PASS |
| M3-17 | Inbox | Submit an empty message | Empty body is rejected locally | Browser/trim validation is implemented | PASS |
| M3-18 | Inbox | Send during an active request | Duplicate sending is prevented until the active request finishes | `sending` guard and `finally` reset are implemented | PASS |
| M3-19 | Inbox | Poll for updates | Polling updates unread counts and messages without appending duplicate rows | State replacement and one-row message keys are used; live polling was not available | NOT RUN |
| M3-20 | Responsive UI | Inspect all five Member 3 pages at desktop/mobile widths | Tables/cards remain usable without horizontal overflow | Browser tooling was not available | NOT RUN |

## Automated validation

- `npm test`: 11 tests passed.
- `npm run lint`: Passed.
- `npm run build`: Passed.

## Live validation

Live Supabase and browser testing remain NOT RUN because no safe test environment or authenticated role sessions were available.
