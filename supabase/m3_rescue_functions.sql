-- M3: public rescue request functions and photo upload policy
-- Run in the Supabase SQL Editor. Owner: Member 3.

-- 1. Allow the public to upload rescue photos (bucket 'rescue-photos' must exist and be public)
create policy "public can upload rescue photos"
on storage.objects for insert
to anon, authenticated
with check (bucket_id = 'rescue-photos');

-- 2. Public submits a rescue request. Finds or creates the reporter by phone.
create or replace function public.submit_rescue_request(
  p_name text,
  p_phone text,
  p_photo_url text,
  p_location text,
  p_urgency text
) returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reporter_id int;
  v_request_id int;
begin
  insert into reporter (name, phone)
  values (nullif(trim(p_name), ''), p_phone)
  on conflict (phone) do update
    set name = coalesce(excluded.name, reporter.name)
  returning reporter_id into v_reporter_id;

  insert into rescue_requests (reporter_id, photo_url, location, urgency)
  values (v_reporter_id, p_photo_url, trim(p_location), p_urgency)
  returning request_id into v_request_id;

  return v_request_id;
end; $$;

-- 3. Public checks the status of one request by ID (no phone numbers returned).
create or replace function public.get_request_status(p_request_id int)
returns table (request_id int, status text, urgency text, location text, created_at timestamp)
language sql
stable
security definer
set search_path = public
as $$
  select r.request_id, r.status::text, r.urgency::text, r.location::text, r.created_at
  from rescue_requests r
  where r.request_id = p_request_id;
$$;

grant execute on function public.submit_rescue_request(text, text, text, text, text) to anon, authenticated;
grant execute on function public.get_request_status(int) to anon, authenticated;