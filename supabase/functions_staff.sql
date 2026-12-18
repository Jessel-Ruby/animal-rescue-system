-- 1. Place an animal in a foster home (Member 4)
CREATE OR REPLACE FUNCTION place_animal(
  p_animal_id int, p_foster_id int, p_start_date date DEFAULT CURRENT_DATE
) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_status text; v_max int; v_cnt int; v_id int;
BEGIN
  IF NOT is_staff() THEN RAISE EXCEPTION 'Not authorised'; END IF;
  SELECT current_status INTO v_status FROM animals WHERE animal_id = p_animal_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Animal % does not exist', p_animal_id; END IF;
  IF v_status IN ('adopted','deceased') THEN
    RAISE EXCEPTION 'Animal is % and cannot be placed', v_status;
  END IF;
  IF EXISTS (SELECT 1 FROM foster_history WHERE animal_id = p_animal_id AND end_date IS NULL) THEN
    RAISE EXCEPTION 'Animal already has an open placement. End it first';
  END IF;

  -- lock the home row so two staff cannot take the last space together
  SELECT max_capacity, current_count INTO v_max, v_cnt
  FROM foster_home WHERE foster_id = p_foster_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Foster home % does not exist', p_foster_id; END IF;
  IF v_cnt >= v_max THEN RAISE EXCEPTION 'Foster home is full (% of %)', v_cnt, v_max; END IF;

  INSERT INTO foster_history (animal_id, foster_id, start_date)   -- trigger: count + 1
  VALUES (p_animal_id, p_foster_id, p_start_date) RETURNING placement_id INTO v_id;
  UPDATE animals SET current_status = 'in_foster' WHERE animal_id = p_animal_id;
  RETURN v_id;
END; $$;

-- 2. End a placement (Member 4). The animal goes back to 'available'
CREATE OR REPLACE FUNCTION end_placement(p_placement_id int, p_end_date date DEFAULT CURRENT_DATE)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_animal int;
BEGIN
  IF NOT is_staff() THEN RAISE EXCEPTION 'Not authorised'; END IF;
  UPDATE foster_history SET end_date = p_end_date
  WHERE placement_id = p_placement_id AND end_date IS NULL   -- trigger: count - 1
  RETURNING animal_id INTO v_animal;
  IF v_animal IS NULL THEN RAISE EXCEPTION 'No open placement with id %', p_placement_id; END IF;
  UPDATE animals SET current_status = 'available'
  WHERE animal_id = v_animal AND current_status = 'in_foster';
END; $$;

-- 3. Approve an adoption request (Member 5). Four tables change together
CREATE OR REPLACE FUNCTION approve_adoption(p_adoption_req_id int)
RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_emp int; v_animal int; v_status text; v_astatus text; v_adoption int;
BEGIN
  SELECT emp_id INTO v_emp
  FROM employee
  WHERE email = auth.jwt() ->> 'email'
    AND role IN ('admin','staff');
  IF v_emp IS NULL THEN RAISE EXCEPTION 'Only logged-in staff can approve adoptions'; END IF;

  SELECT animal_id, status INTO v_animal, v_status
  FROM adoption_requests WHERE adoption_req_id = p_adoption_req_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Adoption request % does not exist', p_adoption_req_id; END IF;
  IF v_status <> 'pending' THEN RAISE EXCEPTION 'Request is already %', v_status; END IF;

  SELECT current_status INTO v_astatus FROM animals WHERE animal_id = v_animal FOR UPDATE;
  IF v_astatus IN ('adopted','deceased') THEN
    RAISE EXCEPTION 'Animal is %, cannot be adopted', v_astatus;
  END IF;

  UPDATE adoption_requests SET status = 'approved', reviewed_by = v_emp
  WHERE adoption_req_id = p_adoption_req_id;

  INSERT INTO adoption (adoption_req_id, adoption_date, follow_up_date)
  VALUES (p_adoption_req_id, CURRENT_DATE, CURRENT_DATE + 30)
  RETURNING adoption_id INTO v_adoption;

  UPDATE foster_history SET end_date = CURRENT_DATE            -- trigger: count - 1
  WHERE animal_id = v_animal AND end_date IS NULL;

  UPDATE animals SET current_status = 'adopted' WHERE animal_id = v_animal;

  UPDATE adoption_requests SET status = 'rejected', reviewed_by = v_emp
  WHERE animal_id = v_animal AND status = 'pending' AND adoption_req_id <> p_adoption_req_id;

  RETURN v_adoption;
END; $$;

-- Staff only: remove the default public access, then grant to logged-in users
REVOKE ALL ON FUNCTION place_animal(int,int,date), end_placement(int,date), approve_adoption(int)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION place_animal(int,int,date), end_placement(int,date), approve_adoption(int)
  TO authenticated;