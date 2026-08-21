# Skolia · Lexigo

**Skolia** ([skolia.ch](https://skolia.ch)) est la plateforme éducative. **Lexigo** en est le module de révision de vocabulaire (**Défi**, **Swipe**). Les anciens liens **`/play/:id`** redirigent vers **`/swipe/:id`**.

## Prérequis

- Node.js (LTS recommandé)
- npm

## Installation

```bash
npm install
cp .env.example .env   # puis remplir Supabase, Stripe, etc.
```

## Développement local

Dans 2 terminaux :

```bash
npm run server:dev   # API → http://127.0.0.1:3001
npm run dev          # front → http://localhost:5173
```

App sur **`http://localhost:5173`**. En dev, le routeur utilise des **URLs sans `#`** par défaut.

Shell **Cours** (`UserAppShell`) : 3 sélecteurs header (Classe → Groupe → Matière) qui filtrent le sider (modules de la matière) ; sync via search params.

Setup Supabase / Stripe : [`docs/etape-0-comptes-et-outils.md`](docs/etape-0-comptes-et-outils.md).

Intégration espace parent (connexion, mot de passe oublié, redirects Supabase) : [`docs/integration-espace-parent-skolia.md`](docs/integration-espace-parent-skolia.md).

**Playbook produit (phases 1–15, adapté de BassBird)** : [`docs/Building-an-Educational-Platform-Playbook-Lexigo.md`](docs/Building-an-Educational-Platform-Playbook-Lexigo.md).

## Production (skolia.ch)

Build et déploiement Infomaniak (nginx + Node + Supabase + Stripe) :

```bash
VITE_USE_HISTORY_ROUTER=1 npm run build
```

Guide complet : [`docs/deploiement-infomaniak.md`](docs/deploiement-infomaniak.md).

**Pas à pas (première mise en ligne) :** [`docs/guide-pas-a-pas-skolia-ch.md`](docs/guide-pas-a-pas-skolia-ch.md).

Variables prod : `APP_URL=https://skolia.ch`, webhook Stripe → `https://skolia.ch/api/webhooks/stripe`.

## Édition des listes (admin, dev)

En local avec l’API, l’écran **`/lists`** permet de créer, éditer et publier des listes (CRUD → `server/data/lists.json` ou Supabase si configuré).

| | **App Skolia (prod / dev)** | **Build jeu seul** (optionnel) |
|---|---|---|
| **Usage** | skolia.ch, espace parent, cours | Test local du catalogue Lexigo sans admin |
| **Build** | `npm run build` + `VITE_USE_HISTORY_ROUTER=1` | `npm run build:game-only` |
| **Routes** | `/app`, `/login`, `/math/fusee`, `/admin`, … | `/`, `/defi/:id`, `/swipe/:id` |
| **Listes** | API + Supabase | Lecture seule (snapshot JSON) |

**Ne pas** exposer publiquement un build admin sans authentification.

**Tester le jeu seul en local** : `VITE_GAME_ONLY=1` dans `.env`, redémarrer `npm run dev`.

## Variables d’environnement

Voir `.env.example`. Principales :

- **`VITE_USE_HISTORY_ROUTER=1`** — obligatoire pour **skolia.ch** (URLs `/app`, `/math/fusee`, …).
- **`VITE_SUPABASE_*`** — injectées au build ; rebuild après changement.
- **`SUPABASE_*` / `STRIPE_*`** — serveur uniquement (sauf clés publishable côté Vite).
- **`LEXIGO_DESKTOP_BACKUP`** — backup listes sur le Bureau en dev ; `"0"` en prod.

## Fonctionnalités

- **Skolia** : espace parent (`/login`, `/app`), mot de passe oublié / réinitialisation, profils enfants, abonnement Stripe, catalogue cours.
- **Lexigo** : listes de vocabulaire, **Défi** (saisie), **Swipe** (glisser).
- **Français** (tous niveaux **6ème–11ème**) :
  - Hub **Conjugaison** (`?view=conjugaison`) → **Verbox**, **Verbox Entraînement**, **Verbox Phrases** (textes à trous) ; API `/api/conjugation`.
  - Hub **Orthographe** (`?view=orthographe`) → **Dictées** (`?view=dictees`) : textes classiques classés par difficulté + glossaire des mots rares (`*`), lecture à voix haute (voix neurales Microsoft Edge via API).
  - Sider : **Grammaire**, **Orthographe**, **Conjugaison**, **Vocabulaire**, **L'écrit** (6ème–11ème) ; hub Grammaire `?view=grammaire` → cours 9ème **Types et formes de phrases**, **Forme active / passive** ; hub L'écrit `?view=textes` → **Les genres de texte** (toutes années) + cours 9ème (**Auteur / narrateur**, **Situation d’énonciation**, **Énoncé ancré**, **Registres de langue**, **Le roman**) ; exercices hors stepper.
- **Mathématiques** (menu Cours) :
  - Hub **Géométrie** (`?view=geometrie`) → chapitre **Figures géométriques planes** (`?view=geometrie-figures`) → **Cours** (`?view=geometrie-cours&lecon=…`) ; contenu `src/math/geometry/geometryCourse.ts` ; figures SVG (`src/math/geometry/draw/`, catalogue `figuresPlanesFigures.ts`) ; question par étape + QCM final (`figuresPlanesQuiz.ts`).
  - **Tables de multiplication** :
    - **Hub** (`?view=multiplication`) — **Calculy** (apprendre) et **Space Quest** (réviser).
    - **Calculy** (`?view=calculy`) — landing hero → catalogue **Fabrique** (`?view=fabrique`) : tables 2–12 selon la classe, 3 niveaux par table (`/math/fabrique?table=&tier=&annee=`).
    - **Space Quest** (`?view=space-quest`) — landing hero → catalogue missions (`?view=fusee`) → mission (`/math/fusee?niveau=&annee=`) → jeu (`&play=1`). Cockpit spatial, barre d’énergie, trajectoire, atterrissage.
- **Progression maths** : API `fabrique-tables` + `fusee-multiplication` si parent connecté ; repli `localStorage` sinon.
- **Règles de correction** (`answerGrading.ts`) : accents (fr, de, en, it, lat), casse optionnelle.
- **Import** : texte, TXT/CSV/TSV/JSON, PDF (texte extractible).

En dev : **`/dev/screens`** — liens vers les écrans principaux (accueil, hubs, jeux, parent).

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Frontend (Vite) |
| `npm run server:dev` | API (watch) |
| `npm run build` | Build TypeScript + Vite (app complète) |
| `npm run server` | API production |
| `npm run sync:hardcoded-lists` | Snapshot `lists.json` → `public/` (fallback si API absente) |
| `npm run build:game-only` | Build Lexigo seul (`VITE_GAME_ONLY=1`, usage dev) |
| `npm run set-super-admin` | Promouvoir un compte parent en super-admin (Supabase) |
| `npm run export:desktop` | ZIP du dépôt sur le Bureau |

## Stockage

Listes : `server/data/lists.json` (local) ou Supabase si `SUPABASE_SERVICE_ROLE_KEY` est défini.

Snapshot **`lexilogo-hardcoded-lists.json`** : copié dans `dist/` au build ; utilisé si `/api/lists` est indisponible. Mise à jour : `npm run sync:hardcoded-lists` puis rebuild.

## Changelog

Voir `CHANGELOG.md`.
