# Guide pas à pas — MVP parents Lexigo

Ce guide t’accompagne pour **implémenter** la plateforme décrite dans `monetisation-plateforme-lexigo.pdf` :

- **Contenu** : tu fournis le catalogue (listes publiées) ; l’**enfant** choisit quoi réviser
- **Parent** : paie, configure l’enfant (PIN), **observe** la progression — pas d’assignation de listes
- **Enfant** : profil + PIN
- **Monétisation** : 14 jours tout débloqué → paywall strict (option C)
- **Marché** : parents d’abord, puis enseignants, puis écoles

**Durée réaliste (solo, à côté du contenu pédagogique) :** 3–4 mois en découpant par étapes ci-dessous.

**Référence produit :** `docs/monetisation-plateforme-lexigo.pdf`  
**Code actuel :** pas d’auth, listes dans `server/data/lists.json`, jeu en `localStorage`.

---

## Vue d’ensemble des étapes

| Étape | Objectif | Durée indic. |
|-------|----------|--------------|
| **0** | Comptes & outils (Supabase, Stripe) | 1–2 j |
| **1** | Base PostgreSQL + schéma | 2–3 j |
| **2** | Migrer les listes vers la DB | 2–4 j |
| **3** | Auth parent (inscription / connexion) | 3–5 j |
| **4** | Profils enfants + PIN | 3–4 j |
| **5** | Catalogue auto-filtré (profil enfant) + API listes jouables | 1–2 j |
| **6** | Parcours enfant (PIN → jeu) | 2–3 j |
| **7** | Progression serveur (Défi / Swipe) | 5–7 j |
| **8** | Stripe (essai 14 j + abonnement) | 4–6 j |
| **9** | Paywall + garde d’accès API | 2–3 j |
| **10** | Dashboard parent + emails | 3–4 j |
| **11** | Conformité, déploiement, bêta | 1–2 sem. |

Chaque étape se termine par une **checklist « c’est bon si… »** avant de passer à la suivante.

---

## Étape 0 — Préparer les comptes (1–2 jours)

**Guide détaillé (clics, captures, checklist) :** [`docs/etape-0-comptes-et-outils.md`](etape-0-comptes-et-outils.md)

Résumé :

### 0.1 Supabase

1. Projet région **EU** (Frankfurt) → noter `SUPABASE_URL`, `anon`, `service_role`.
2. Auth **Email** ; redirect `http://localhost:5173` (+ `/**`).
3. (Optionnel) Google OAuth.

### 0.2 Stripe (mode **Test**)

1. Produit **Famille Lexigo** ; prix **12 CHF/mois** et **120 CHF/an** → `price_…`.
2. **Customer portal** activé.
3. Clés `sk_test_…`, `pk_test_…` ; webhook secret → étape 8.

### 0.3 `.env`

`cp .env.example .env` puis remplir Supabase + Stripe + `VITE_*` (voir guide détaillé et `.env.example`).

### ✅ C’est bon si…

- Checklist complète dans [`etape-0-comptes-et-outils.md`](etape-0-comptes-et-outils.md) § 12.
- Utilisateur test créé dans Supabase → **Users**.
- `.env` rempli, **pas** commité.

---

## Étape 1 — Base PostgreSQL + schéma (2–3 jours)

**Fichier SQL prêt à exécuter :** [`supabase/migrations/001_lexigo_platform_schema.sql`](../supabase/migrations/001_lexigo_platform_schema.sql)  
**Instructions :** [`supabase/README.md`](../supabase/README.md)

### 1.1 Exécuter la migration

1. Supabase Dashboard → **SQL Editor** → **New query**
2. Coller le contenu de `001_lexigo_platform_schema.sql`
3. **Run**
4. Vérifier **Table Editor** (6 tables)

### 1.2 Contenu du schéma

| Table | Rôle |
|-------|------|
| `profiles` | Parent / enseignant ; abonnement Stripe ; trigger à l’inscription Auth |
| `children` | Profils enfants + PIN hash ; trigger → `student_profiles` |
| `student_profiles` | Pivot apprenant (parent / enseignant / école plus tard) |
| `lexigo_lists` | Listes vocabulaire (champs alignés sur `vocab.ts`) |
| `child_list_assignments` | Réservé **phase enseignant** (assignation par le prof) — **non utilisé** au MVP parents |
| `lexigo_progress` | Progression Défi / Swipe par enfant |

