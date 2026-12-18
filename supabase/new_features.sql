
-- supabase/new_features.sql
-- Run after hardening.sql.

-- 1. Foster role
alter table employee drop constraint if exists employee_role_check;
alter table employee add constraint employee_role_check
  check (role in ('admin','staff','volunteer','foster'));

-- 2. Alumni consent on completed adoptions
alter table adoption add column if not exists alumni_consent boolean not null default false;

-- 3. New tables
create table if not exists signup_requests (
  signup_id   int generated always as identity primary key,
  kind        varchar(20)  not null check (kind in ('volunteer','foster_parent')),
  name        varchar(100) not null,
  phone       varchar(15)  not null,
  email       varchar(120),
  message     text,
  status      varchar(15)  not null default 'pending'
              check (status in ('pending','contacted','approved','rejected')),
  reviewed_by int references employee(emp_id) on delete set null,
  created_at  timestamp    not null default now()
);

create table if not exists sponsorships (
  sponsorship_id int generated always as identity primary key,
  animal_id      int not null references animals(animal_id) on delete cascade,
  sponsor_name   varchar(100) not null,
  sponsor_phone  varchar(15)  not null,
  amount_inr     int not null check (amount_inr > 0),
  frequency      varchar(15) not null
                 check (frequency in ('one_time','monthly')),
  status         varchar(15) not null default 'pledged'
                 check (status in ('pledged','confirmed','cancelled')),
  confirmed_by   int references employee(emp_id) on delete set null,
  created_at     timestamp not null default now()
);

create table if not exists messages (
  message_id     int generated always as identity primary key,
  from_foster_id int not null references foster_home(foster_id) on delete cascade,
  to_foster_id   int not null references foster_home(foster_id) on delete cascade,
  sent_by        int references employee(emp_id) on delete set null,
  animal_id      int references animals(animal_id) on delete set null,
  body           text not null check (length(trim(body)) > 0),
  created_at     timestamp not null default now(),
  read_at        timestamp
);

create index if not exists idx_sponsor_animal on sponsorships(animal_id);
create index if not exists idx_msg_from_foster on messages(from_foster_id);
create index if not exists idx_msg_to_foster on messages(to_foster_id);
create index if not exists idx_signup_status_kind on signup_requests(status, kind);
create index if not exists idx_sponsorship_status on sponsorships(status);
create index if not exists idx_adoption_requests_status_animal
  on adoption_requests(status, animal_id);
create index if not exists idx_adoption_requests_animal
  on adoption_requests(animal_id);
create index if not exists idx_rescue_requests_status_created
  on rescue_requests(status, created_at);

-- 4. Helper: which foster home does this login belong to (null if not foster)
create or replace function my_foster_id() returns int
language sql stable security definer set search_path = public as $$
  select foster_id from employee
  where email = auth.jwt() ->> 'email' and role = 'foster'
$$;
revoke all on function my_foster_id() from public, anon;
grant execute on function my_foster_id() to authenticated;

-- 5. Public views (no phone numbers, no adopter names)
create or replace view v_alumni as
select a.animal_id, a.name, a.species, a.breed, a.photo_url, ad.adoption_date
from adoption ad
join adoption_requests r on r.adoption_req_id = ad.adoption_req_id
join animals a on a.animal_id = r.animal_id
where ad.alumni_consent = true;

create or replace view v_sponsorable_animals as
select a.animal_id, a.name, a.species, a.breed, a.photo_url, a.current_status
from animals a
where a.current_status in ('under_treatment','in_foster','available');

-- 6. Public functions
create or replace function submit_signup(
  p_kind text,
  p_name text,
  p_phone text,
  p_email text,
  p_message text
) returns int
language plpgsql security definer set search_path = public as $$
declare v_id int;
begin
  if coalesce(trim(p_name),'') = '' then
    raise exception 'Name is required';
  end if;

  if p_phone !~ '^[0-9]{10}$' then
    raise exception 'Phone must be exactly 10 digits';
  end if;

  if p_kind not in ('volunteer','foster_parent') then
    raise exception 'Kind must be volunteer or foster_parent';
  end if;

  insert into signup_requests (kind, name, phone, email, message)
  values (
    p_kind,
    trim(p_name),
    p_phone,
    nullif(trim(p_email),''),
    nullif(trim(p_message),'')
  )
  returning signup_id into v_id;

  return v_id;
end $$;

create or replace function submit_sponsorship(
  p_animal_id int,
  p_name text,
  p_phone text,
  p_amount int,
  p_frequency text
) returns int
language plpgsql security definer set search_path = public as $$
declare v_id int;
begin
  if coalesce(trim(p_name),'') = '' then
    raise exception 'Name is required';
  end if;

  if p_phone !~ '^[0-9]{10}$' then
    raise exception 'Phone must be exactly 10 digits';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'Amount must be more than 0';
  end if;

  if p_frequency not in ('one_time','monthly') then
    raise exception 'Frequency must be one_time or monthly';
  end if;

  if not exists (
    select 1 from v_sponsorable_animals
    where animal_id = p_animal_id
  ) then
    raise exception 'This animal cannot be sponsored';
  end if;

  insert into sponsorships (
    animal_id, sponsor_name, sponsor_phone, amount_inr, frequency
  )
  values (
    p_animal_id, trim(p_name), p_phone, p_amount, p_frequency
  )
  returning sponsorship_id into v_id;

  return v_id;
end $$;

