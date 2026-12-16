# Relational Schema

The ER model is converted into the following **16 relational tables**. Primary keys (PK) uniquely identify each record, while foreign keys (FK) establish relationships between tables and maintain referential integrity.

## Tables

1. **foster_home** (**foster_id**, name, max_capacity, current_count)

2. **employee** (**emp_id**, foster_id → foster_home, name, role, email)

3. **vet** (**vet_id**, vet_name, vet_phone_no)

4. **reporter** (**reporter_id**, name, phone)

5. **rescue_requests** (**request_id**, reporter_id → reporter, verified_by → employee, photo_url, location, urgency, status, created_at)

6. **animals** (**animal_id**, request_id → rescue_requests [UNIQUE], name, sex, species, breed, rescue_date, current_status, photo_url)

7. **medical_records** (**record_id**, animal_id → animals, vet_id → vet, record_date, diagnosis, treatment)

8. **vaccine** (**vaccine_id**, vaccine_name, interval_days)

9. **vaccination_records** (**vaccination_id**, animal_id → animals, vaccine_id → vaccine, date_given, next_due_date)

10. **foster_history** (**placement_id**, animal_id → animals, foster_id → foster_home, start_date, end_date)

11. **adopter** (**adopter_id**, name, phone)

12. **adoption_requests** (**adoption_req_id**, adopter_id → adopter, animal_id → animals, reviewed_by → employee, status)

13. **adoption** (**adoption_id**, adoption_req_id → adoption_requests [UNIQUE], adoption_date, follow_up_date, alumni_consent)

14. **signup_requests** (**signup_id**, kind, name, phone, email, message, status, reviewed_by → employee, created_at)

15. **sponsorships** (**sponsorship_id**, animal_id → animals, sponsor_name, sponsor_phone, amount_inr, frequency, status, confirmed_by → employee, created_at)

16. **messages** (**message_id**, from_foster_id → foster_home, to_foster_id → foster_home, sent_by → employee, animal_id → animals, body, created_at, read_at)

## Mapping of ER Relationships to Relational Tables

1. Each entity in the ER model is converted into a separate relational table.
2. In a one-to-many (1:N) relationship, the primary key of the one-side table is included as a foreign key in the many-side table.
3. In a one-to-zero-or-one (1:0..1) relationship, a foreign key with a UNIQUE constraint is used to prevent multiple linked records. For example, `animals.request_id` and `adoption.adoption_req_id` are unique foreign keys.
4. Many-to-many (M:N) relationships are represented through separate relationship tables. In this design, `foster_history`, `vaccination_records`, and `adoption_requests` store relationship records.
5. The `signup_requests.reviewed_by` attribute references the employee who reviews a registration request.
6. The `sponsorships` table links sponsorship records to animals and optionally records the employee who confirms a sponsorship.
7. The `messages` table links two foster homes through `from_foster_id` and `to_foster_id`. It also records the employee who sent the message and may link the message to an animal.

## Additional Schema Details

- The `employee.role` attribute supports the roles `admin`, `staff`, `volunteer`, and `foster`.
- The `adoption.alumni_consent` attribute stores whether permission has been given to display an adopted animal in the public alumni section.
- The `messages` table uses two foreign keys referencing `foster_home`, representing the sending and receiving foster homes.
- The `signup_requests` and `sponsorships` tables support public submissions while restricting direct anonymous access to their underlying records.

## Key

- **Bold attributes** represent Primary Keys (PK).
- `→` indicates a Foreign Key (FK) reference.
- `[UNIQUE]` indicates that duplicate references are not allowed.