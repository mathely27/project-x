begin;

create table if not exists public.clutch_bests (
  player_id uuid references auth.users(id),
  game text check (game in ('typing', 'cps')),
  best_score numeric not null check (best_score >= 0 and best_score <> 'NaN'::numeric),
  primary key (player_id, game)
);

alter table public.clutch_bests enable row level security;
revoke all on public.clutch_bests from public, anon, authenticated;
grant select, insert, update on public.clutch_bests to authenticated;

drop policy if exists "Players manage their own best scores" on public.clutch_bests;
create policy "Players manage their own best scores" on public.clutch_bests
  for all to authenticated
  using (player_id = (select auth.uid()))
  with check (player_id = (select auth.uid()));

commit;
