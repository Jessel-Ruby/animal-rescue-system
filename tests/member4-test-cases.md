# Member 4 Test Cases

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
