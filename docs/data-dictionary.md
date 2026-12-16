# Data Dictionary

The data dictionary describes the columns, data types, constraints and meanings of all 16 tables in the Animal Rescue and Foster Home Management System.

## 1. foster_home

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| foster_id | INT | Primary Key, Identity | Unique foster home ID |
| name | VARCHAR(100) | NOT NULL | Name of the foster home |
| max_capacity | INT | NOT NULL, CHECK > 0 | Maximum animals the home can accommodate |
| current_count | INT | NOT NULL, DEFAULT 0, CHECK | Current number of animals placed |

## 2. employee

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| emp_id | INT | Primary Key, Identity | Unique employee ID |
| foster_id | INT | Foreign Key, ON DELETE SET NULL | Foster home associated with the employee |
| name | VARCHAR(100) | NOT NULL | Employee name |
| role | VARCHAR(20) | NOT NULL, CHECK | Employee role: admin, staff, volunteer or foster |
| email | VARCHAR(120) | UNIQUE | Employee email address |

## 3. vet

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| vet_id | INT | Primary Key, Identity | Unique veterinarian ID |
| vet_name | VARCHAR(100) | NOT NULL | Veterinarian name |
| vet_phone_no | VARCHAR(15) | — | Veterinarian contact number |

## 4. reporter

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| reporter_id | INT | Primary Key, Identity | Unique reporter ID |
| name | VARCHAR(100) | — | Name of the person reporting |
| phone | VARCHAR(15) | NOT NULL, UNIQUE | Reporter's phone number |

## 5. rescue_requests

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| request_id | INT | Primary Key, Identity | Unique rescue request ID |
| reporter_id | INT | Foreign Key, ON DELETE SET NULL | Person who submitted the request |
| verified_by | INT | Foreign Key, ON DELETE SET NULL | Employee who verified the request |
| photo_url | TEXT | NOT NULL | Link to the animal photograph |
| location | VARCHAR(200) | NOT NULL | Location where the animal was found |
| urgency | VARCHAR(10) | NOT NULL, CHECK | Request urgency: low, medium, high or critical |
| status | VARCHAR(15) | NOT NULL, DEFAULT, CHECK | Request status: pending, verified, rejected or rescued |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Date and time the request was created |

## 6. animals

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| animal_id | INT | Primary Key, Identity | Unique animal ID |
| request_id | INT | UNIQUE, Foreign Key, ON DELETE SET NULL | Original rescue request associated with the animal |
| name | VARCHAR(50) | — | Animal name |
| sex | CHAR(1) | CHECK | Animal sex: M, F or U |
| species | VARCHAR(30) | NOT NULL | Animal species |
| breed | VARCHAR(50) | — | Animal breed |
| rescue_date | DATE | NOT NULL, DEFAULT CURRENT_DATE | Date the animal was rescued |
| current_status | VARCHAR(20) | NOT NULL, DEFAULT, CHECK | Current status of the animal |
| photo_url | TEXT | — | Link to the animal photograph |

## 7. medical_records

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| record_id | INT | Primary Key, Identity | Unique medical record ID |
| animal_id | INT | NOT NULL, Foreign Key, ON DELETE CASCADE | Animal receiving treatment |
| vet_id | INT | Foreign Key, ON DELETE SET NULL | Veterinarian responsible for treatment |
| record_date | DATE | NOT NULL, DEFAULT CURRENT_DATE | Date of medical treatment |
| diagnosis | TEXT | NOT NULL | Medical condition diagnosed |
| treatment | TEXT | — | Treatment provided |

## 8. vaccine

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| vaccine_id | INT | Primary Key, Identity | Unique vaccine ID |
| vaccine_name | VARCHAR(60) | NOT NULL, UNIQUE | Name of the vaccine |
| interval_days | INT | NOT NULL, CHECK > 0 | Number of days between doses |

## 9. vaccination_records

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| vaccination_id | INT | Primary Key, Identity | Unique vaccination record ID |
| animal_id | INT | NOT NULL, Foreign Key, ON DELETE CASCADE | Animal receiving the vaccine |
| vaccine_id | INT | NOT NULL, Foreign Key, ON DELETE RESTRICT | Vaccine administered |
| date_given | DATE | NOT NULL | Date the vaccine was administered |
| next_due_date | DATE | CHECK | Calculated date for the next dose |

## 10. foster_history

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| placement_id | INT | Primary Key, Identity | Unique foster placement ID |
| animal_id | INT | NOT NULL, Foreign Key, ON DELETE CASCADE | Animal placed in foster care |
| foster_id | INT | NOT NULL, Foreign Key, ON DELETE RESTRICT | Foster home receiving the animal |
| start_date | DATE | NOT NULL, DEFAULT CURRENT_DATE | Date the placement started |
| end_date | DATE | CHECK | Date the placement ended; NULL means ongoing |

## 11. adopter

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| adopter_id | INT | Primary Key, Identity | Unique adopter ID |
| name | VARCHAR(100) | NOT NULL | Name of the adopter |
| phone | VARCHAR(15) | NOT NULL, UNIQUE | Adopter's phone number |

