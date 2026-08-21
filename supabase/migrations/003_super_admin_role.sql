-- Rôle super_admin pour l’édition plateforme (listes admin, etc.)

alter table public.profiles drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('parent', 'teacher', 'school_admin', 'super_admin'));
