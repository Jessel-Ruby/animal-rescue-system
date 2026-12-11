
-- =========================================
-- TRIGGER 1: Automatically calculate vaccine due date
-- =========================================

CREATE OR REPLACE FUNCTION set_next_due()
RETURNS TRIGGER AS $$
BEGIN
  SELECT NEW.date_given + v.interval_days
  INTO NEW.next_due_date
  FROM vaccine v
  WHERE v.vaccine_id = NEW.vaccine_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_next_due ON vaccination_records;

CREATE TRIGGER trg_next_due
BEFORE INSERT OR UPDATE OF date_given, vaccine_id
ON vaccination_records
FOR EACH ROW
EXECUTE FUNCTION set_next_due();


-- =========================================
-- TRIGGER 2: Keep foster home occupancy accurate
-- Handles insert, update, transfer and delete
-- =========================================

CREATE OR REPLACE FUNCTION sync_foster_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN

    IF NEW.end_date IS NULL THEN
      UPDATE foster_home
      SET current_count = current_count + 1
      WHERE foster_id = NEW.foster_id;
    END IF;

    RETURN NEW;

  ELSIF TG_OP = 'DELETE' THEN

    IF OLD.end_date IS NULL THEN
      UPDATE foster_home
      SET current_count = current_count - 1
      WHERE foster_id = OLD.foster_id;
    END IF;

    RETURN OLD;

  ELSE

    IF OLD.end_date IS NULL
       AND (NEW.end_date IS NOT NULL
            OR NEW.foster_id IS DISTINCT FROM OLD.foster_id) THEN

      UPDATE foster_home
      SET current_count = current_count - 1
      WHERE foster_id = OLD.foster_id;

    END IF;

    IF NEW.end_date IS NULL
       AND (OLD.end_date IS NOT NULL
            OR NEW.foster_id IS DISTINCT FROM OLD.foster_id) THEN

      UPDATE foster_home
      SET current_count = current_count + 1
      WHERE foster_id = NEW.foster_id;

    END IF;

    RETURN NEW;

  END IF;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_foster_count ON foster_history;

CREATE TRIGGER trg_foster_count
AFTER INSERT OR UPDATE OR DELETE
ON foster_history
FOR EACH ROW
EXECUTE FUNCTION sync_foster_count();


-- =========================================
-- VIEW 1: Vaccinations due within 7 days
-- =========================================

CREATE OR REPLACE VIEW v_vaccinations_due AS
SELECT *,
  CASE
    WHEN next_due_date < CURRENT_DATE THEN 'OVERDUE'
    ELSE 'DUE SOON'
  END AS due_state
FROM (
  SELECT DISTINCT ON (vr.animal_id, vr.vaccine_id)
    a.animal_id,
    a.name,
    v.vaccine_name,
    vr.date_given,
    vr.next_due_date
  FROM vaccination_records vr
  JOIN animals a ON a.animal_id = vr.animal_id
  JOIN vaccine v ON v.vaccine_id = vr.vaccine_id
  WHERE a.current_status NOT IN ('adopted', 'deceased')
  ORDER BY vr.animal_id, vr.vaccine_id, vr.date_given DESC
) latest
WHERE next_due_date <= CURRENT_DATE + 7;


-- =========================================
-- VIEW 2: Foster home occupancy
-- =========================================

CREATE OR REPLACE VIEW v_foster_occupancy AS
SELECT
  foster_id,
  name,
  max_capacity,
  current_count,
  max_capacity - current_count AS free_spaces,
  ROUND(100.0 * current_count / max_capacity, 1) AS pct_full
FROM foster_home;


-- =========================================
-- VIEW 3: Available animals
-- =========================================

CREATE OR REPLACE VIEW v_available_animals AS
SELECT a.*
FROM animals a
WHERE a.current_status IN ('available', 'in_foster')
  AND NOT EXISTS (
    SELECT 1
    FROM adoption_requests r
    WHERE r.animal_id = a.animal_id
      AND r.status = 'approved'
  );


-- =========================================
-- VIEW 4: Animal summary
-- =========================================

CREATE OR REPLACE VIEW v_animal_summary AS
SELECT
  a.animal_id,
  a.name,
  a.species,
  a.current_status,
  (SELECT COUNT(*) FROM medical_records m
   WHERE m.animal_id = a.animal_id) AS treatments,
  (SELECT COUNT(*) FROM vaccination_records v
   WHERE v.animal_id = a.animal_id) AS doses,
  (SELECT fh.name
   FROM foster_history h
   JOIN foster_home fh ON fh.foster_id = h.foster_id
   WHERE h.animal_id = a.animal_id
     AND h.end_date IS NULL) AS current_home,
  CURRENT_DATE - a.rescue_date AS days_in_care
FROM animals a;
