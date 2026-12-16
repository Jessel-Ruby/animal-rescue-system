
-- supabase/seed_new.sql
-- Run after seed.sql and new_features.sql.

-- ============================================
-- 1. Refresh vaccination dates
-- Existing trigger recalculates next_due_date
-- ============================================

UPDATE vaccination_records
SET date_given = current_date - 400
WHERE vaccination_id = 3; -- Anti-rabies: overdue

UPDATE vaccination_records
SET date_given = current_date - 120
WHERE vaccination_id = 2; -- Deworming: overdue

UPDATE vaccination_records
SET date_given = current_date - 362
WHERE vaccination_id = 4; -- DHPPi: due soon

UPDATE vaccination_records
SET date_given = current_date - 25
WHERE vaccination_id = 1; -- Not due

UPDATE vaccination_records
SET date_given = current_date - 60
WHERE vaccination_id = 5; -- Not due


-- ============================================
-- 2. Recent rescue requests
-- ============================================

UPDATE rescue_requests
SET created_at = now() - interval '2 days'
WHERE request_id = 5;

UPDATE rescue_requests
SET created_at = now() - interval '1 day'
WHERE request_id = 6;


-- ============================================
-- 3. Moti: adopted, follow-up overdue
-- ============================================

UPDATE animals
SET rescue_date = current_date - 60
WHERE animal_id = 6;

UPDATE adoption
SET adoption_date = current_date - 37,
    follow_up_date = current_date - 7,
    alumni_consent = true
WHERE adoption_id = 1;


-- ============================================
-- 4. Sample signup requests
-- ============================================

INSERT INTO signup_requests
    (kind, name, phone, email, message, status)
VALUES
    (
        'volunteer',
        'Sample Volunteer',
        '9333333301',
        'sample.volunteer@example.com',
        'Weekends only',
        'pending'
    ),
    (
        'foster_parent',
        'Sample Fosterer',
        '9333333302',
        'sample.fosterer@example.com',
        'Can host 1 cat',
        'contacted'
    );


-- ============================================
-- 5. Sample sponsorships
-- ============================================

INSERT INTO sponsorships
    (animal_id, sponsor_name, sponsor_phone,
     amount_inr, frequency, status)
VALUES
    (1, 'Sponsor A', '9444444401', 500, 'one_time', 'confirmed'),
    (3, 'Sponsor B', '9444444402', 1000, 'monthly', 'pledged'),
    (1, 'Sponsor C', '9444444403', 250, 'one_time', 'pledged');


-- ============================================
-- 6. Sample foster-home messages
-- ============================================

-- Admin sends a message from Foster Home 1 to Foster Home 2.
INSERT INTO messages
    (from_foster_id, to_foster_id, sent_by, animal_id, body)
SELECT
    1, 2, emp_id, 1,
    'Please send a weekly update on Bruno.'
FROM employee
WHERE email = 'admin@rescue.test';


-- Foster account sends a message from Foster Home 2 to Foster Home 1.
INSERT INTO messages
    (from_foster_id, to_foster_id, sent_by, animal_id, body)
SELECT
    2, 1, emp_id, 1,
    'Bruno is eating well and the wound is healing.'
FROM employee
WHERE email = 'foster1@rescue.test';
