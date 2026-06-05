# Guide pas à pas — Mettre Skolia en ligne (skolia.ch)

Ce guide te mène **de zéro à skolia.ch en production**, étape par étape.  
Durée estimée la première fois : **1 à 2 jours** (comptes, config, déploiement, tests).

**Références complémentaires :**

| Sujet | Document |
|-------|----------|
| Architecture & nginx | [`deploiement-infomaniak.md`](deploiement-infomaniak.md) |
| Comptes Supabase / Stripe (détail) | [`etape-0-comptes-et-outils.md`](etape-0-comptes-et-outils.md) |
| Espace parent (auth, mot de passe oublié) | [`integration-espace-parent-skolia.md`](integration-espace-parent-skolia.md) |
| MVP fonctionnel | [`guide-implementation-mvp-parents.md`](guide-implementation-mvp-parents.md) |

---

## Vue d’ensemble

```
Phase 1–2   Supabase (compte, clés) + Stripe
Phase 3–4   .env local + build sur ton Mac
Phase 5–8   Infomaniak : domaine, fichiers, nginx, API Node
Phase 9     Migrations SQL Supabase + config prod + webhook Stripe
Phase 10    Tests finaux
```

> **Migrations SQL** : exécutées **à la fin** (phase 9), une fois le site déployé et l’API accessible — pas au début.

**Ce dont tu as besoin :**

- [ ] Domaine **skolia.ch** chez Infomaniak
- [ ] Un **VPS ou Cloud** Infomaniak (nginx + Node) — ou hébergement Web + Node sur le **même domaine**
- [ ] Compte **Supabase** (région EU)
- [ ] Compte **Stripe** (Suisse)
- [ ] Node.js LTS sur ton Mac (pour builder)
- [ ] Accès SSH au serveur (VPS) ou Manager Infomaniak

---

## Phase 1 — Supabase

### Étape 1.1 — Créer le projet

