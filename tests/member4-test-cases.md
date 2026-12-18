# Member 4 Test Cases

## Execution summary

Browser, live-Supabase, database-write, RLS-isolation and mobile-width tests are **NOT RUN** because no browser session or safe authenticated Supabase test target is available in this workspace. Static code/build validation does not substitute for those checks.

Code-level PASS items below reflect implementation and build validation only; they do not claim live database or browser behavior.

| Case range | Actual result | Status |
|---|---|---|
| M4-01 to M4-05 | URL prefill, status guards, local dates and error rendering were inspected in source; browser/live database behavior was not exercised | NOT RUN |
| M4-06 | Insert body and refresh flow were inspected; no live database write was performed | NOT RUN |
| M4-07 to M4-09 | URL prefill, local date, status guard and disabled controls were inspected in source | NOT RUN |
| M4-10 to M4-12 | Search and CSV logic are implemented and code was lint/build checked; browser CSV behavior was not exercised | NOT RUN |
| M4-13 to M4-17 | URL prefill, status guard, confirmation flow and reload logic were inspected; browser/live database behavior was not exercised | NOT RUN |
| M4-18 to M4-20 | Existing route pages, siteInfo contact rendering and navigation links are present; browser rendering was not executed | NOT RUN |
| M4-21 | Gallery intentionally uses labeled sample placeholders when `GALLERY_IMAGES` is empty; missing real-image fallback was implemented for real image entries | NOT RUN |
| M4-22 | Success Stories are explicitly labeled as fictional samples and link to the public Alumni page | NOT RUN |
| M4-23 to M4-24 | Public Alumni uses `v_alumni`, spinner, empty/error states and an image-failure fallback; live view behavior was not exercised | NOT RUN |
| M4-25 to M4-29 | Medical lookup, status guard and query/insert error handling were inspected; live database behavior was not exercised | NOT RUN |
| M4-30 to M4-31 | Vaccination insert, unknown-animal handling and duplicate-submit guard were inspected; live database behavior was not exercised | NOT RUN |
| M4-32 to M4-34 | Foster RPC, confirmation, duplicate-submit and history lookup behavior were inspected; live database behavior was not exercised | NOT RUN |
| M4-35 | Gallery real-image entries now have a fallback state for image load failure | NOT RUN |