## 12. adoption_requests

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| adoption_req_id | INT | Primary Key, Identity | Unique adoption request ID |
| adopter_id | INT | NOT NULL, Foreign Key, ON DELETE CASCADE | Person applying for adoption |
| animal_id | INT | NOT NULL, Foreign Key, ON DELETE CASCADE | Animal requested for adoption |
| reviewed_by | INT | Foreign Key, ON DELETE SET NULL | Employee reviewing the application |
| status | VARCHAR(10) | NOT NULL, DEFAULT, CHECK | Application status: pending, approved or rejected |

**Additional constraint:** UNIQUE(adopter_id, animal_id) prevents the same adopter from submitting duplicate requests for the same animal.

## 13. adoption

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| adoption_id | INT | Primary Key, Identity | Unique completed adoption ID |
| adoption_req_id | INT | NOT NULL, UNIQUE, Foreign Key, ON DELETE RESTRICT | Approved adoption request |
| adoption_date | DATE | NOT NULL, DEFAULT CURRENT_DATE | Date the adoption was completed |
| follow_up_date | DATE | CHECK | Scheduled follow-up date |
| alumni_consent | BOOLEAN | NOT NULL, DEFAULT FALSE | Indicates whether the adopted animal can be displayed in the public alumni section |

## 14. signup_requests

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| signup_id | Verify from SQL | Primary Key, Identity | Unique signup request ID |
| kind | Verify from SQL | NOT NULL, CHECK | Type of enquiry: volunteer or foster_parent |
| name | Verify from SQL | NOT NULL | Name of the applicant |
| phone | Verify from SQL | NOT NULL | Applicant's phone number |
| email | Verify from SQL | — | Applicant's email address |
| message | Verify from SQL | — | Additional information provided by the applicant |
| status | Verify from SQL | NOT NULL, DEFAULT, CHECK | Request status: pending, contacted, approved or rejected |
| reviewed_by | Verify from SQL | Foreign Key, ON DELETE SET NULL | Employee who reviewed the signup request |
| created_at | Verify from SQL | NOT NULL, DEFAULT NOW() | Date and time the signup request was created |

## 15. sponsorships

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| sponsorship_id | Verify from SQL | Primary Key, Identity | Unique sponsorship record ID |
| animal_id | Verify from SQL | Foreign Key | Animal receiving sponsorship |
| sponsor_name | Verify from SQL | NOT NULL | Name of the sponsor |
| sponsor_phone | Verify from SQL | NOT NULL | Sponsor's contact number |
| amount_inr | Verify from SQL | NOT NULL, CHECK > 0 | Sponsorship amount in Indian rupees |
| frequency | Verify from SQL | NOT NULL, CHECK | Sponsorship frequency: one_time or monthly |
| status | Verify from SQL | NOT NULL, DEFAULT, CHECK | Sponsorship status: pledged, confirmed or cancelled |
| confirmed_by | Verify from SQL | Foreign Key, ON DELETE SET NULL | Employee who confirmed the sponsorship |
| created_at | Verify from SQL | NOT NULL, DEFAULT NOW() | Date and time the sponsorship was created |

## 16. messages

| Column | Data Type | Constraints | Meaning |
|---|---|---|---|
| message_id | Verify from SQL | Primary Key, Identity | Unique message ID |
| from_foster_id | Verify from SQL | NOT NULL, Foreign Key | Foster home from which the message is sent |
| to_foster_id | Verify from SQL | NOT NULL, Foreign Key | Foster home receiving the message |
| sent_by | Verify from SQL | NOT NULL, Foreign Key | Employee who sent the message |
| animal_id | Verify from SQL | Foreign Key, NULL allowed | Animal associated with the message, if any |
| body | Verify from SQL | NOT NULL | Message content |
| created_at | Verify from SQL | NOT NULL, DEFAULT NOW() | Date and time the message was sent |
| read_at | Verify from SQL | NULL allowed | Date and time the message was marked as read |

## Important Notes

1. Identity columns automatically generate unique IDs.
2. Primary keys uniquely identify records.
3. Foreign keys maintain relationships between tables and prevent invalid references.
4. CHECK constraints restrict values to valid conditions.
5. UNIQUE constraints prevent duplicate values.
6. ON DELETE CASCADE removes dependent records when the referenced record is deleted.
7. ON DELETE SET NULL preserves the dependent record while clearing its reference.
8. ON DELETE RESTRICT prevents deletion when dependent records exist.
9. DEFAULT values automatically provide values when none are supplied.
10. The `next_due_date` and `current_count` values are maintained using database triggers.
11. The `foster` employee role is separate from the `admin`, `staff` and `volunteer` roles and has restricted access.
12. Supabase Auth manages login credentials. The application does not store a `password_hash` column in the employee table.
13. The `from_foster_id` and `to_foster_id` columns in `messages` refer to foster-home IDs, while `sent_by` refers to an employee ID.