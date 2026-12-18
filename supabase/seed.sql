INSERT INTO foster_home (name, max_capacity) VALUES
 ('Kadri Shelter Unit', 10), ('Bejai Foster Home', 4), ('Kankanady Home', 2);

INSERT INTO vet (vet_name, vet_phone_no) VALUES
 ('Dr. A. Rao','9845000001'), ('Dr. S. Pinto','9845000002'), ('Dr. M. Shetty','9845000003');

INSERT INTO vaccine (vaccine_name, interval_days) VALUES
 ('Anti-rabies',365), ('DHPPi',365), ('Deworming',90), ('Feline FVRCP',365);

INSERT INTO employee (foster_id, name, role, email) VALUES
 (1,'Admin User','admin','admin@rescue.test'),
 (2,'Staff One','staff','staff1@rescue.test'),
 (3,'Volunteer One','volunteer','vol1@rescue.test');

INSERT INTO reporter (name, phone) VALUES
 ('Reporter A','9000000001'), ('Reporter B','9000000002'), ('Reporter C','9000000003'),
 ('Reporter D','9000000004'), ('Reporter E','9000000005');

INSERT INTO rescue_requests (reporter_id, verified_by, photo_url, location, urgency, status, created_at) VALUES
 (1,2,'https://example.com/r1.jpg','Falnir Road, Mangaluru','high','rescued','2026-11-19 10:00'),
 (2,2,'https://example.com/r2.jpg','Hampankatta','medium','rescued','2025-12-09 09:00'),
 (3,1,'https://example.com/r3.jpg','Kadri Park','critical','rescued','2025-11-27 18:30'),
 (4,1,'https://example.com/r4.jpg','Bejai Church Road','low','rescued','2026-09-24 08:15'),
 (5,2,'https://example.com/r5.jpg','Kankanady Market','high','verified','2026-12-08 11:00'),
 (1,NULL,'https://example.com/r6.jpg','Bendoor Circle','medium','pending','2026-12-09 17:45'),
 (2,1,'https://example.com/r7.jpg','Surathkal Beach Road','high','rescued','2026-10-15 12:10'),
 (3,2,'https://example.com/r8.jpg','Derebail','medium','rescued','2026-08-22 09:40'),
 (4,1,'https://example.com/r9.jpg','Kulur Ferry Road','low','rescued','2026-07-11 15:20'),
 (5,2,'https://example.com/r10.jpg','Vidyagiri','critical','rescued','2026-06-30 18:05');

-- animal_id 1..6 (request_id 1..4 linked; two walk-ins have none)
INSERT INTO animals (request_id, name, sex, species, breed, rescue_date, current_status) VALUES
 (1,'Bruno','M','Dog','Indie','2026-11-20','in_foster'),
 (NULL,'Mitti','F','Cat','Indie','2026-07-20','available'),
 (3,'Kaalu','M','Dog','Indie','2025-11-28','under_treatment'),
 (2,'Rani','F','Dog','Labrador mix','2025-12-10','in_foster'),
 (NULL,'Chotu','M','Cat','Persian mix','2026-10-05','available'),
 (4,'Moti','M','Dog','Indie','2026-09-25','adopted'),
 (7,'Peanut','F','Cat','Indie','2026-10-16','available'),
 (8,'Shadow','M','Dog','German Shepherd mix','2026-08-23','under_treatment'),
 (9,'Nibbles','F','Rabbit','Domestic','2026-07-12','available'),
 (10,'Luna','F','Dog','Indie','2026-07-01','adopted');

INSERT INTO medical_records (animal_id, vet_id, record_date, diagnosis, treatment) VALUES
 (1,1,'2026-11-20','Leg wound','Cleaned, antibiotics 5 days'),
 (1,1,'2026-11-27','Wound follow-up','Healed, dressing removed'),
 (3,2,'2025-11-28','Fractured paw','Splint, rest 3 weeks'),
 (3,2,'2026-12-01','Skin infection','Medicated shampoo'),
 (4,3,'2025-12-10','Malnutrition','Diet plan, vitamins'),
 (2,3,'2026-07-21','Fleas','Anti-flea treatment'),
 (7,1,'2026-10-17','Dehydration','Fluids and monitored feeding'),
 (8,2,'2026-08-24','Ear infection','Antibiotics and ear cleaning'),
 (9,3,'2026-07-13','Overgrown nails','Trimmed and diet advice'),
 (10,1,'2026-07-02','Routine examination','Healthy, routine vaccination started');

-- trigger fills next_due_date; some will be overdue or due soon (today is 10 Dec 2026)
INSERT INTO vaccination_records (animal_id, vaccine_id, date_given) VALUES
 (1,1,'2026-11-21'),   -- not due
 (2,3,'2026-08-01'),   -- OVERDUE (due 30 Oct)
 (3,1,'2025-12-01'),   -- OVERDUE (due 1 Dec)
 (4,2,'2025-12-14'),   -- DUE SOON (due 14 Dec)
 (5,4,'2026-10-10'),   -- not due
 (7,4,'2026-10-20'),
 (8,1,'2026-11-05'),
 (9,3,'2026-11-20'),
 (10,1,'2026-07-05');

INSERT INTO foster_history (animal_id, foster_id, start_date, end_date) VALUES
 (1,2,'2026-11-25',NULL),
 (4,1,'2025-12-20',NULL),
 (6,3,'2026-10-01','2026-11-10'),   -- ended placement (Moti, adopted)
 (7,1,'2026-10-18','2026-11-15'),
 (8,2,'2026-08-25',NULL),
 (10,3,'2026-07-10','2026-09-05');

INSERT INTO adopter (name, phone) VALUES
 ('Adopter A','9111111111'), ('Adopter B','9111111112'), ('Adopter C','9111111113'),
 ('Adopter D','9111111114');

INSERT INTO adoption_requests (adopter_id, animal_id, reviewed_by, status) VALUES
 (1,6,1,'approved'),   -- Moti
 (2,2,NULL,'pending'), -- Mitti
 (3,5,NULL,'pending'), -- Chotu
 (4,10,1,'approved');  -- Luna

INSERT INTO adoption (adoption_req_id, adoption_date, follow_up_date) VALUES
 (1,'2026-11-10','2026-12-10'),
 (4,'2026-09-10','2026-10-10');