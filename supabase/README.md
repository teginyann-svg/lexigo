# Supabase — Lexigo plateforme

## Étape 1 : créer le schéma

1. [Supabase Dashboard](https://supabase.com/dashboard) → projet **lexigo-dev**
2. **SQL Editor** → coller `supabase/migrations/001_lexigo_platform_schema.sql` → **Run**
3. Vérifier : `npm run verify:supabase`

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
| `../scripts/verify-supabase-schema.mjs` | Vérif étape 1 |
| `../scripts/migrate-lists-to-db.mjs` | Migration étape 2 |
