-- 1. Submit a public rescue request
CREATE OR REPLACE FUNCTION submit_rescue_request(
  p_name text,
  p_phone text,
  p_photo_url text,
  p_location text,
  p_urgency text
)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reporter int;
  v_req int;
BEGIN
  IF p_phone !~ '^[0-9]{10}$' THEN
    RAISE EXCEPTION 'Phone must be exactly 10 digits';
  END IF;

  IF coalesce(trim(p_location),'') = '' THEN
    RAISE EXCEPTION 'Location is required';
  END IF;

  IF coalesce(trim(p_photo_url),'') = '' THEN
    RAISE EXCEPTION 'Photo is required';
  END IF;

  INSERT INTO reporter (name, phone)
  VALUES (nullif(trim(p_name),''), p_phone)
  ON CONFLICT (phone)
  DO UPDATE SET name = coalesce(reporter.name, EXCLUDED.name)
  RETURNING reporter_id INTO v_reporter;

  INSERT INTO rescue_requests (
    reporter_id, photo_url, location, urgency
  )
  VALUES (
    v_reporter, p_photo_url, trim(p_location), p_urgency
  )
  RETURNING request_id INTO v_req;

  RETURN v_req;
END;
$$;


-- 2. Check the status of a rescue request
CREATE OR REPLACE FUNCTION get_request_status(p_request_id int)
RETURNS TABLE (
  request_id int,
  status text,
  urgency text,
  location text,
  created_at timestamp
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    r.request_id,
    r.status::text,
    r.urgency::text,
    r.location::text,
    r.created_at
  FROM rescue_requests r
  WHERE r.request_id = p_request_id;
$$;


-- 3. Submit a public adoption request
CREATE OR REPLACE FUNCTION submit_adoption_request(
  p_name text,
  p_phone text,
  p_animal_id int
)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_adopter int;
  v_req int;
BEGIN
  IF p_phone !~ '^[0-9]{10}$' THEN
    RAISE EXCEPTION 'Phone must be exactly 10 digits';
  END IF;

  IF coalesce(trim(p_name),'') = '' THEN
    RAISE EXCEPTION 'Name is required';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM v_available_animals
    WHERE animal_id = p_animal_id
  ) THEN
    RAISE EXCEPTION 'This animal is not available for adoption';
  END IF;

  INSERT INTO adopter (name, phone)
  VALUES (trim(p_name), p_phone)
  ON CONFLICT (phone)
  DO UPDATE SET name = coalesce(adopter.name, EXCLUDED.name)
  RETURNING adopter_id INTO v_adopter;

  BEGIN
    INSERT INTO adoption_requests (adopter_id, animal_id)
    VALUES (v_adopter, p_animal_id)
    RETURNING adoption_req_id INTO v_req;

  EXCEPTION WHEN unique_violation THEN
    RAISE EXCEPTION 'You have already applied for this animal';
  END;

  RETURN v_req;
END;
$$;


-- Allow public and authenticated users to call these functions
GRANT EXECUTE ON FUNCTION
  submit_rescue_request(text,text,text,text,text)
TO anon, authenticated;

GRANT EXECUTE ON FUNCTION
  get_request_status(int)
TO anon, authenticated;

GRANT EXECUTE ON FUNCTION
  submit_adoption_request(text,text,int)
TO anon, authenticated;