| ID | Page | Input | Expected | Actual | Status |
|---|---|---|---|---|---|
| M4-01 | `Medical.jsx` | Open `/staff/medical?animal=1` | Animal input pre-filled with `1`, `ANM-0001` loaded automatically, medical history shown, and date defaults to local `YYYY-MM-DD`. | | |
| M4-02 | `Medical.jsx` | Open `/staff/medical?animal=ANM-0001` | Animal input pre-filled with `ANM-0001` and animal + medical history loaded automatically. | | |
| M4-03 | `Medical.jsx` | Open `/staff/medical?animal=bad-id` | Shows `"Enter a valid animal ID, like 5 or ANM-0005."` via `ErrorMessage`; no crash. | | |
| M4-04 | `Medical.jsx` | Open `/staff/medical?animal=9999` | Shows `"No animal found with ID ANM-9999."` via `ErrorMessage`. | | |
| M4-05 | `Medical.jsx` | Load an animal with `current_status = 'adopted'` (e.g. `ANM-0006` Moti) or `'deceased'` | Warning banner displayed; date, vet, diagnosis, treatment inputs and Save button are disabled. | | |
| M4-06 | `Medical.jsx` | Load an active animal (`under_treatment`), enter diagnosis, submit | Medical record saved, table refreshes with new row, diagnosis/treatment cleared. | | |
| M4-07 | `Vaccinations.jsx` | Open `/staff/vaccinations?animal=1` | Add-dose Animal ID pre-filled with `1`, `Selected: ANM-0001 ...` shown, and `date_given` defaults to local `YYYY-MM-DD`. | | |
| M4-08 | `Vaccinations.jsx` | Open `/staff/vaccinations?animal=abc` | Shows `"Enter a valid animal ID, like 5 or ANM-0005."` in Add dose form; due list still loads. | | |
| M4-09 | `Vaccinations.jsx` | Enter or pre-fill an `adopted` or `deceased` animal in Add dose form | Warning banner displayed; vaccine select, date input, and Save dose button disabled. | | |
| M4-10 | `Vaccinations.jsx` | Type animal ID (`ANM-0001`), animal name, or vaccine name (`Rabies`) into due-list search box | Due list filters live to matching rows; non-matching term shows `"No due vaccinations match ..."` and disables Download CSV. | | |
| M4-11 | `Vaccinations.jsx` | Due list empty (`due.length === 0`) | Shows `"No vaccinations are due."` and Download CSV button is disabled. | | |
| M4-12 | `Vaccinations.jsx` | Click **Download CSV** with filtered rows (including values containing commas or double quotes) | Downloads `vaccinations-due-<local YYYY-MM-DD>.csv` with only currently shown rows and properly quoted/escaped CSV cells (`""`). | | |
| M4-13 | `Foster.jsx` | Open `/staff/foster?animal=1` | Place-form and Foster-history Animal ID inputs pre-filled with `1`, selected animal shown, history loaded, and `start_date` defaults to local `YYYY-MM-DD`. | | |
| M4-14 | `Foster.jsx` | Open `/staff/foster?animal=xyz` | Shows `"Enter a valid animal ID, like 5 or ANM-0005."`; foster occupancy and open placements still load. | | |
| M4-15 | `Foster.jsx` | Pre-fill or submit an `adopted` or `deceased` animal in Place form | Warning banner shown and Place form controls disabled (or blocked with error message on submit). | | |
| M4-16 | `Foster.jsx` | Click **End placement** on an open placement, then click **Cancel** in `ConfirmDialog` | Dialog closes without calling `end_placement`; placement remains open. | | |
| M4-17 | `Foster.jsx` | Click **End placement**, then click **End placement** in `ConfirmDialog` | `end_placement` runs with `todayLocal()`, placement closes, and occupancy cards refresh. | | |
| M4-18 | `HowToAdopt.jsx` | Open `/how-to-adopt` | Renders 5 adoption steps, `siteInfo` contact/hours, and working links to `/adopt` and `/adoption-status`. | | |
| M4-19 | `HowToFoster.jsx` | Open `/how-to-foster` | Renders eligibility, expectations, capacity note, `siteInfo` contact/hours, and working links to `/become-foster` and `/contact`. | | |
| M4-20 | `RabiesHelpline.jsx` | Open `/rabies-helpline` | Displays emergency doctor notice, plain-language first-aid steps, helpline details from `siteInfo`, and links to `/report` and `/contact`. | | |
| M4-21 | `Gallery.jsx` | Open `/gallery` with `GALLERY_IMAGES = []` | Displays 4 labelled `"Sample"` placeholder tiles and instructions pointing to `public/images/gallery/`. | | |
| M4-22 | `SuccessStories.jsx` | Open `/success-stories` | Displays 3 clearly badged `"Sample"` stories with fictional animal names, no real people, and a link to `/alumni`. | | |
| M4-23 | `Alumni.jsx` | Open `/alumni` with consented rows in `v_alumni` | Displays `Spinner` while loading, then cards with `ANM-xxxx`, name, species/breed, adoption date, placeholder when `photo_url` is null, and no adopter details. | | |
| M4-24 | `Alumni.jsx` | Open `/alumni` when `v_alumni` returns 0 rows or errors | Empty result shows `"No alumni to show yet"`; query failure renders `error.message` via `ErrorMessage`. | | |
| M4-25 | `Medical.jsx` | Enter an active animal ID in the **Find animal** form and submit | `findAnimal` loads heading `ANM-xxxx <name> (<species>, <current_status>)`, medical records table, and the **Add a record** form. | | |
| M4-26 | `Medical.jsx` | Enter an unknown ID in the **Find animal** form and submit | Shows `"No animal found with ID ANM-<id>."` via `ErrorMessage`; medical history and **Add a record** sections are not shown. | | |
| M4-27 | `Medical.jsx` | Load an animal that has 0 medical records | Shows `"No medical records yet."` inside the medical history section instead of a table. | | |
| M4-28 | `Medical.jsx` | Load an active animal, type spaces only (`"   "`) in Diagnosis, and click **Save record** | Shows `"Diagnosis is required."` via `ErrorMessage` and does not insert (note: completely empty Diagnosis is blocked by browser `required` validation first). | | |
| M4-29 | `Medical.jsx` | Trigger a Supabase query or insert error (e.g. DB/RLS/network failure) | Renders the returned `error.message` via `ErrorMessage`; exact wording comes from Supabase and is not hardcoded in `Medical.jsx`. | | |
| M4-30 | `Vaccinations.jsx` | Enter an active animal ID, select a vaccine and `date_given`, and click **Save dose** | Saves dose, shows `"Dose saved for <name or ANM-xxxx>. Next due: <next_due_date>"`, clears Animal ID, and refreshes the due list. | | |
| M4-31 | `Vaccinations.jsx` | Enter an unknown ID in the **Add a dose** form, choose a vaccine, and click **Save dose** | Shows `"No animal found with ID ANM-<id>."` via `ErrorMessage` and does not insert a vaccination record. | | |
| M4-32 | `Foster.jsx` | Enter an active unplaced animal ID, pick a foster home with free space and `start_date`, and click **Place animal** | Calls `place_animal`, shows `"ANM-xxxx placed successfully."`, clears Animal ID, and refreshes foster occupancy cards and current placements. | | |
| M4-33 | `Foster.jsx` | Submit **Place animal** for a full foster home or an already-placed animal | Renders `rpcErr.message` from `place_animal` via `ErrorMessage`; exact message text comes from the database function (not defined in `Foster.jsx`). | | |
| M4-34 | `Foster.jsx` | Search an animal ID in **Foster history of an animal** (both an animal with placements and an animal with none) | Shows table of `Home`, `Start`, `End` (or `Ongoing`), or `"No placements found."` when the animal has 0 placements. | | |
| M4-35 | `Gallery.jsx` | Open `/gallery` with real `{ src, caption }` items in `GALLERY_IMAGES` | Renders responsive `<figure>` image cards with `<img>` and `<figcaption>` (when `caption` is set) instead of the `"Sample"` placeholder tiles. | | |