1. Va sur [supabase.com](https://supabase.com) → **New project**.
2. Région : **Europe (Frankfurt)** ou autre **EU**.
3. Note le mot de passe base de données (garde-le dans un gestionnaire de mots de passe).

### Étape 1.2 — Récupérer les clés

1. **Project Settings** → **API**.
2. Copie :
   - **Project URL** → `SUPABASE_URL` / `VITE_SUPABASE_URL`
   - **anon / publishable key** → `VITE_SUPABASE_PUBLISHABLE_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (**secret**, serveur uniquement)

### Étape 1.3 — Activer l’auth email

1. **Authentication** → **Providers** → **Email** : activé.
2. (Optionnel) désactive « Confirm email » en dev si tu veux tester plus vite.

### Étape 1.4 — URLs de redirection

1. **Authentication** → **URL Configuration**.
2. **Site URL** (dev pour l’instant) : `http://localhost:5173`
3. **Redirect URLs** — ajoute :

```
http://localhost:5173
http://localhost:5173/**
https://skolia.ch
https://skolia.ch/**
```

> Les **migrations SQL** (tables `profiles`, `children`, …) viennent en **phase 9**, après le déploiement.  
> **Site URL** prod = `https://skolia.ch` aussi en phase 9.

**✅ Phase 1 OK si :** projet Supabase actif, clés copiées, auth email activée, redirects configurés.

---

## Phase 2 — Stripe

### Étape 2.1 — Compte et mode test

1. [dashboard.stripe.com](https://dashboard.stripe.com) → compte **Suisse**.
2. Reste en **mode Test** jusqu’à la bêta validée.

### Étape 2.2 — Produit et prix

1. **Product catalog** → **Add product** (ex. « Famille Skolia »).
2. Crée deux prix :
   - Mensuel (ex. 12 CHF / mois) → note `price_…`
   - Annuel (ex. 120 CHF / an) → note `price_…`

### Étape 2.3 — Clés API

1. **Developers** → **API keys**.
2. Copie :
   - **Secret key** `sk_test_…` → `STRIPE_SECRET_KEY`
   - **Publishable key** `pk_test_…` → `VITE_STRIPE_PUBLISHABLE_KEY`

### Étape 2.4 — Customer Portal

1. **Settings** → **Billing** → **Customer portal** → **Activate**.

### Étape 2.5 — Webhook (plus tard, étape 9.2)

Tu configureras le webhook **après** que l’API soit accessible sur `https://skolia.ch`.

**✅ Phase 2 OK si :** tu as les 4 valeurs Stripe dans un fichier notes (`sk_`, `pk_`, `price_` × 2).

---

## Phase 3 — Projet local (.env + test)

### Étape 3.1 — Fichier `.env`

À la racine du dépôt :

```bash
cd /chemin/vers/Lexigo
cp .env.example .env
```

Remplis `.env` (exemple dev) :

```env
HOST="127.0.0.1"
PORT="3001"
LEXIGO_DESKTOP_BACKUP="1"

SUPABASE_URL="https://XXXX.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJ..."
VITE_SUPABASE_URL="https://XXXX.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJ..."

STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET=""          # vide pour l’instant
STRIPE_PRICE_MONTHLY="price_..."
STRIPE_PRICE_YEARLY="price_..."
VITE_STRIPE_PUBLISHABLE_KEY="pk_test_..."

APP_URL="http://localhost:5173"
```

### Étape 3.2 — Installer le projet

```bash
npm install
```

> `npm run verify:supabase` — à lancer **après les migrations** (phase 9.2).

### Étape 3.3 — Tester en local (sans migrations)

Terminal 1 :

```bash
npm run server:dev
```

Terminal 2 :

```bash
npm run dev
```

Ouvre `http://localhost:5173` et vérifie **sans base migrée** :

- [ ] Page d’accueil / catalogue cours
- [ ] Cours → Math → Fusée Multiplication (mode invité)

Les fonctions **parent** (inscription, enfants, progression serveur) seront testées **après les migrations** (phase 10).

### Étape 3.4 — Webhook Stripe en local (optionnel)

Si tu testes l’abonnement en dev :

```bash
brew install stripe/stripe-cli/stripe
stripe login
stripe listen --forward-to localhost:3001/api/webhooks/stripe
```

Copie le `whsec_…` affiché → `STRIPE_WEBHOOK_SECRET` dans `.env`, redémarre l’API.

**✅ Phase 3 OK si :** l’app démarre en local et la navigation cours / Fusée fonctionne.

---

## Phase 4 — Build de production

### Étape 4.1 — Variables de build

Dans `.env`, assure-toi que les `VITE_*` pointent vers **Supabase prod** (même projet que le serveur).

### Étape 4.2 — Lancer le build

```bash
npm ci
VITE_USE_HISTORY_ROUTER=1 npm run build
```

Le dossier **`dist/`** est créé (HTML, JS, CSS, assets).

### Étape 4.3 — Vérifier le build localement (optionnel)

```bash
# Terminal 1 — API
npm run server

# Terminal 2 — preview du front (autre port)
npm run preview
```

**✅ Phase 4 OK si :** `dist/index.html` existe et le build se termine sans erreur.

---

## Phase 5 — Infomaniak : domaine et serveur

### Étape 5.1 — DNS skolia.ch

Dans **Manager Infomaniak** → domaine **skolia.ch** :

1. Pointe **skolia.ch** et **www.skolia.ch** vers l’IP de ton VPS (enregistrement **A**).
2. Attends la propagation DNS (quelques minutes à quelques heures).

### Étape 5.2 — Préparer le serveur

Sur le VPS (SSH) :

```bash
# Exemple Ubuntu/Debian
sudo apt update && sudo apt install -y nginx nodejs npm git
node -v   # v18+ ou v20 LTS recommandé
```

Installe **PM2** pour garder l’API en marche :

```bash
sudo npm install -g pm2
```

### Étape 5.3 — Créer le dossier applicatif

```bash
sudo mkdir -p /var/www/skolia
sudo chown $USER:$USER /var/www/skolia
```

**✅ Phase 5 OK si :** `ping skolia.ch` répond avec la bonne IP.

---

## Phase 6 — Déployer le code

### Étape 6.1 — Transférer les fichiers

**Option A — Git (recommandé)**

Sur le serveur :

```bash
cd /var/www/skolia
git clone https://github.com/TON-ORG/Lexigo.git .
npm ci --omit=dev
```

Puis copie le **`dist/`** buildé sur ton Mac (rsync) **ou** rebuild sur le serveur si Node suffisant :

```bash
VITE_USE_HISTORY_ROUTER=1 npm run build
```

**Option B — rsync depuis ton Mac**

```bash
rsync -avz --exclude node_modules --exclude .git \
  ./dist/ user@TON-SERVEUR:/var/www/skolia/dist/

rsync -avz --exclude node_modules \
  ./server/ ./package.json ./package-lock.json \
  user@TON-SERVEUR:/var/www/skolia/
```

Sur le serveur : `cd /var/www/skolia && npm ci --omit=dev`

### Étape 6.2 — Fichier `.env` sur le serveur

Crée `/var/www/skolia/.env` (**jamais dans Git**) :

```env
HOST="127.0.0.1"
PORT="3001"
LEXIGO_DESKTOP_BACKUP="0"

SUPABASE_URL="https://XXXX.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJ..."

STRIPE_SECRET_KEY="sk_test_..."      # ou sk_live_... en prod
STRIPE_WEBHOOK_SECRET="whsec_..."    # étape 9.2
STRIPE_PRICE_MONTHLY="price_..."
STRIPE_PRICE_YEARLY="price_..."

APP_URL="https://skolia.ch"
```

> Les `VITE_*` ne sont **pas** nécessaires sur le serveur — elles sont déjà dans le JS buildé dans `dist/`.

**✅ Phase 6 OK si :** `/var/www/skolia/dist/index.html` et `server/src/index.ts` sont présents.

---

## Phase 7 — nginx

### Étape 7.1 — Configurer le site

Crée `/etc/nginx/sites-available/skolia.ch` :

```nginx
server {
  listen 80;
  server_name skolia.ch www.skolia.ch;
  return 301 https://$host$request_uri;
}

server {
  listen 443 ssl;
  server_name skolia.ch www.skolia.ch;
  root /var/www/skolia/dist;

  # Certificats — chemins Infomaniak / Let's Encrypt
  ssl_certificate     /etc/letsencrypt/live/skolia.ch/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/skolia.ch/privkey.pem;

  location /api/ {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

Active le site :

```bash
sudo ln -s /etc/nginx/sites-available/skolia.ch /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Étape 7.2 — HTTPS

Via **Manager Infomaniak** ou **certbot** :

```bash
sudo certbot --nginx -d skolia.ch -d www.skolia.ch
```

**✅ Phase 7 OK si :** `https://skolia.ch` affiche la page (même si l’API n’est pas encore démarrée).

---

## Phase 8 — Lancer l’API Node

### Étape 8.1 — Démarrer avec PM2

```bash
cd /var/www/skolia
pm2 start npm --name skolia-api -- run server
pm2 save
pm2 startup   # suivre les instructions affichées
```

### Étape 8.2 — Vérifier l’API

```bash
curl -s https://skolia.ch/api/me
```

Attendu : réponse **401** (non autorisé) — c’est normal, l’API répond.

**✅ Phase 8 OK si :** pas de 502 Bad Gateway sur `/api/…`.

---

## Phase 9 — Migrations Supabase + config prod

> **Go-live données** : c’est ici que la base Supabase reçoit le schéma applicatif.  
> Fais-le **après** que `https://skolia.ch` et `/api` répondent (phases 7–8).

### Étape 9.1 — Exécuter les migrations SQL

1. Supabase → **SQL Editor** → **New query**.
2. Colle et exécute **dans l’ordre** :
   - `supabase/migrations/001_lexigo_platform_schema.sql`
   - `supabase/migrations/002_skolia_game_progress.sql`
3. Vérifie qu’il n’y a pas d’erreur rouge.
4. **Table Editor** : tu dois voir `profiles`, `children`, `lexigo_lists`, `skolia_game_progress`, …

### Étape 9.2 — Vérifier le schéma (optionnel, depuis ton Mac)

```bash
npm run verify:supabase
```

Attendu : message de succès.

### Étape 9.3 — Supabase : Site URL production

1. **Authentication** → **URL Configuration**.
2. **Site URL** : `https://skolia.ch`
3. Vérifie que `https://skolia.ch/**` est dans **Redirect URLs**.

### Étape 9.4 — Stripe : webhook production

1. **Developers** → **Webhooks** → **Add endpoint**.
2. URL : `https://skolia.ch/api/webhooks/stripe`
3. Événements :
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Copie le **Signing secret** `whsec_…` → `STRIPE_WEBHOOK_SECRET` dans `.env` serveur.
5. Redémarre l’API : `pm2 restart skolia-api`

**✅ Phase 9 OK si :** tables créées, `verify:supabase` OK, Site URL prod, webhook Stripe actif.

---

## Phase 10 — Tests finaux sur skolia.ch

> À faire **après la phase 9** (migrations en place).

Coche chaque test :

### Navigation

- [ ] `https://skolia.ch` s’ouvre (pas de `#` dans l’URL)
- [ ] Rechargement direct sur `https://skolia.ch/app` → pas de 404
- [ ] Cours → Mathématiques → Fusée Multiplication

### Compte parent

- [ ] Inscription (`/signup`)
- [ ] Connexion (`/login`)
- [ ] Création d’un profil enfant (PIN)
- [ ] Progression Fusée sauvegardée après refresh (connecté)

### Abonnement (mode test Stripe)

- [ ] Bouton s’abonner visible dans `/app`
- [ ] Checkout Stripe s’ouvre
- [ ] Retour sur skolia.ch après paiement test
- [ ] Statut abonnement mis à jour (webhook)

### Sécurité

- [ ] `.env` absent du dépôt Git
- [ ] `LEXIGO_DESKTOP_BACKUP=0` sur le serveur
- [ ] HTTPS actif (cadenas navigateur)

**🎉 Skolia est en ligne.**

---

## Phase 11 — Mettre à jour le site (déploiements suivants)

À chaque nouvelle version :

```bash
# Sur ton Mac
git pull
npm ci
VITE_USE_HISTORY_ROUTER=1 npm run build

# Transférer dist/ + éventuellement server/
rsync -avz ./dist/ user@SERVEUR:/var/www/skolia/dist/

# Si le backend a changé
rsync -avz ./server/ user@SERVEUR:/var/www/skolia/server/
ssh user@SERVEUR "cd /var/www/skolia && pm2 restart skolia-api"
```

Si tu as changé une variable `VITE_*` : **rebuild obligatoire** avant rsync de `dist/`.

---

## Aide rapide — Problèmes fréquents

| Symptôme | Solution |
|----------|----------|
| 404 sur `/app` au refresh | nginx : `try_files $uri $uri/ /index.html;` + build avec `VITE_USE_HISTORY_ROUTER=1` |
| Page blanche | Console navigateur ; vérifier que `dist/assets/` est bien déployé |
| API 502 | `pm2 logs skolia-api` ; vérifier `.env` et port 3001 |
| Login échoue (redirect) | Supabase Redirect URLs : `https://skolia.ch/**` |
| Abonnement ne se met pas à jour | Webhook Stripe + `STRIPE_WEBHOOK_SECRET` + `pm2 restart` |
| Ancienne version visible | Hard refresh (Cmd+Shift+R) |

Dépannage détaillé : [`deploiement-infomaniak.md` §7](deploiement-infomaniak.md#7-dépannage).

---

## Checklist récapitulative

```
Phase 1  Supabase compte + clés + auth + redirect URLs
Phase 2  Stripe produit + prix + clés
Phase 3  .env local + test navigation (sans migrations)
Phase 4  VITE_USE_HISTORY_ROUTER=1 npm run build
Phase 5  DNS skolia.ch → VPS
Phase 6  dist/ + server/ + .env sur le serveur
Phase 7  nginx + HTTPS
Phase 8  pm2 start skolia-api
Phase 9  Migrations SQL + verify:supabase + Site URL prod + webhook Stripe
Phase 10 Tests finaux (parent, enfants, abonnement)
Phase 11 Mises à jour ultérieures
```

---

*Guide pas à pas — Skolia — skolia.ch*