### 1.3 RLS (inclus dans le SQL)

- Parent authentifié : ses `children`, progression (`lexigo_progress`)
- Catalogue enfant : listes `published` + `is_platform_catalog`, filtrées par **année Harmos + langues** du profil enfant (pas de table d’assignation au MVP)
- Écriture listes : **service_role** uniquement (API admin Fastify, étape 2)
- Vérification PIN enfant : API serveur (étape 4), pas RLS direct

### ✅ C’est bon si…

- Les 6 tables existent dans **Table Editor**
- Un user test Auth → une ligne `profiles` auto-créée
- (Optionnel) `select count(*) from lexigo_lists` → `0` avant migration étape 2

---

## Étape 2 — Migrer les listes JSON → DB (2–4 jours)

**Scripts :**

```bash
npm run verify:supabase      # vérifie le schéma (étape 1)
npm run migrate:lists-to-db  # copie lists.json → lexigo_lists
```

Prérequis `.env` : `SUPABASE_URL` + **`SUPABASE_SERVICE_ROLE_KEY`** (secret / legacy service_role JWT).

### 2.1 Backend listes

| Fichier | Rôle |
|---------|------|
| `server/src/store/listStore.ts` | Choisit JSON ou Supabase |
| `server/src/store/supabaseListStore.ts` | CRUD Supabase |
| `server/src/store/jsonListStore.ts` | Fallback `lists.json` |
| `server/src/lib/supabaseAdmin.ts` | Client service_role |

Mode par défaut : **Supabase** si les clés sont définies. Fallback : `LEXIGO_USE_JSON_STORE=1`.

Au démarrage API : log `List store backend: supabase` ou `json`.

### 2.2 Routes API

Inchangées pour le frontend admin : `GET/POST/PATCH/DELETE /api/lists`, `GET /api/play/lists/:id` — données lues/écrites en base.

### ✅ C’est bon si…

- `npm run verify:supabase` → ✅
- `npm run migrate:lists-to-db` → N listes migrées
- `npm run server:dev` → `storeMode: supabase`
- `/lists` affiche les mêmes listes qu’avant

---

## Étape 3 — Auth parent (3–5 jours)

### 3.1 Frontend : client Supabase

```bash
npm install @supabase/supabase-js
```

1. Crée `src/lib/supabaseClient.ts` avec `createClient(SUPABASE_URL, SUPABASE_ANON_KEY)`.
2. Passe les clés via `import.meta.env.VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`.

### 3.2 Pages à créer

| Route | Page | Rôle |
|-------|------|------|
| `/signup` | `ParentSignupPage` | Inscription email + MDP |
| `/login` | `ParentLoginPage` | Connexion |
| `/login/forgot` | `ParentForgotPasswordPage` | Mot de passe oublié (email) |
| `/login/reset-password` | `ParentResetPasswordPage` | Nouveau mot de passe (lien email) |
| `/app` | `ParentAppLayout` | Shell parent (protégé) |

Utilise **Ant Design** : `Form`, `Input`, `Button`, messages d’erreur Supabase traduits en français.

**Intégration complète** (redirects Supabase, checklist, dépannage) : [`integration-espace-parent-skolia.md`](integration-espace-parent-skolia.md).

### 3.3 Protection des routes

1. Crée `src/auth/RequireParentAuth.tsx` : si pas de session → redirect `/login`.
2. Enveloppe les routes `/app/*` avec ce guard.
3. À la première connexion : crée une ligne `profiles` (trigger Supabase ou appel API).

### 3.4 API Fastify : vérifier le JWT

1. Installe `@fastify/jwt` ou vérifie le token Supabase côté serveur (`supabase.auth.getUser(token)`).
2. Middleware `preHandler` sur les routes protégées : extrait `Authorization: Bearer …`.

### ✅ C’est bon si…

