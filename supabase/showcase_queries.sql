-- 1. JOIN: Medical history of animal 1
SELECT a.animal_id, a.name, m.record_date, m.diagnosis, m.treatment, v.vet_name
FROM animals a
JOIN medical_records m ON m.animal_id = a.animal_id
LEFT JOIN vet v ON v.vet_id = m.vet_id
WHERE a.animal_id = 1
ORDER BY m.record_date;


-- 2. LEFT JOIN: All animals and their current foster homes
SELECT a.animal_id, a.name, fh.name AS foster_home
FROM animals a
LEFT JOIN foster_history h ON h.animal_id = a.animal_id AND h.end_date IS NULL
LEFT JOIN foster_home fh ON fh.foster_id = h.foster_id
ORDER BY a.animal_id;


-- 3. GROUP BY: Count animals by species and status
SELECT species, current_status, COUNT(*) AS total
FROM animals
GROUP BY species, current_status
ORDER BY species, current_status;


-- 4. HAVING: Vets who treated at least two different animals
SELECT v.vet_name, COUNT(DISTINCT m.animal_id) AS animals_treated
FROM vet v
JOIN medical_records m ON m.vet_id = v.vet_id
GROUP BY v.vet_name
HAVING COUNT(DISTINCT m.animal_id) >= 2;


-- 5. Subquery: Animals never vaccinated
SELECT animal_id, name
FROM animals
WHERE animal_id NOT IN (
    SELECT animal_id FROM vaccination_records
);


-- 6. Correlated subquery: Most recent treatment for each animal
SELECT a.animal_id, a.name, m.record_date, m.diagnosis
FROM animals a
JOIN medical_records m ON m.animal_id = a.animal_id
WHERE m.record_date = (
    SELECT MAX(m2.record_date)
    FROM medical_records m2
    WHERE m2.animal_id = a.animal_id
);


-- 7. EXISTS: Animals with pending adoption requests
SELECT a.animal_id, a.name
FROM animals a
WHERE EXISTS (
    SELECT 1
    FROM adoption_requests r
    WHERE r.animal_id = a.animal_id
      AND r.status = 'pending'
);


-- 8. VIEW: Vaccinations due or overdue
SELECT *
FROM v_vaccinations_due
ORDER BY next_due_date;


-- 9. Date arithmetic: average days from rescue to adoption   (expect 46.0: Moti, 25 Sep -> 10 Nov)
SELECT ROUND(AVG(ad.adoption_date - a.rescue_date), 1) AS avg_days_to_adoption
FROM adoption ad
JOIN adoption_requests r ON r.adoption_req_id = ad.adoption_req_id
JOIN animals a ON a.animal_id = r.animal_id;

-- 10. Trigger in action: next_due_date is filled automatically
BEGIN;
INSERT INTO vaccination_records (animal_id, vaccine_id, date_given) VALUES (3, 3, '2026-12-10');
SELECT animal_id, date_given, next_due_date          -- expect 2027-03-10 (+90 days)
FROM vaccination_records ORDER BY vaccination_id DESC LIMIT 1;
ROLLBACK;

-- 11. Constraint violation: over-filling a foster home is refused
BEGIN;
SELECT place_animal(5, 3);
SELECT place_animal(2, 3);
SELECT place_animal(3, 3);      -- FAILS: Foster home is full (2 of 2)
-- then run ROLLBACK; on its own

-- 12. UPDATE: verify a pending request
BEGIN;
UPDATE rescue_requests SET status = 'verified', verified_by = 1
WHERE request_id = 6 RETURNING request_id, status, verified_by;
ROLLBACK;

-- 13a. DELETE with CASCADE: an animal's care records go with it
BEGIN;
DELETE FROM animals WHERE animal_id = 3;     -- Kaalu
SELECT COUNT(*) FROM medical_records WHERE animal_id = 3;       -- 0
SELECT COUNT(*) FROM vaccination_records WHERE animal_id = 3;   -- 0
ROLLBACK;

-- 13b. DELETE blocked by RESTRICT: cannot delete an adopted animal
--      (animal 6 -> adoption_requests CASCADE -> adoption RESTRICT)
DELETE FROM animals WHERE animal_id = 6;     -- FAILS: foreign key violation on adoption

-- 14. Transaction: approve an adoption as one unit of work
BEGIN;
SELECT set_config('request.jwt.claims', '{"email":"admin@rescue.test"}', true);
SELECT approve_adoption(2);                  -- Mitti
SELECT animal_id, current_status FROM animals WHERE animal_id = 2;   -- adopted
SELECT adoption_req_id, status FROM adoption_requests ORDER BY 1;
ROLLBACK;

-- 15. Aggregate over time: rescue requests per urgency this month   (expect high 1, medium 1 for Dec 2026)
SELECT urgency, COUNT(*) AS total
FROM rescue_requests
WHERE created_at >= date_trunc('month', CURRENT_DATE)
GROUP BY urgency ORDER BY total DESC;


-- 16. Performance check: adoption requests with status and animal lookup
-- Run on the safe sample database to inspect index usage.
EXPLAIN ANALYZE
SELECT ar.adoption_req_id, ar.status, ar.animal_id, a.name
FROM adoption_requests ar
JOIN animals a ON a.animal_id = ar.animal_id
WHERE ar.status = 'pending';