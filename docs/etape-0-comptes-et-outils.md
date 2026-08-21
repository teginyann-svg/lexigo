# Étape 0 — Comptes et outils (détaillé)

**Objectif :** avoir Supabase (auth + base EU) et Stripe (paiements test) prêts, avec un fichier `.env` local rempli — **sans écrire de code applicatif**.

**Durée :** 2 à 4 heures la première fois (vérifications Stripe CH incluses).

**Ensuite :** étape 1 du guide → créer les tables SQL dans Supabase.  
**Mise en ligne skolia.ch :** [`guide-pas-a-pas-skolia-ch.md`](guide-pas-a-pas-skolia-ch.md).

---

## Sommaire

1. [Avant de commencer](#1-avant-de-commencer)
2. [Supabase — projet et clés](#2-supabase--projet-et-clés)
3. [Supabase — Auth email (et Google optionnel)](#3-supabase--auth-email-et-google-optionnel)
4. [Supabase — URLs de redirection (dev)](#4-supabase--urls-de-redirection-dev)
5. [Stripe — compte et mode test](#5-stripe--compte-et-mode-test)
6. [Stripe — produit et prix (CHF)](#6-stripe--produit-et-prix-chf)
7. [Stripe — essai 14 jours](#7-stripe--essai-14-jours)
8. [Stripe — Customer Portal](#8-stripe--customer-portal)
9. [Stripe — clés API](#9-stripe--clés-api)
10. [Stripe — webhook (préparation, sans code)](#10-stripe--webhook-préparation-sans-code)
11. [Fichier `.env` dans Lexigo](#11-fichier-env-dans-lexigo)
12. [Vérifications finales](#12-vérifications-finales)
13. [Erreurs fréquentes](#13-erreurs-fréquentes)

---

## 1. Avant de commencer

### Ce dont tu as besoin

- Un **email** pour Supabase et Stripe (peut être le même).
- Navigateur récent.
- Le dépôt Lexigo ouvert localement : `/Volumes/Projets/Program/Skolia/Lexigo`.
- **Ne pas** committer `.env` (déjà dans `.gitignore`).

### Ce que l’étape 0 ne fait pas

- Pas de tables SQL (→ étape 1).
- Pas de `npm install @supabase/supabase-js` (→ étape 3).
- Pas de webhook fonctionnel en local (→ étape 8 ; ici tu prépares seulement le produit et les prix).

### Nommage recommandé

| Service | Nom affiché |
|---------|-------------|
| Projet Supabase | `lexigo-platform` ou `lexigo-dev` |
| Produit Stripe | `Famille Lexigo` |

---

## 2. Supabase — projet et clés

### 2.1 Créer l’organisation et le projet

1. Va sur [https://supabase.com/dashboard](https://supabase.com/dashboard).
2. **Sign up** ou connexion.
3. **New organization** (ex. `Lexigo` ou ton nom).
4. **New project** :
   - **Name :** `lexigo-dev` (ou `lexigo-platform`).
   - **Database password :** génère un mot de passe fort → **enregistre-le** dans un gestionnaire de mots de passe (tu en auras besoin pour Postgres direct, pas pour l’app au quotidien).
   - **Region :** choisis **Europe** — de préférence **Frankfurt (eu-central-1)** ou la région EU la plus proche de la Suisse.
   - **Plan :** Free suffit pour le MVP.

5. Attends 1–2 minutes que le projet soit **Active**.

### 2.2 Récupérer les clés API

1. Dans le projet : **Project Settings** (icône engrenage en bas à gauche).
2. Menu **API**.
3. Copie et note dans un fichier brouillon (pas encore commité) :

| Variable Lexigo | Où la trouver dans Supabase |
|-----------------|----------------------------|
| `SUPABASE_URL` | **Project URL** (ex. `https://xxxxx.supabase.co`) |
| `SUPABASE_ANON_KEY` | **Project API keys** → `anon` `public` |
| `SUPABASE_SERVICE_ROLE_KEY` | **Project API keys** → `service_role` `secret` |

### 2.3 Règles de sécurité des clés

| Clé | Où l’utiliser | Danger si exposée |
|-----|---------------|-------------------|
| `anon` | Frontend React (`VITE_SUPABASE_ANON_KEY`) | Limitée par RLS si tu configures bien les policies |
| `service_role` | **Serveur Fastify uniquement** | Contourne RLS — **jamais** dans le frontend, jamais sur GitHub |

---

## 3. Supabase — Auth email (et Google optionnel)

### 3.1 Activer l’email / mot de passe

1. Menu **Authentication** → **Providers**.
2. **Email** : activé par défaut.
3. Pour le **MVP**, réglages pragmatiques :
   - **Confirm email** : tu peux laisser **activé** (plus propre) ou **désactivé** en dev pour aller plus vite — réactive avant la bêta publique.
   - **Secure email change** : activé.

**Mot de passe oublié** (front : `/login/forgot` → email → `/login/reset-password`) : voir le guide détaillé [`integration-espace-parent-skolia.md`](integration-espace-parent-skolia.md) (redirect URLs Supabase obligatoires).

### 3.2 Modèle d’inscription parent

- Un parent = un compte `auth.users` Supabase.
- Plus tard (étape 1) : une ligne `profiles` avec `role = 'parent'`.
- Les **enfants** ne sont **pas** des comptes Supabase au MVP — seulement des lignes `children` + PIN.

### 3.3 Google (optionnel, phase 0 ou 3)

1. **Authentication** → **Providers** → **Google** → Enable.
2. Tu auras besoin d’un projet [Google Cloud Console](https://console.cloud.google.com/) :
   - OAuth client ID (Web).
   - Authorized redirect URI : copie celle affichée par Supabase (ex. `https://xxxxx.supabase.co/auth/v1/callback`).
3. Colle Client ID + Secret dans Supabase.

Tu peux **reporter Google** à l’étape 3 si tu veux avancer plus vite avec email seul.

---

## 4. Supabase — URLs de redirection (dev)

1. **Authentication** → **URL Configuration**.
2. **Site URL** (dev) : `http://localhost:5173`
3. **Redirect URLs** — ajoute au minimum :

```
http://localhost:5173
http://localhost:5173/**
http://127.0.0.1:5173
http://127.0.0.1:5173/**
http://localhost:5173/login/reset-password
http://127.0.0.1:5173/login/reset-password
```

4. **Production** ([skolia.ch](https://skolia.ch)) — ajoute aussi :

```
https://skolia.ch
https://skolia.ch/**
https://skolia.ch/login/reset-password
```

5. **Site URL** en production : `https://skolia.ch` (tu peux laisser localhost pour le dev et basculer au déploiement, ou utiliser deux environnements Supabase).

Sans ces URLs, la connexion après inscription ou le **lien « mot de passe oublié »** peut échouer (redirect refusé par Supabase).

Checklist complète espace parent : [`integration-espace-parent-skolia.md`](integration-espace-parent-skolia.md).

---

## 5. Stripe — compte et mode test

### 5.1 Créer le compte

1. [https://dashboard.stripe.com/register](https://dashboard.stripe.com/register)
2. Pays : **Suisse** (facturation et conformité).
3. Complète le profil business — tu peux rester en **mode test** longtemps avant d’activer les paiements réels.

### 5.2 Mode test vs live

- En haut du dashboard : interrupteur **Test mode** / **Live mode**.
- **Tout l’étape 0 se fait en Test mode** (données et cartes fictives).
- Les clés commencent par `sk_test_` et `pk_test_`.

### 5.3 Compte Stripe en Suisse (à prévoir, pas bloquant pour l’étape 0)

- **TVA** : si tu dépasses le seuil suisse, tu devras configurer la TVA dans Stripe (paramètres Taxes) — pas nécessaire pour coder en local.
- **CHF** : Stripe supporte CHF ; crée les prix en **CHF** dès le départ.
- **Activation Live** : Stripe demandera identité / IBAN avant d’encaisser de vrais paiements — fais-le quand tu approches la bêta payante.

---

## 6. Stripe — produit et prix (CHF)

### 6.1 Créer le produit

1. **Product catalog** → **+ Add product**.
2. **Name :** `Famille Lexigo`
3. **Description (optionnel) :** `Révision vocabulaire langues — jusqu’à 3 enfants`
4. **Image :** optionnel.

### 6.2 Prix mensuel

1. Sur le produit → **Add another price** (ou lors de la création).
2. **Pricing model :** Standard pricing.
3. **Price :** `12.00` **CHF**.
4. **Billing period :** Monthly (recurring).
5. Enregistre.

6. Ouvre le prix créé → copie l’**Price ID** (commence par `price_…`) → ce sera `STRIPE_PRICE_MONTHLY`.

### 6.3 Prix annuel

1. **Add another price** sur le même produit.
2. **Price :** `120.00` **CHF** (équivalent ~2 mois offerts sur 12 CHF/mois).
3. **Billing period :** Yearly.
4. Copie le **Price ID** → `STRIPE_PRICE_YEARLY`.

### 6.4 Vérification

Dans le produit tu dois voir **2 prix récurrents** en CHF, tous deux liés à « Famille Lexigo ».

---

## 7. Stripe — essai 14 jours

Tu appliqueras l’essai de **deux façons** (choisis une stratégie principale à l’étape 8) :

### Option A — Essai sur l’abonnement (recommandée)

Lors du **Checkout** (code étape 8), tu passeras :

```js
subscription_data: {
  trial_period_days: 14,
}
```

**En étape 0 :** rien à cliquer de plus ; note juste que l’essai n’est **pas** un produit séparé, c’est une option du Checkout.

### Option B — Prix avec trial dans le Dashboard

1. Édite un prix → section **Free trial** → `14 days`.
2. Moins flexible si tu changes de stratégie plus tard.

**Alignement produit (option C) :** le parent a tout débloqué pendant 14 jours ; ton app vérifie aussi `trial_started_at` côté Supabase pour le paywall si Stripe et l’app se désynchronisent.

---

## 8. Stripe — Customer Portal

Permet au parent d’annuler, changer de carte, télécharger les factures.

1. **Settings** → **Billing** → **Customer portal**.
2. **Activate** / configure le portail.
3. Coche au minimum :
   - Update payment method
   - Cancel subscription
   - View invoice history
4. **Products** : autorise les prix « Famille Lexigo » (mensuel + annuel).
5. **Save**.

Tu utiliseras l’API `billingPortal.sessions.create` à l’étape 8 ; pas besoin de code maintenant.

---

## 9. Stripe — clés API

1. **Developers** → **API keys**.
2. En **Test mode**, copie :

| Variable Lexigo | Clé Stripe |
|-----------------|------------|
| `STRIPE_SECRET_KEY` | **Secret key** (`sk_test_…`) — serveur uniquement |
| `VITE_STRIPE_PUBLISHABLE_KEY` | **Publishable key** (`pk_test_…`) — frontend (étape 8) |

3. **Ne commite jamais** la secret key.

---

## 10. Stripe — webhook (préparation, sans code)

En étape 0 tu peux **noter** l’URL future ; le webhook réel viendra à l’**étape 8** quand Fastify exposera `POST /api/webhooks/stripe`.

### URL cible (production)

```
https://skolia.ch/api/webhooks/stripe
```

### En local (étape 8)

Tu utiliseras la CLI Stripe :

```bash
stripe listen --forward-to localhost:3001/api/webhooks/stripe
```

La CLI affichera un `whsec_…` → `STRIPE_WEBHOOK_SECRET`.

### Événements à cocher plus tard (dashboard ou CLI)

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`

**Pour l’étape 0 :** installe la CLI si tu veux ([Stripe CLI](https://stripe.com/docs/stripe-cli)) — optionnel aujourd’hui.

```bash
# macOS (Homebrew)
brew install stripe/stripe-cli/stripe
stripe login
```

---

## 11. Fichier `.env` dans Lexigo

### 11.1 Créer le fichier

À la racine du projet :

```bash
cd /Volumes/Projets/Program/Skolia/Lexigo
cp .env.example .env
```

### 11.2 Remplir (exemple — remplace par tes vraies valeurs)

```env
# --- Existant Lexigo (garde tes valeurs) ---
HOST="127.0.0.1"
PORT="3001"
LEXIGO_DESKTOP_BACKUP="1"
LEXIGO_ENABLE_PROJECT_EXPORT="0"

# --- Supabase (étape 0) ---
SUPABASE_URL="https://XXXXXXXX.supabase.co"
SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...."

# Frontend (préfixe VITE_ obligatoire pour Vite — utilisé à partir de l’étape 3)
VITE_SUPABASE_URL="https://XXXXXXXX.supabase.co"
VITE_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...."

# --- Stripe (étape 0 — clés TEST) ---
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET=""
STRIPE_PRICE_MONTHLY="price_..."
STRIPE_PRICE_YEARLY="price_..."
VITE_STRIPE_PUBLISHABLE_KEY="pk_test_..."

# --- URLs app (étape 0) ---
# Dev :
APP_URL="http://localhost:5173"
API_URL="http://127.0.0.1:3001"
# Prod (skolia.ch) :
# APP_URL="https://skolia.ch"
```

**Note :** `SUPABASE_URL` et `VITE_SUPABASE_URL` sont identiques ; `ANON_KEY` idem. Le duplicata évite de mélanger variables serveur et Vite.

`STRIPE_WEBHOOK_SECRET` peut rester vide jusqu’à l’étape 8.

### 11.3 Mettre à jour `.env.example`

Le fichier `.env.example` du repo contient les **noms** des variables sans secrets — pour ton équipe / futur toi. Ne y mets jamais de vraies clés.

---

## 12. Vérifications finales

Coche quand c’est fait :

### Supabase

- [ ] Projet **Active**, région **EU**
- [ ] `SUPABASE_URL` + `anon` + `service_role` copiés dans `.env`
- [ ] Provider **Email** activé
- [ ] **Site URL** dev = `http://localhost:5173` (prod = `https://skolia.ch`)
- [ ] **Redirect URLs** localhost + `https://skolia.ch` + `https://skolia.ch/**`

### Stripe (mode Test)

- [ ] Produit **Famille Lexigo** créé
- [ ] Prix **12 CHF / mois** → `STRIPE_PRICE_MONTHLY` = `price_…`
- [ ] Prix **120 CHF / an** → `STRIPE_PRICE_YEARLY` = `price_…`
- [ ] **Customer portal** activé
- [ ] `sk_test_…` et `pk_test_…` dans `.env`

### Lexigo

- [ ] Fichier `.env` présent à la racine
- [ ] `.env` **non** suivi par git (`git status` ne doit pas lister `.env`)
- [ ] Tu as un **backup** des clés (gestionnaire de mots de passe)

### Test manuel rapide (sans code Lexigo)

**Supabase — utilisateur test**

1. **Authentication** → **Users** → **Add user** → email + mot de passe.
2. L’utilisateur apparaît dans la liste → Auth fonctionne côté cloud.

**Stripe — carte test (pour plus tard)**

Quand le Checkout existera, carte : `4242 4242 4242 4242`, date future, CVC quelconque.

---

## 13. Erreurs fréquentes

| Problème | Cause probable | Solution |
|----------|----------------|----------|
| Redirect invalide après login | URLs manquantes dans Supabase | § 4 |
| `service_role` dans le frontend | Mauvaise variable Vite | Seulement `VITE_SUPABASE_ANON_KEY` côté React |
| Prix en EUR au lieu de CHF | Mauvaise devise à la création | Recrée les prix en CHF |
| Webhook qui échoue en local | Pas de CLI / mauvais secret | `stripe listen` étape 8 |
| `.env` ignoré par Vite | Pas de préfixe `VITE_` | Variables frontend en `VITE_*` |
| Commit accidentel des clés | `.env` ajouté à git | `git rm --cached .env` + rotation des clés dans Supabase/Stripe |

---

## Après l’étape 0

→ **Étape 1** : ouvre `docs/guide-implementation-mvp-parents.md`, section « Étape 1 », exécute le SQL des tables dans Supabase.

Quand c’est fait, demande : *« Je suis à l’étape 1, aide-moi pour le SQL »*.

---

*Document détaillé — étape 0 — Lexigo MVP parents — 29 mai 2026*