- Tu t’inscris sur `/signup`, te connectes sur `/login`, arrives sur `/app`.
- Sans token, `GET /api/me/children` renvoie **401**.
- Fichiers : `src/auth/*`, `src/pages/parent/*`, `server/src/routes/me.ts`.

**Implémenté (v1)** — routes `/login`, `/signup`, `/app` ; `ParentAuthProvider` ; API `GET /api/me`, `GET /api/me/children`.

---

## Étape 4 — Profils enfants + PIN (3–4 jours)

### 4.1 Création enfant (côté parent)

Page `/app/children/new` :

- Champs : prénom, année Harmos (6–11), langue(s).
- PIN : saisi 2 fois, 4–6 chiffres.
- Côté serveur : `bcrypt` ou `argon2` → `pin_hash` + `pin_salt`.
- Crée aussi `student_profiles` lié à `child_id`.
- **Démarre l’essai** : `trial_started_at = now()`, `subscription_status = 'trialing'` sur le parent (si pas déjà fait).

### 4.2 API

```
POST   /api/me/children
GET    /api/me/children
PATCH  /api/me/children/:id   (reset PIN, activer/désactiver)
```

### 4.3 Liste des enfants

Page `/app/children` : cartes Ant Design, bouton « Ajouter », max **3 enfants** actifs (règle produit).

### ✅ C’est bon si…

- Tu crées 2 enfants ; ils sont en base avec PIN hashé (jamais le PIN en clair en DB).
- Le parent voit la liste sur `/app/children`.
- Au premier enfant, `profiles.trial_started_at` est renseigné et `subscription_status` passe à `trialing`.

**Implémenté (v1)** — `POST/PATCH/GET /api/me/children`, pages `/app/children` et `/app/children/new`, hash PIN scrypt côté serveur, max 3 enfants actifs.

---

## Étape 5 — Catalogue auto-filtré (1–2 jours)

> **Décision produit (MVP parents)** : le parent **ne choisit pas** les listes. Il paie et observe.  
> L’**enfant**, après son PIN, voit un catalogue **automatiquement filtré** selon son profil (`harmos_year`, `languages[]`).

### 5.1 Règle d’accès aux listes (enfant)

Une liste est **jouable** si **toutes** ces conditions sont vraies :

| Condition | Champ DB |
|-----------|----------|
| Publiée par l’éditeur | `lexigo_lists.published = true` |
| Catalogue plateforme | `lexigo_lists.is_platform_catalog = true` |
| Même année Harmos | `lexigo_lists.annee = String(child.harmos_year)` (ex. `"8"`) |
| Matière dans les langues de l’enfant | `lexigo_lists.subject IN child.languages` (ex. `Allemand`) |

Pas de `POST` parent « assigner une liste » au MVP.

### 5.2 API listes jouables

```
GET /api/child/:childId/play-lists     (session parent ou JWT enfant — étape 6)
```

- Vérifie que l’enfant appartient au parent (ou JWT enfant valide).
- Retourne un **résumé** par liste : `id`, `title`, `description`, `subject`, `annee`, `entryCount` — **sans** le corps `entries` (chargé au lancement Défi/Swipe via `/api/play/lists/:id` existant).
- Optionnel côté parent (lecture seule, dashboard étape 10) :

```
GET /api/me/children/:childId/available-lists
```

Même filtre ; sert à afficher « X listes disponibles pour Léa » sans action du parent.

### 5.3 Admin (toi — éditeur)

Garde **`/admin`** pour créer, remplir **Année** / **Matière** (`subject`), cocher **Publié**.

Sans listes `published` + métadonnées correctes, le catalogue enfant sera vide.

### 5.4 Table `child_list_assignments`

**Hors scope MVP parents.** Conservée dans le schéma pour la **phase enseignant** (le prof assigne des devoirs à sa classe). Ne pas implémenter d’UI ni de routes CRUD parent dessus.

### ✅ C’est bon si…

- Un enfant 8e Harmos, langue Allemand, voit **uniquement** les listes publiées `annee = "8"` et `subject = "Allemand"`.
- Le parent **n’a pas** de bouton « Assigner » ; son dashboard (étape 10) montre les listes **effectivement jouées** (via `lexigo_progress`), pas une sélection manuelle.
- `GET /api/child/:childId/play-lists` sans droits → **401/403**.

