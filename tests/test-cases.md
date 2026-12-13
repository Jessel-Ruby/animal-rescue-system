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

- **Input:** Name: Test Adopter, Phone: 9222222222, Animal: Mitti
- **Expected:** You have already applied for this animal.
- **Actual:** Not yet recorded.
- **Status:** NOT CONFIRMED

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