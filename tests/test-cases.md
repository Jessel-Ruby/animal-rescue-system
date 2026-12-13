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