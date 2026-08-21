-- Lexigo MVP parents — étape 1
-- Exécuter dans Supabase → SQL Editor (projet lexigo-dev).
-- Idempotent : safe to re-run sections that use IF NOT EXISTS / DROP POLICY IF EXISTS.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles (1:1 avec auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'parent'
    check (role in ('parent', 'teacher', 'school_admin')),
  stripe_customer_id text,
  subscription_status text not null default 'none'
    check (subscription_status in (
      'none', 'trialing', 'active', 'past_due', 'canceled', 'expired_trial'
    )),
  trial_started_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-créer un profil parent à l'inscription Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'parent')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- children + student_profiles
-- ---------------------------------------------------------------------------
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  display_name text not null,
  harmos_year smallint not null check (harmos_year between 6 and 11),
  languages text[] not null default '{}',
  pin_hash text not null,
  pin_salt text not null,
  pin_failed_attempts smallint not null default 0 check (pin_failed_attempts >= 0),
  pin_locked_until timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists children_parent_id_idx on public.children (parent_id);

drop trigger if exists children_set_updated_at on public.children;
create trigger children_set_updated_at
  before update on public.children
  for each row execute function public.set_updated_at();

create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  child_id uuid unique references public.children (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists student_profiles_child_id_idx on public.student_profiles (child_id);

create or replace function public.handle_new_child()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.student_profiles (child_id)
  values (new.id)
  on conflict (child_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_child_created on public.children;
create trigger on_child_created
  after insert on public.children
  for each row execute function public.handle_new_child();

-- ---------------------------------------------------------------------------
-- lexigo_lists (aligné sur server/src/domain/vocab.ts)
-- ---------------------------------------------------------------------------
create table if not exists public.lexigo_lists (
  id text primary key,
  title text not null default '',
  description text not null default '',
  subject text not null default '',
  classe text not null default '',
  annee text not null default '',
  niveau text not null default '',
  tracks text not null default '',
  published boolean not null default false,
  is_platform_catalog boolean not null default true,
  owner_teacher_id uuid references public.profiles (id) on delete set null,
  correction_rules jsonb not null default jsonb_build_object(
    'trim', false,
    'caseSensitive', false,
    'ignoreAccents', false,
    'ignorePunctuation', false,
    'fuzzyMode', 'exact'
  ),
  entries jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lexigo_lists_entries_is_array check (jsonb_typeof(entries) = 'array')
);

create index if not exists lexigo_lists_catalog_idx
  on public.lexigo_lists (published, is_platform_catalog)
  where published = true and is_platform_catalog = true;

create index if not exists lexigo_lists_annee_subject_idx
  on public.lexigo_lists (annee, subject);

drop trigger if exists lexigo_lists_set_updated_at on public.lexigo_lists;
create trigger lexigo_lists_set_updated_at
  before update on public.lexigo_lists
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Assignations parent + progression jeu
-- ---------------------------------------------------------------------------
create table if not exists public.child_list_assignments (
  child_id uuid not null references public.children (id) on delete cascade,
  list_id text not null references public.lexigo_lists (id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (child_id, list_id)
);

create index if not exists child_list_assignments_list_id_idx
  on public.child_list_assignments (list_id);

create table if not exists public.lexigo_progress (
  student_profile_id uuid not null references public.student_profiles (id) on delete cascade,
  list_id text not null references public.lexigo_lists (id) on delete cascade,
  swipe jsonb,
  defi jsonb,
  updated_at timestamptz not null default now(),
  primary key (student_profile_id, list_id)
);

create index if not exists lexigo_progress_list_id_idx
  on public.lexigo_progress (list_id);

drop trigger if exists lexigo_progress_set_updated_at on public.lexigo_progress;
create trigger lexigo_progress_set_updated_at
  before update on public.lexigo_progress
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.children enable row level security;
alter table public.student_profiles enable row level security;
alter table public.lexigo_lists enable row level security;
alter table public.child_list_assignments enable row level security;
alter table public.lexigo_progress enable row level security;

-- profiles
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- children (parent = auth.uid())
drop policy if exists children_select_own on public.children;
create policy children_select_own on public.children
  for select to authenticated
  using ((select auth.uid()) = parent_id);

drop policy if exists children_insert_own on public.children;
create policy children_insert_own on public.children
  for insert to authenticated
  with check ((select auth.uid()) = parent_id);

drop policy if exists children_update_own on public.children;
create policy children_update_own on public.children
  for update to authenticated
  using ((select auth.uid()) = parent_id)
  with check ((select auth.uid()) = parent_id);

drop policy if exists children_delete_own on public.children;
create policy children_delete_own on public.children
  for delete to authenticated
  using ((select auth.uid()) = parent_id);

-- student_profiles (via enfant du parent)
drop policy if exists student_profiles_select_own on public.student_profiles;
create policy student_profiles_select_own on public.student_profiles
  for select to authenticated
  using (
    exists (
      select 1 from public.children c
      where c.id = student_profiles.child_id
        and c.parent_id = (select auth.uid())
    )
  );

-- Catalogue publié (lecture seule côté parent authentifié)
drop policy if exists lexigo_lists_select_published_catalog on public.lexigo_lists;
create policy lexigo_lists_select_published_catalog on public.lexigo_lists
  for select to authenticated
  using (published = true and is_platform_catalog = true);

-- Écriture listes : réservée au service_role (API admin Fastify, étape 2)
-- Pas de policy INSERT/UPDATE/DELETE pour authenticated sur lexigo_lists.

-- child_list_assignments
drop policy if exists child_list_assignments_select_own on public.child_list_assignments;
create policy child_list_assignments_select_own on public.child_list_assignments
  for select to authenticated
  using (
    exists (
      select 1 from public.children c
      where c.id = child_list_assignments.child_id
        and c.parent_id = (select auth.uid())
    )
  );

drop policy if exists child_list_assignments_insert_own on public.child_list_assignments;
create policy child_list_assignments_insert_own on public.child_list_assignments
  for insert to authenticated
  with check (
    exists (
      select 1 from public.children c
      where c.id = child_list_assignments.child_id
        and c.parent_id = (select auth.uid())
    )
  );

drop policy if exists child_list_assignments_delete_own on public.child_list_assignments;
create policy child_list_assignments_delete_own on public.child_list_assignments
  for delete to authenticated
  using (
    exists (
      select 1 from public.children c
      where c.id = child_list_assignments.child_id
        and c.parent_id = (select auth.uid())
    )
  );

-- lexigo_progress
drop policy if exists lexigo_progress_select_own on public.lexigo_progress;
create policy lexigo_progress_select_own on public.lexigo_progress
  for select to authenticated
  using (
    exists (
      select 1
      from public.student_profiles sp
      join public.children c on c.id = sp.child_id
      where sp.id = lexigo_progress.student_profile_id
        and c.parent_id = (select auth.uid())
    )
  );

drop policy if exists lexigo_progress_insert_own on public.lexigo_progress;
create policy lexigo_progress_insert_own on public.lexigo_progress
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.student_profiles sp
      join public.children c on c.id = sp.child_id
      where sp.id = lexigo_progress.student_profile_id
        and c.parent_id = (select auth.uid())
    )
  );

drop policy if exists lexigo_progress_update_own on public.lexigo_progress;
create policy lexigo_progress_update_own on public.lexigo_progress
  for update to authenticated
  using (
    exists (
      select 1
      from public.student_profiles sp
      join public.children c on c.id = sp.child_id
      where sp.id = lexigo_progress.student_profile_id
        and c.parent_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.student_profiles sp
      join public.children c on c.id = sp.child_id
      where sp.id = lexigo_progress.student_profile_id
        and c.parent_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- Grants Data API (authenticated)
-- ---------------------------------------------------------------------------
grant usage on schema public to authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.children to authenticated;
grant select on public.student_profiles to authenticated;
grant select on public.lexigo_lists to authenticated;
grant select, insert, delete on public.child_list_assignments to authenticated;
grant select, insert, update on public.lexigo_progress to authenticated;

-- service_role : accès complet (API Fastify admin + migration + PIN enfant étape 4+)
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
