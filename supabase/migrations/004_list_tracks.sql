-- Filières VG/VP par liste (défaut pour les entrées sans tag explicite).
alter table public.lexigo_lists
  add column if not exists tracks text not null default '';
