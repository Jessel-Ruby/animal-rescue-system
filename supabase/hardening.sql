
-- supabase/hardening.sql
-- Run after rls.sql and storage.sql. No tables or columns change.

-- 1. Who counts as staff: a logged-in user whose email matches an employee row
--    with a staff role. Foster accounts (added later) are NOT staff.
create or replace function is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from employee
    where email = auth.jwt() ->> 'email'
      and role in ('admin','staff','volunteer')
  )
$$;
revoke all on function is_staff() from public, anon;
grant execute on function is_staff() to authenticated;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from employee
    where email = auth.jwt() ->> 'email'
      and role = 'admin'
  )
$$;
revoke all on function is_admin() from public, anon;
grant execute on function is_admin() to authenticated;

create or replace function is_adoption_reviewer() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from employee
    where email = auth.jwt() ->> 'email'
      and role in ('admin','staff')
  )
$$;
revoke all on function is_adoption_reviewer() from public, anon;
grant execute on function is_adoption_reviewer() to authenticated;

-- 2. Replace the "everyone logged in can do everything" policies
do $$
declare t text;
begin
  foreach t in array array['foster_home','employee','vet','reporter','rescue_requests',
    'animals','medical_records','vaccine','vaccination_records','foster_history',
    'adopter','adoption_requests','adoption']
  loop
    execute format('drop policy if exists staff_all on %I', t);
    execute format('create policy staff_all on %I for all to authenticated
                    using (is_staff()) with check (is_staff())', t);
  end loop;
end $$;

drop policy if exists adoption_reviewer_insert on adoption_requests;
create policy adoption_reviewer_insert on adoption_requests
  as restrictive
  for insert to authenticated
  with check (is_adoption_reviewer());

drop policy if exists adoption_reviewer_update on adoption_requests;
create policy adoption_reviewer_update on adoption_requests
  as restrictive
  for update to authenticated
  using (is_adoption_reviewer())
  with check (is_adoption_reviewer());

drop policy if exists adoption_reviewer_delete on adoption_requests;
create policy adoption_reviewer_delete on adoption_requests
  as restrictive
  for delete to authenticated
  using (is_adoption_reviewer());

drop policy if exists adoption_reviewer_insert on adoption;
create policy adoption_reviewer_insert on adoption
  as restrictive
  for insert to authenticated
  with check (is_adoption_reviewer());

drop policy if exists adoption_reviewer_delete on adoption;
create policy adoption_reviewer_delete on adoption
  as restrictive
  for delete to authenticated
  using (is_adoption_reviewer());

drop policy if exists adoption_reviewer_update on adoption;
create policy adoption_reviewer_update on adoption
  as restrictive
  for update to authenticated
  using (is_adoption_reviewer())
  with check (is_adoption_reviewer());

drop policy if exists admin_only_insert on vet;
create policy admin_only_insert on vet
  as restrictive
  for insert to authenticated
  with check (is_admin());

drop policy if exists admin_only_insert on vaccine;
create policy admin_only_insert on vaccine
  as restrictive
  for insert to authenticated
  with check (is_admin());

drop policy if exists admin_only_insert on foster_home;
create policy admin_only_insert on foster_home
  as restrictive
  for insert to authenticated
  with check (is_admin());

-- 3. Views skip RLS by default and Supabase gives anon access to new objects.
--    Make staff views obey RLS and remove anon. v_available_animals stays
--    public because the Adopt page needs it.
alter view v_vaccinations_due set (security_invoker = true);
alter view v_foster_occupancy set (security_invoker = true);
alter view v_animal_summary   set (security_invoker = true);
revoke all on v_vaccinations_due, v_foster_occupancy, v_animal_summary from public, anon;
grant select on v_vaccinations_due, v_foster_occupancy, v_animal_summary to authenticated;

-- 4. Staff check inside place_animal, end_placement and approve_adoption
create or replace function place_animal(
  p_animal_id int, p_foster_id int, p_start_date date default current_date
) returns int
language plpgsql security definer set search_path = public as $$
declare v_status text; v_max int; v_cnt int; v_id int;
begin
  if not is_staff() then raise exception 'Only logged-in staff can place animals'; end if;
  select current_status into v_status from animals where animal_id = p_animal_id for update;
  if not found then raise exception 'Animal % does not exist', p_animal_id; end if;
  if v_status in ('adopted','deceased') then
    raise exception 'Animal is % and cannot be placed', v_status;
  end if;
  if exists (select 1 from foster_history where animal_id = p_animal_id and end_date is null) then
    raise exception 'Animal already has an open placement. End it first';
  end if;
  select max_capacity, current_count into v_max, v_cnt
  from foster_home where foster_id = p_foster_id for update;
  if not found then raise exception 'Foster home % does not exist', p_foster_id; end if;
  if v_cnt >= v_max then raise exception 'Foster home is full (% of %)', v_cnt, v_max; end if;
  insert into foster_history (animal_id, foster_id, start_date)
  values (p_animal_id, p_foster_id, p_start_date) returning placement_id into v_id;
  update animals set current_status = 'in_foster' where animal_id = p_animal_id;
  return v_id;
end $$;

create or replace function end_placement(p_placement_id int, p_end_date date default current_date)
returns void
language plpgsql security definer set search_path = public as $$
declare v_animal int;
begin
  if not is_staff() then raise exception 'Only logged-in staff can end placements'; end if;
  update foster_history set end_date = p_end_date
  where placement_id = p_placement_id and end_date is null
  returning animal_id into v_animal;
  if v_animal is null then raise exception 'No open placement with id %', p_placement_id; end if;
  update animals set current_status = 'available'
  where animal_id = v_animal and current_status = 'in_foster';
end $$;

create or replace function approve_adoption(p_adoption_req_id int)
returns int
language plpgsql security definer set search_path = public as $$
declare v_emp int; v_animal int; v_status text; v_astatus text; v_adoption int;
begin
  select emp_id into v_emp
  from employee
  where email = auth.jwt() ->> 'email'
    and role in ('admin','staff');
  if v_emp is null then raise exception 'Only logged-in staff can approve adoptions'; end if;

  select animal_id, status into v_animal, v_status
  from adoption_requests where adoption_req_id = p_adoption_req_id for update;
  if not found then raise exception 'Adoption request % does not exist', p_adoption_req_id; end if;
  if v_status <> 'pending' then raise exception 'Request is already %', v_status; end if;

  select current_status into v_astatus from animals where animal_id = v_animal for update;
  if v_astatus in ('adopted','deceased') then
    raise exception 'Animal is %, cannot be adopted', v_astatus;
  end if;

  update adoption_requests set status = 'approved', reviewed_by = v_emp
  where adoption_req_id = p_adoption_req_id;

  insert into adoption (adoption_req_id, adoption_date, follow_up_date)
  values (p_adoption_req_id, current_date, current_date + 30)
  returning adoption_id into v_adoption;

  update foster_history set end_date = current_date
  where animal_id = v_animal and end_date is null;

  update animals set current_status = 'adopted' where animal_id = v_animal;

  update adoption_requests set status = 'rejected', reviewed_by = v_emp
  where animal_id = v_animal and status = 'pending' and adoption_req_id <> p_adoption_req_id;

  return v_adoption;
end $$;

-- 6. Public adoption status check (status text only, nothing personal)
create or replace function get_adoption_status(p_adoption_req_id int)
returns text language sql stable security definer set search_path = public as $$
  select status::text from adoption_requests where adoption_req_id = p_adoption_req_id
$$;

-- 7. Public statistics: counts only
--    Return structure matches the latest project contract.
--    Drop first because PostgreSQL cannot change a function's return type
--    using CREATE OR REPLACE FUNCTION.
drop function if exists get_public_stats();

create function get_public_stats()
returns table (
  animals_rescued int,
  animals_adopted int,
  animals_available int,
  animals_in_foster int,
  foster_homes int
)
language sql stable security definer set search_path = public as $$
  select
    (select count(*)::int from animals),
    (select count(*)::int from animals where current_status = 'adopted'),
    (select count(*)::int from animals where current_status = 'available'),
    (select count(*)::int from animals where current_status = 'in_foster'),
    (select count(*)::int from foster_home)
$$;

grant execute on function
  submit_rescue_request(text,text,text,text,text),
  submit_adoption_request(text,text,int),
  get_request_status(int),
  get_adoption_status(int),
  get_public_stats()
to anon, authenticated;

-- 8. Follow-ups due (contains phone numbers, so staff only)
create or replace view v_followups_due with (security_invoker = true) as
select ad.adoption_id, ad.adoption_date, ad.follow_up_date,
       a.animal_id, a.name as animal_name,
       ap.name as adopter_name, ap.phone as adopter_phone,
       case when ad.follow_up_date < current_date then 'OVERDUE' else 'DUE SOON' end as follow_up_state
from adoption ad
join adoption_requests r on r.adoption_req_id = ad.adoption_req_id
join animals a  on a.animal_id = r.animal_id
join adopter ap on ap.adopter_id = r.adopter_id
where ad.follow_up_date <= current_date + 7;
revoke all on v_followups_due from public, anon;
grant select on v_followups_due to authenticated;

-- 9. Register an animal from a verified request in one transaction
create or replace function register_animal(
  p_request_id int, p_name text, p_sex text, p_species text, p_breed text default null
) returns int
language plpgsql security definer set search_path = public as $$
declare v_status text; v_photo text; v_id int;
begin
  if not is_staff() then raise exception 'Only logged-in staff can register animals'; end if;
  select status, photo_url into v_status, v_photo
  from rescue_requests where request_id = p_request_id for update;
  if not found then raise exception 'Rescue request % does not exist', p_request_id; end if;
  if v_status <> 'verified' then
    raise exception 'Request must be verified first (it is %)', v_status;
  end if;
  insert into animals (request_id, name, sex, species, breed, photo_url, current_status)
  values (p_request_id, nullif(trim(p_name),''), coalesce(p_sex,'U'), p_species,
          nullif(trim(p_breed),''), v_photo, 'under_treatment')
  returning animal_id into v_id;
  update rescue_requests set status = 'rescued' where request_id = p_request_id;
  return v_id;
end $$;
revoke all on function register_animal(int,text,text,text,text) from public, anon;
grant execute on function register_animal(int,text,text,text,text) to authenticated;
