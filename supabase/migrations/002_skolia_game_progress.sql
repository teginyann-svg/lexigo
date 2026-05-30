-- Skolia game progress (math modules, etc.)

create table if not exists public.skolia_game_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  game_id text not null,
  annee text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, game_id, annee)
);

create index if not exists skolia_game_progress_game_id_idx
  on public.skolia_game_progress (game_id);

drop trigger if exists skolia_game_progress_set_updated_at on public.skolia_game_progress;
create trigger skolia_game_progress_set_updated_at
  before update on public.skolia_game_progress
  for each row execute function public.set_updated_at();

alter table public.skolia_game_progress enable row level security;

drop policy if exists skolia_game_progress_select_own on public.skolia_game_progress;
create policy skolia_game_progress_select_own on public.skolia_game_progress
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists skolia_game_progress_insert_own on public.skolia_game_progress;
create policy skolia_game_progress_insert_own on public.skolia_game_progress
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists skolia_game_progress_update_own on public.skolia_game_progress;
create policy skolia_game_progress_update_own on public.skolia_game_progress
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.skolia_game_progress to authenticated;