**Implémenté (v1)** — `GET /api/child/:childId/play-lists`, `GET /api/me/children/:childId/available-lists` ; filtre auto `published` + `annee` + `subject` ; aperçu lecture seule sur `/app` et `/app/children` (`ChildAvailableListsSection`).

---

## Étape 6 — Parcours enfant : PIN → jeu (2–3 jours)

### 6.1 Routes publiques « mode enfant »

| Route | Description |
|-------|-------------|
| `/child` | Choix du prénom (enfants du parent sur cet appareil — ou session parent préalable) |
| `/child/:childId/pin` | Saisie PIN |
| `/child/:childId/play` | Catalogue jeu filtré (**année + langues** du profil enfant) |

**Flux (Option A — foyer mémorisé)** :

1. Parent se connecte **une fois** sur l’appareil → sync foyer local (`localStorage`, **sans expiration**).
2. Enfant : **« Je suis un élève »** (`/child`) → prénom → PIN → **sans** session parent.
3. `POST /api/child/:id/verify-pin` : **PIN seul** + lockout DB (5 essais / 15 min).
4. Session enfant 24 h (`sessionStorage`) pour le catalogue et le jeu.

Le bouton **Réviser** (espace parent) mène aussi à `/child` — pratique si le parent est encore connecté.

### 6.2 Vérification PIN

```
POST /api/child/:childId/verify-pin   { pin }    ← pas de JWT parent
```

- Compare hash, compte les échecs (table ou Redis ; au MVP un compteur en DB suffit).
- Succès → JWT court durée **enfant** (claim `child_id`, `student_profile_id`) ou cookie session enfant.

### 6.3 Réutiliser le jeu existant

- `PlayDefiPage`, `PlaySwipePage` : inchangés visuellement.
- Catalogue enfant : appelle `GET /api/child/:childId/play-lists` (pas `GET /api/lists` admin).
- Passe `studentProfileId` dans le contexte React (`ChildSessionContext`).
- Ne pas exposer l’admin.

### ✅ C’est bon si…

- Enfant entre le bon PIN → catalogue **auto-filtré** → lance Défi sur une liste de son niveau / langue.
- Mauvais PIN 5 fois → message cooldown.

**Implémenté (v1)** — Option A : foyer `localStorage` persistant (pas de reconnexion parent périodique) ; `/child` public si foyer configuré ; `verify-pin` sans parent ; session enfant 24 h. Seul le **paywall** (essai / abonnement, étape 8) interrompt l’accès jeu.

### Règle — rétention des données locales (validée produit)

| Principe | Détail |
|----------|--------|
| **Pas d’expiration automatique** | Foyer + progression locale restent sur l’appareil en usage normal |
| **Enfant** | PIN ~24 h (`sessionStorage`) — sans action parent |
| **Purge volontaire** | Fermeture de compte parent → `clearAllLocalPlayData()` (`src/auth/localPlayData.ts`) + blocage serveur |
| **Progression enfant** | Clé `(student_profile_id, list_id)` en base — étape 7 ; plus de mélange entre frères/sœurs |

Le navigateur peut toujours effacer les données (réglages utilisateur) ; ce n’est pas géré par Lexigo.

---

## Étape 7 — Progression serveur (5–7 jours)

### 7.1 Identifier le stockage local actuel

Cherche dans le code :

- Clés `localStorage` (ex. `lexigo-swipe-progress`).
- Fichiers : `src/pages/play/swipe/*`, hooks de progression Défi.

### 7.2 API progression

```
GET  /api/play/progress?listId=
PUT  /api/play/progress?listId=   body: { swipe?, defi? }
```

- Clé : `(student_profile_id, list_id)`.
- Le client envoie le JWT enfant ou parent+child.

### 7.3 Stratégie de migration

1. Au chargement : **lire serveur** ; si vide, **importer** localStorage une fois puis effacer local.
2. À chaque fin de set / carte : **écrire serveur** (debounce 500 ms).

### 7.4 Garde `canPlay`

