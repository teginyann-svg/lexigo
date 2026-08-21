# Supabase — Lexigo plateforme

## Étape 1 : créer le schéma

1. [Supabase Dashboard](https://supabase.com/dashboard) → projet **lexigo-dev**
2. **SQL Editor** → coller `supabase/migrations/001_lexigo_platform_schema.sql` → **Run**
3. Vérifier : `npm run verify:supabase`

## Progression jeux (Calculy, Fusée)

4. **SQL Editor** → coller `supabase/migrations/002_skolia_game_progress.sql` → **Run**
5. `npm run verify:supabase` doit afficher `✓ skolia_game_progress`

## Super admin

6. **SQL Editor** → `supabase/migrations/003_super_admin_role.sql` → **Run**
7. Promouvoir un compte : `npm run set-super-admin -- email@exemple.com`

## Filières VG/VP sur les listes

8. **SQL Editor** → `supabase/migrations/004_list_tracks.sql` → **Run**  
   Ou vérifie : `npm run migrate:004-tracks` (affiche le SQL si la colonne manque).

## Étape 2 : migrer les listes

Prérequis : `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` dans `.env`.

```bash
npm run verify:supabase      # schéma OK ?
npm run migrate:lists-to-db  # lists.json → lexigo_lists
```

Redémarre l’API : `npm run server:dev` — log attendu : `List store backend: supabase`.

### Fallback JSON local

```env
LEXIGO_USE_JSON_STORE="1"
```

Force `server/data/lists.json` même si Supabase est configuré.

## Fichiers

| Fichier | Rôle |
|---------|------|
| `migrations/001_lexigo_platform_schema.sql` | Schéma MVP + RLS |
| `migrations/002_skolia_game_progress.sql` | Progression jeux (`fabrique-tables`, `fusee`, …) |
| `migrations/003_super_admin_role.sql` | Rôle `super_admin` sur `profiles` |
| `../scripts/set-super-admin.mjs` | Promotion compte super admin |
| `../scripts/verify-supabase-schema.mjs` | Vérif étape 1 |
| `../scripts/migrate-lists-to-db.mjs` | Migration étape 2 |