-- 7. Messaging between foster homes (staff accounts only)
-- Staff send messages on behalf of their assigned foster home.
-- The receiving foster home is identified by p_to_foster_id.
-- sent_by records the employee who sent the message.

create or replace function send_message(
  p_to_foster_id int,
  p_body text,
  p_animal_id int
) returns int
language plpgsql security definer set search_path = public as $$
declare
  v_emp int;
  v_from_foster_id int;
  v_id int;
begin
  if not is_staff() then
    raise exception 'Not allowed';
  end if;

  select emp_id, foster_id
  into v_emp, v_from_foster_id
  from employee
  where email = auth.jwt() ->> 'email'
    and role in ('admin','staff','volunteer');

  if v_emp is null then
    raise exception 'Login required';
  end if;

  if v_from_foster_id is null then
    raise exception 'Your employee account is not assigned to a foster home';
  end if;

  if not exists (
    select 1 from foster_home
    where foster_id = p_to_foster_id
  ) then
    raise exception 'The receiving foster home does not exist';
  end if;

  if p_animal_id is not null and not exists (
    select 1 from animals
    where animal_id = p_animal_id
  ) then
    raise exception 'Animal does not exist';
  end if;

  if coalesce(trim(p_body),'') = '' then
    raise exception 'Message cannot be empty';
  end if;

  insert into messages (
    from_foster_id, to_foster_id, sent_by, animal_id, body
  )
  values (
    v_from_foster_id, p_to_foster_id, v_emp, p_animal_id, trim(p_body)
  )
  returning message_id into v_id;

  return v_id;
end $$;

-- Mark messages from another foster home as read.
create or replace function mark_read(p_other_foster_id int)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_from_foster_id int;
begin
  if not is_staff() then
    raise exception 'Not allowed';
  end if;

  select foster_id
  into v_from_foster_id
  from employee
  where email = auth.jwt() ->> 'email'
    and role in ('admin','staff','volunteer');

  if v_from_foster_id is null then
    raise exception 'Your employee account is not assigned to a foster home';
  end if;

  update messages
  set read_at = now()
  where to_foster_id = v_from_foster_id
    and from_foster_id = p_other_foster_id
    and read_at is null;
end $$;

-- 8. Table security
alter table signup_requests enable row level security;
alter table sponsorships enable row level security;
alter table messages enable row level security;

drop policy if exists staff_all on signup_requests;
drop policy if exists staff_all on sponsorships;
drop policy if exists staff_all on messages;

create policy staff_all on signup_requests
  for all to authenticated
  using (is_staff()) with check (is_staff());

create policy staff_all on sponsorships
  for all to authenticated
  using (is_staff()) with check (is_staff());

create policy staff_all on messages
  for select to authenticated
  using (
    is_staff()
    and exists (
      select 1
      from employee e
      where e.email = auth.jwt() ->> 'email'
        and e.role in ('admin','staff','volunteer')
        and e.foster_id is not null
        and (
          from_foster_id = e.foster_id
          or to_foster_id = e.foster_id
        )
    )
  );

drop policy if exists foster_own_messages on messages;
create policy foster_own_messages on messages
  for select to authenticated
  using (
    from_foster_id = my_foster_id()
    or to_foster_id = my_foster_id()
  );

-- Foster accounts: read-only access to their own home's data
drop policy if exists foster_own_employee on employee;
create policy foster_own_employee on employee
  for select to authenticated
  using (email = auth.jwt() ->> 'email');

drop policy if exists foster_own_home on foster_home;
create policy foster_own_home on foster_home
  for select to authenticated
  using (foster_id = my_foster_id());

drop policy if exists foster_own_history on foster_history;
create policy foster_own_history on foster_history
  for select to authenticated
  using (foster_id = my_foster_id());

drop policy if exists foster_own_animals on animals;
create policy foster_own_animals on animals
  for select to authenticated
  using (
    exists (
      select 1 from foster_history h
      where h.animal_id = animals.animal_id
        and h.foster_id = my_foster_id()
        and h.end_date is null
    )
  );

drop policy if exists foster_own_medical on medical_records;
create policy foster_own_medical on medical_records
  for select to authenticated
  using (
    exists (
      select 1 from foster_history h
      where h.animal_id = medical_records.animal_id
        and h.foster_id = my_foster_id()
        and h.end_date is null
    )
  );

drop policy if exists foster_own_vacc on vaccination_records;
create policy foster_own_vacc on vaccination_records
  for select to authenticated
  using (
    exists (
      select 1 from foster_history h
      where h.animal_id = vaccination_records.animal_id
        and h.foster_id = my_foster_id()
        and h.end_date is null
    )
  );

-- 9. Anon allow-list: revoke everything new, then grant only the public items
revoke all on signup_requests, sponsorships, messages from public, anon;

revoke all on function
  submit_signup(text,text,text,text,text),
  submit_sponsorship(int,text,text,int,text),
  send_message(int,text,int),
  mark_read(int)
from public, anon;

grant execute on function
  submit_signup(text,text,text,text,text),
  submit_sponsorship(int,text,text,int,text)
to anon, authenticated;

grant execute on function
  send_message(int,text,int),
  mark_read(int)
to authenticated;

-- Restrict public views to read-only access
REVOKE ALL ON TABLE
  v_available_animals,
  v_sponsorable_animals,
  v_alumni
FROM PUBLIC, anon;

GRANT SELECT ON TABLE
  v_available_animals,
  v_sponsorable_animals,
  v_alumni
TO anon, authenticated;