Avant chaque partie, le client appelle :

```
GET /api/me/access   → { canPlay: true|false, reason?, trialEndsAt? }
```

Logique serveur (option C) :

- `trialing` et `now < trial_started_at + 14 days` → OK
- `active` → OK
- sinon → `canPlay: false`

### ✅ C’est bon si…

- Tu révises sur un navigateur, te reconnectes sur un autre : la progression est la même.
- Après 14 jours simulés (modifier `trial_started_at` en DB), le jeu est bloqué.

**Implémenté (v1)** — `GET/PUT /api/play/progress?listId=` (JWT enfant, `lexigo_progress.swipe`) ; migration one-shot depuis `localStorage` ; debounce 500 ms ; `GET /api/play/access` + `GET /api/me/access` (essai 14 j / `active`). Défi : champ `defi` prêt, pas encore branché (pas de persistance locale Défi).

---

## Étape 8 — Stripe essai 14 j + abonnement (4–6 jours)

### 8.1 Checkout à l’inscription (recommandé)

1. Après création compte parent (ou 1er enfant), redirect vers **Stripe Checkout**.
2. Session avec `subscription_data.trial_period_days: 14` et les prix mensuel/annuel.
3. Webhook `checkout.session.completed` → enregistre `stripe_customer_id`, `subscription_status: trialing`.

### 8.2 Webhooks (route Fastify)

```
POST /api/webhooks/stripe   (raw body, signature Stripe)
```

Événements minimum :

- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`

Met à jour `profiles.subscription_status`.

### 8.3 Portail client

Lien « Gérer mon abonnement » → Stripe Customer Portal (`billingPortal.sessions.create`).

### ✅ C’est bon si…

- Carte test Stripe `4242…` → essai actif dans Supabase.
- En mode test, tu peux terminer l’essai depuis le dashboard Stripe → statut `expired_trial` → paywall.

**Implémenté (v1)** — `POST /api/me/billing/checkout` (mensuel/annuel, essai 14 j si jamais commencé) ; `POST /api/me/billing/portal` ; `POST /api/webhooks/stripe` (checkout, subscription updated/deleted, payment failed) ; section **Abonnement** sur `/app` ; bannière jours restants (shell parent). Webhook local : `stripe listen --forward-to localhost:3001/api/webhooks/stripe`.

---

## Étape 9 — Paywall strict (2–3 jours)

### 9.1 Écran parent `/app/subscribe`

- Message : essai terminé.
- Boutons : s’abonner (Checkout) / gérer abonnement.

### 9.2 Écran enfant

- Si `!canPlay` : illustration simple + « Demande à ton parent de s’abonner ».
- Aucun accès Défi/Swipe (garde aussi côté **API** : 403 sur progress et play).

### 9.3 Bandeau essai

- Composant `TrialBanner` dans le shell parent : « Essai — X jours restants ».
- Calcul : `14 - daysSince(trial_started_at)`.

### ✅ C’est bon si…

- Impossible de tricher en modifiant l’URL : l’API refuse sans abonnement actif.

**Implémenté (v1)** — `/app/subscribe` ; `TrialBanner` (shell parent) ; `PlayPaywallScreen` (enfant + parent) ; garde `RequirePlayAccess` sur `/defi` et `/swipe` ; catalogue enfant bloqué ; middleware `enforcePlayAccess` sur `/api/play/lists/:id`, listes enfant, progression Fusée ; pas de repli snapshot si 403.

---

## Étape 10 — Dashboard parent + rappels (3–4 jours)

### 10.1 Dashboard `/app`

- Par enfant : **listes jouées** (depuis `lexigo_progress`), dernière activité, % mots maîtrisés (données Swipe/Défi).
- Aperçu optionnel : « N listes disponibles » (filtre profil enfant, **lecture seule**).
- Réutilise la logique métier existante (`firstAttemptKnown`, etc.) côté serveur si possible.

**Implémenté (v1)** — `GET /api/me/dashboard` ; cartes par enfant sur `/app` (`ChildDashboardCard`) : listes jouées, dernière activité, badge « A révisé cette semaine », maîtrise Swipe (% rétention 1ʳᵉ tentative), listes disponibles ; service `parentDashboardService` + `swipeListMasteryPct` côté serveur.

### 10.2 Emails (optionnel MVP)

- Supabase Auth emails OU Resend/SendGrid.
- J-3 et J-1 avant fin d’essai (cron Supabase Edge ou job manuel au début).

**Partiel (v1)** — rappels **in-app** via `TrialBanner` (J-3/J-1 : alerte warning + lien abonnement) ; emails automatiques non branchés.

### ✅ C’est bon si…

- Un parent voit en un coup d’œil si l’enfant a révisé cette semaine.

---

## Étape 11 — Conformité & mise en production (1–2 semaines)

### 11.1 Documents légaux

- Politique de confidentialité (parent, données enfants, hébergement EU).
- CGU / mentions légales.
- Page « Comment nous contacter ».

### 11.2 Déploiement

**Site production :** [https://skolia.ch](https://skolia.ch) — guides : [`guide-pas-a-pas-skolia-ch.md`](guide-pas-a-pas-skolia-ch.md) (pas à pas) · [`deploiement-infomaniak.md`](deploiement-infomaniak.md) (référence).

| Composant | Où |
|-----------|-----|
| Frontend React | Infomaniak (nginx → `dist/`) |
| API Fastify | Même serveur (proxy `/api`) |
| DB + Auth | Supabase EU |
| Webhooks Stripe | `https://skolia.ch/api/webhooks/stripe` |

