-- Tiny function that returns the database's current time.
create or replace function public.db_time()
returns timestamptz
language sql
stable
as $$
  select now();
$$;

grant execute on function public.db_time() to anon, authenticated;