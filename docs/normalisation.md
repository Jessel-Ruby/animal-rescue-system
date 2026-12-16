# Database Normalisation

Normalisation is the process of organising data into related tables to reduce data redundancy, prevent insertion, update and deletion anomalies, and maintain data consistency.

The Animal Rescue and Foster Home Management System follows the principles of First Normal Form (1NF), Second Normal Form (2NF) and Third Normal Form (3NF).

## 1. First Normal Form (1NF)

A table is in First Normal Form when:
- Each column contains atomic (single) values.
- Each row can be uniquely identified.
- There are no repeating groups or multiple values stored in one column.

**Application in our project:**

- Each animal has a separate record in the `animals` table.
- Every vaccination dose is stored as a separate row in `vaccination_records`.
- Each foster placement is stored as a separate row in `foster_history`.
- Medical treatments are stored as individual records in `medical_records`.
- Each volunteer or foster-parent application is stored as a separate row in `signup_requests`.
- Each sponsorship pledge is stored as a separate row in `sponsorships`.
- Each message exchanged between foster homes is stored as an individual row in `messages`.

Therefore, the tables store individual values rather than multiple records in a single field.

## 2. Second Normal Form (2NF)

A table is in Second Normal Form when:
- It is already in 1NF.
- Every non-key attribute depends on the whole candidate key.
- There are no partial dependencies.

**Application in our project:**

- Every table has a single-column primary key.
- Non-key attributes depend on the primary key of their respective table.
- The UNIQUE constraint on `(adopter_id, animal_id)` in `adoption_requests` prevents duplicate applications by the same adopter for the same animal.
- The new tables use their own identity-generated primary keys (`signup_id`, `sponsorship_id` and `message_id`).

Therefore, the design avoids partial dependencies.

## 3. Third Normal Form (3NF)

A table is in Third Normal Form when:
- It is already in 2NF.
- Non-key attributes depend only on the key, not on other non-key attributes.
- There are no transitive dependencies.

**Application in our project:**

- Vaccine details such as `vaccine_name` and `interval_days` are stored in the `vaccine` table instead of being repeated in every vaccination record.
- Reporter details are stored separately in the `reporter` table.
- Foster home details are stored separately in the `foster_home` table.
- Adopter details are stored separately in the `adopter` table.
- Volunteer and foster-parent application details are stored in `signup_requests`, separately from employee records.
- Sponsorship information is stored in `sponsorships`, while animal details remain in the `animals` table.
- Messages are stored in `messages`, with foreign keys referring to the sending and receiving foster homes and the employee who sent the message.

The `messages` table does not store a separate sender-role attribute. The employee's role is maintained in the `employee` table and can be obtained through its relationship with `sent_by`. This avoids unnecessarily duplicating role information.

Other tables refer to related records using foreign keys.

This reduces duplication and makes updating information easier.

## 4. Derived Attributes and Their Maintenance

Some attributes are maintained in the database to simplify operations and improve efficiency.

| Attribute | How it is derived | How consistency is maintained |
|---|---|---|
| `vaccination_records.next_due_date` | `date_given` + vaccine `interval_days` | `trg_next_due` trigger |
| `foster_home.current_count` | Number of active foster placements | `trg_foster_count` trigger |
| `animals.current_status` | Reflects the animal's rescue, foster and adoption lifecycle | Staff functions such as `place_animal`, `end_placement` and `approve_adoption` |

### Why are these attributes maintained?

- `next_due_date` makes it easier to identify upcoming and overdue vaccinations.
- `current_count` allows the system to check foster home capacity quickly.
- `current_status` makes it easier to filter and display animals according to their current condition.

Although these values can be derived or partly inferred from other records, maintaining them simplifies queries and operational decisions.

Triggers and database functions help keep these values consistent and reduce the risk of update anomalies.

## 5. Conclusion

The database follows 1NF, 2NF and 3NF principles by storing atomic values, avoiding partial dependencies and reducing transitive dependencies.

The use of primary keys, foreign keys, UNIQUE constraints, CHECK constraints, triggers and database functions further improves data integrity and consistency.