Variables prod : `APP_URL=https://skolia.ch` ; Supabase redirect `https://skolia.ch/**`.

### 11.3 Bêta

- 10–20 familles.
- Feedback : onboarding, PIN enfant, clarté paywall J14.
- **Ne pas** ouvrir phase enseignants avant socle stable.

### ✅ C’est bon si…

- Une famille réelle peut s’inscrire, essayer 14 j, payer, et réviser sur tablette + téléphone.

---

## Ordre des dossiers à créer (résumé technique)

```
src/
  lib/supabaseClient.ts
  auth/RequireParentAuth.tsx
  auth/ChildSessionContext.tsx
  pages/parent/ParentSignupPage.tsx
  pages/parent/ParentLoginPage.tsx
  pages/parent/ParentDashboardPage.tsx
  pages/parent/ParentChildrenListPage.tsx
  pages/parent/SubscribePage.tsx
  pages/child/ChildSelectPage.tsx
  pages/child/ChildPinPage.tsx
  pages/child/ChildPlayCatalogPage.tsx
server/src/
  routes/me.ts          # children, access
  routes/child.ts       # verify-pin, play-lists (catalogue filtré)
  routes/progress.ts
  routes/webhooks/stripe.ts
  middleware/auth.ts
  store/pgListStore.ts
scripts/
  migrate-lists-to-db.mjs
```

---

## Ce que tu ne fais PAS dans ce MVP

- Comptes enseignant / école
- **Assignation manuelle de listes par le parent** (l’enfant choisit dans le catalogue filtré)
- Création de listes par le parent
- Multi-modules hors Lexigo
- SSO cantonal
- App mobile native (le web responsive suffit)

Prévois-les dans le **schéma** (`student_profiles`, `organizations` nullable) sans les coder.

---

## Routine de travail conseillée

1. **Une étape à la fois** — valide la checklist avant la suivante.
2. **Commit git** à chaque étape terminée (ex. `feat(auth): parent signup and JWT`).
3. **Tester à deux rôles** : onglet parent + onglet navigation privée enfant.
4. **Garder l’admin JSON** fonctionnel pour toi jusqu’à l’étape 2 terminée.

---

## Prochaine action concrète (aujourd’hui)

→ **Étape 0** : crée Supabase + Stripe, remplis `.env`.  
→ **Étape 1** : exécute le SQL des tables dans Supabase.

Quand l’étape 0–1 est faite, repasse en mode Agent et demande : *« Implémente l’étape 2 : migration listes vers Postgres »* — on le fera fichier par fichier dans ton repo.

---

*Guide v1.1 — 29 mai 2026 — catalogue auto-filtré (sans assignation parent)*
