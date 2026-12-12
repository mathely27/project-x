begin;

create table if not exists public.clutch_profiles (
  id uuid primary key references auth.users(id),
  name text not null check (char_length(trim(name)) between 1 and 80),
  bio text not null default '' check (char_length(bio) <= 300),
  gender text not null default '' check (char_length(gender) <= 40)
);

alter table public.clutch_profiles enable row level security;
revoke all on public.clutch_profiles from public, anon, authenticated;
grant select, insert, update on public.clutch_profiles to authenticated;

drop policy if exists "Users manage their own profile" on public.clutch_profiles;
create policy "Users manage their own profile" on public.clutch_profiles
  for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

commit;
