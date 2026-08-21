# Déploiement Skolia sur Infomaniak

Guide pour mettre en production **Skolia** ([skolia.ch](https://skolia.ch)) — plateforme avec **Lexigo** (vocabulaire), **Fusée Multiplication** (maths), espace parent, Supabase et Stripe.

> **Première mise en ligne ?** Suis le guide pas à pas : [`guide-pas-a-pas-skolia-ch.md`](guide-pas-a-pas-skolia-ch.md).

---

## 1. Architecture

| Composant | Rôle | Où |
|-----------|------|-----|
| **Frontend** | React (Vite) → `dist/` | Infomaniak (nginx) |
| **Backend** | API Node (Fastify) | Infomaniak (même serveur, proxy `/api`) |
| **Supabase** | Auth parent + PostgreSQL (EU) | Cloud Supabase |
| **Stripe** | Abonnements + webhooks | Cloud Stripe |

En local :

```bash
npm run dev          # front → http://localhost:5173
npm run server:dev   # API → http://127.0.0.1:3001
```

Le front appelle l’API en chemins relatifs (`/api/...`). En production, **skolia.ch** sert le site **et** `/api` sur le **même domaine** (nginx).

---

## 2. Build de production

```bash
npm ci

# Obligatoire pour skolia.ch — URLs propres (/app, /math/fusee, …)
VITE_USE_HISTORY_ROUTER=1 npm run build
```

Déployer **`dist/`** + le serveur Node (`server/`, `package.json`, `.env`).

Sans `VITE_USE_HISTORY_ROUTER=1`, le build utilise des URLs avec `#` (`/#/app`) — **ne pas utiliser** pour skolia.ch.

---

## 3. Prérequis

### 3.1 Supabase

1. Projet région **EU** + clés API (voir [`etape-0-comptes-et-outils.md`](etape-0-comptes-et-outils.md)).
2. **URL Configuration** (redirects) :
   - Site URL : `https://skolia.ch`
   - Redirect URLs : `https://skolia.ch`, `https://skolia.ch/**`, `https://skolia.ch/login/reset-password`  
   - Détail auth parent + mot de passe oublié : [`integration-espace-parent-skolia.md`](integration-espace-parent-skolia.md)
3. **Migrations SQL** — **à la fin du déploiement** (pas avant la mise en ligne) :
   - `supabase/migrations/001_lexigo_platform_schema.sql`
   - `supabase/migrations/002_skolia_game_progress.sql`  
   Détail : [`guide-pas-a-pas-skolia-ch.md` § Phase 9](guide-pas-a-pas-skolia-ch.md#phase-9--migrations-supabase--config-prod).

### 3.2 Stripe

- Clés live (ou test en bêta).
- Webhook : `https://skolia.ch/api/webhooks/stripe`
- `APP_URL=https://skolia.ch`

### 3.3 Variables d’environnement

Copier `.env.example` → `.env` (local) et reproduire sur le serveur Infomaniak.

| Variable | Où | Valeur prod |
|----------|-----|-------------|
| `SUPABASE_URL` | Serveur | URL projet |
| `SUPABASE_SERVICE_ROLE_KEY` | Serveur **uniquement** | Clé secrète |
| `VITE_SUPABASE_URL` | **Build** | Même URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | **Build** | Clé client |
| `STRIPE_SECRET_KEY` | Serveur | Clé secrète Stripe |
| `STRIPE_WEBHOOK_SECRET` | Serveur | Secret webhook |
| `STRIPE_PRICE_MONTHLY` / `YEARLY` | Serveur | IDs des prix |
| `APP_URL` | Serveur | `https://skolia.ch` |
| `HOST` | Serveur | `127.0.0.1` (derrière nginx) |
| `PORT` | Serveur | `3001` (ou port Infomaniak) |
| `LEXIGO_DESKTOP_BACKUP` | Serveur | `0` |

Les variables `VITE_*` sont injectées **au build** — rebuild le front après modification.

---

## 4. Hébergement Infomaniak

### Option A — VPS / Cloud + nginx (recommandée)

```
Navigateur → nginx (443, skolia.ch)
              ├── /        → dist/ (statique + fallback SPA)
              └── /api/    → Node Fastify (127.0.0.1:3001)
```

**Étapes :**

1. Build (section 2).
2. Transfert : `dist/`, `server/`, `package.json`, `package-lock.json` (ou `git clone` + `npm ci --omit=dev`).
3. `.env` sur le serveur (jamais dans Git).
4. Démarrer l’API (PM2 ou systemd) : `npm run server`
5. **nginx** :

```nginx
server {
  listen 443 ssl;
  server_name skolia.ch www.skolia.ch;
  root /var/www/skolia/dist;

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

6. HTTPS (Let’s Encrypt via Infomaniak Manager).
7. Webhook Stripe + redirects Supabase (section 3).

### Option B — Hébergement Web + Node.js (Manager)

Si l’offre inclut Node.js :

1. App Node dans Manager Infomaniak, commande `npm run server`.
2. Variables d’environnement dans le panneau.
3. Héberger **`dist/`** sur le **même domaine** avec proxy `/api` vers l’app Node.

Sans même domaine pour `/` et `/api`, le front ne fonctionne pas tel quel.

---

## 5. Commandes utiles

| Commande | Usage |
|----------|--------|
| `npm run dev` | Front en dev |
| `npm run server:dev` | API en dev (watch) |
| `VITE_USE_HISTORY_ROUTER=1 npm run build` | Build prod skolia.ch |
| `npm run server` | API en production |
| `npm run sync:hardcoded-lists` | Snapshot listes → `public/` (fallback offline) |

---

## 6. Checklist mise en ligne

- [ ] Build avec `VITE_USE_HISTORY_ROUTER=1` et bonnes `VITE_SUPABASE_*`
- [ ] `.env` prod sur le serveur
- [ ] `APP_URL=https://skolia.ch`
- [ ] Supabase redirects `https://skolia.ch/**`
- [ ] nginx : `try_files` + proxy `/api`
- [ ] HTTPS actif
- [ ] **Migrations Supabase 001 + 002** (phase finale, avant tests parent)
- [ ] Webhook Stripe configuré
- [ ] `LEXIGO_DESKTOP_BACKUP=0`
- [ ] Test : Cours → Math → Fusée Multiplication
- [ ] Test : connexion parent + progression
- [ ] Test : checkout Stripe

---

## 7. Dépannage

| Problème | Cause probable | Piste |
|----------|----------------|-------|
| 404 sur `/app`, `/math/…` | Build sans history router ou nginx sans `try_files` | `VITE_USE_HISTORY_ROUTER=1` + config nginx section 4 |
| API 401 / Supabase | Mauvaises clés ou build sans `VITE_*` | Rebuild avec bonnes variables |
| Progression Fusée absente | Migration 002 ou non connecté | SQL + login parent |
| Stripe ne met pas à jour le profil | Webhook / secret incorrect | Dashboard Stripe + logs serveur |
| Ancienne version | Cache | Hard refresh ; vider cache Infomaniak |

---

## 8. Références

- **Guide pas à pas** : [`guide-pas-a-pas-skolia-ch.md`](guide-pas-a-pas-skolia-ch.md)
- Variables : `.env.example`
- Setup Supabase / Stripe : `docs/etape-0-comptes-et-outils.md`
- Guide MVP : `docs/guide-implementation-mvp-parents.md` (étape 11)
- Dev local : `README.md`

---

*Skolia — skolia.ch — Infomaniak*
