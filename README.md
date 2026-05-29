# LexiGo (Lexilogo)

Application web pour créer des listes de vocabulaire et les réviser en jeu (**Défi**, **Swipe**). Les anciens liens **`/play/:id`** (flashcards) redirigent vers **`/swipe/:id`**.

## Prérequis

- Node.js (recommandé: version LTS)
- npm

## Installation

```bash
npm install
```

## Lancer en développement

Dans 2 terminaux :

### 1) Backend (API)

```bash
npm run server:dev
```

API sur `http://127.0.0.1:3001`

### 2) Frontend (Vite)

```bash
npm run dev
```

App sur **`http://localhost:5173/lists`** (port fixe). Si Vite indique que le port est pris, arrête l’autre instance (`Ctrl+C` dans l’autre terminal) ou libère le port — sinon tu peux voir **une ancienne version** en restant sur un vieil onglet. Après une mise à jour, recharge l’onglet ; en cas de doute sur une vieille version, vide le cache pour cette origine (Safari : développement → vider les caches).

## Vue admin vs vue utilisateur

LexiGo se déploie en **deux vues** selon le build (`VITE_GAME_ONLY` au moment du `vite build`).

| | **Admin** (défaut) | **Utilisateur / jeu seul** |
|---|---|---|
| **Qui** | Toi (dev local + API) | Élèves / public (WordPress) |
| **Build / script** | `npm run build` ou **`npm run prepare:dist:admin`** | **`npm run build:game-only`** ou **`npm run prepare:dist:game`** |
| **Alias habituel** | — | **`npm run prepare:dist`** = alias de **`prepare:dist:game`** (WordPress) |
| **Routes** | `/admin`, `/admin/list/:id/edit`, `/play/:id` → swipe, `/defi/:id`, `/swipe/:id` | `/`, `/defi/:id`, `/swipe/:id` ; `/play/:id` → swipe |
| **Accueil** | `/` → **`/admin`** (listes, CRUD) | `/` → **catalogue** (Défi / Swipe par liste) |
| **Écriture listes** | API → `server/data/lists.json` | Lecture seule (snapshot `lexilogo-hardcoded-lists.json`) |
| **URL typique** | `http://localhost:5173/lists` | `https://…/dist/index.html#/` puis `#/play/…` |

**Workflow recommandé**

1. **Éditer (admin)** : `npm run server:dev` + `npm run dev` → `/lists`
2. **Publier pour les utilisateurs** : **`npm run prepare:dist:game`** → déposer **tout** le dossier **`dist/`** sur WordPress (ex. `wp-content/reactpress/apps/lexigo/dist/`)
3. **Partager** : lien vers la page qui charge `index.html`, avec fragment `#/play/LIST_ID` ou `#/` pour l’accueil jeu

**Important** : ne déploie **pas** le build admin (`npm run build` sans `VITE_GAME_ONLY`) sur une URL publique sans authentification — `/lists` et l’édition restent accessibles à quiconque connaît l’URL.

**Tester la vue utilisateur en local** : ajoute `VITE_GAME_ONLY=1` dans `.env`, redémarre `npm run dev`, ouvre `http://localhost:5173/` — `/lists` et `/list/…/edit` redirigent vers `/`.

### Checklist WordPress (vue utilisateur)

- Toujours **`npm run prepare:dist:game`** (sync snapshot + build jeu seul)
- Uploader **l’intégralité** de **`dist/`** (assets + `index.html` + `lexilogo-hardcoded-lists.json`)
- Liens menu / QR / partage : URL de la **page** qui sert le SPA + **`#/play/…`** (pas `/play/…` à la racine du domaine)
- Hard refresh après déploiement ; en cas de vieux chunks JS, le rechargement automatique (`lazyWithRetry`) limite les erreurs 404

**Sauvegarde sur le Bureau** : `npm run export:desktop` crée un ZIP du dépôt (hors `node_modules`, `dist`, `.git`, `server/data`) dans `~/Desktop/Lexilogo_export_YYYY-MM-DD_HH-mm-ss.zip`. Utile pour archiver le code ; les **docs** (`README`, `CHANGELOG`) sont mises à jour sur demande de **sauvegarde** lorsque le comportement du produit change.

**v1.0.1** : l’**export jeu HTML** (fichier `.html` autonome depuis les listes) a été **retiré** ; le jeu passe par l’app (`/play/…`, `/defi/…`). Détail : `CHANGELOG.md`.

## Build « jeu seul » (vue utilisateur)

Pour un dépôt **statique** où tu ne veux que **Flashcards** et **Défi** (données via snapshot `lexilogo-hardcoded-lists.json` si l’API est absente) :

1. **`npm run prepare:dist:game`** — met à jour le snapshot puis build jeu seul (alias : **`npm run prepare:dist`**)
2. Ou manuellement : `npm run sync:hardcoded-lists` puis **`npm run build:game-only`**

Pour un build admin avec snapshot (hébergement privé de l’app complète) : **`npm run prepare:dist:admin`**.

Pour un build jeu seul avec **URLs sans `#`** (Netlify / nginx + fallback `index.html`) : **`npm run build:game-only:history`**.

Tu peux aussi mettre `VITE_GAME_ONLY=1` dans `.env` puis `npm run build`. En dev (`npm run dev`), la même variable active le mode jeu seul.

Comportement : `/lists`, `/list/…/edit` et URLs inconnues renvoient vers **`/`** ; **`/`** affiche le **choix de liste** (publiées, boutons Flashcards / Défi). Le logo WordChest mène à **`/`**. Le raccourci **⌘Y** export ZIP est **désactivé** dans ce build.

### WordPress / 404 sur `/play/…` ou `/defi/…`

Sur **WordPress**, une requête vers **`https://lexigo.kod200.com/play/xyz`** (sans `#`) est gérée par WP → **404**. Ce n’est **pas** un bug du `dist/` : il faut que l’utilisateur charge **d’abord** la page qui sert ton **`index.html`**, puis la navigation jeu reste dans le **fragment** :

- Exemple : **`https://lexigo.kod200.com/chemin/vers/ton-app/#/play/xyz`** (ou **`…/#/`** pour l’accueil jeu).

Tout **`npm run build`** (app complète **ou** `build:game-only`) utilise **`HashRouter` en production par défaut** : les liens générés par l’app sont bien **`#/play/…`**. Si tu vois encore une 404 WP, c’est en général un **lien menu / favori / partage** qui pointe encore vers **`/play/…`** à la racine du domaine — corrige ces liens vers l’URL de la page qui charge le SPA (avec `#`).

**Chemins statiques** : **`base: './'`** — dépose tout le dossier **`dist/`** dans un sous-répertoire ; pas besoin de chemins absolus `/assets/…` à la racine du site.

**Sans hash** (URLs **`/play/…`**) : build avec **`VITE_USE_HISTORY_ROUTER=1`** (ex. **`npm run build:game-only:history`**) **et** réécriture SPA sur l’hébergeur qui sert ce build.

## Variables d’environnement

Copie le fichier d’exemple puis adapte les valeurs si besoin.

```bash
cp .env.example .env
```

Variables utiles (voir `.env.example`) :

- `VITE_GAME_ONLY`: pour le **frontend** uniquement — mets `1` ou `true` pour un build **jeu seul** (voir section ci-dessus). Lue au build et par `vite` en dev.
- **`VITE_USE_HISTORY_ROUTER`** : mets `1` pour **`BrowserRouter`** en **production** (URLs **`/play/…`** sans `#`) — pour Netlify / nginx avec fallback `index.html`. **Sans** cette variable, **`vite build`** utilise le **hash** par défaut (adapté à WordPress).
- **`VITE_USE_HASH_ROUTER`** : mets `1` pour forcer le hash en **dev** (test), ou en prod si tu overrides un scénario rare.
- `LEXIGO_DESKTOP_BACKUP`: backup DB sur le Bureau à chaque sauvegarde (**activé par défaut**). Mets `"0"` pour désactiver.
- `LEXIGO_DESKTOP_BACKUP_PATH`: chemin alternatif du fichier de backup (optionnel)

## Fonctionnalités

- **Racine** (`/`) : en **admin**, **redirection** vers **`/admin`** ; en **jeu seul**, **accueil catalogue** (listes publiées, **Défi / Swipe**). **`/play/:id`** redirige vers **`/swipe/:id`**. Le **Défi** conserve un **écran titre** avec **Commencer** (voir ci‑dessous).
- **Listes de vocabulaire** (`/lists`): créer/éditer/supprimer, publier, dupliquer, lien de jeu ; champs **Niveau** et **Année** sur l’édition (filtre / tri / duplication).
- **Édition en étapes**: Infos → Entrées (création) → Tableau → Règles.
- **Règles de correction** : appliquées au **Défi** (et toute logique qui réutilise `answerGrading.ts`). **Ignorer les accents** active une normalisation Unicode adaptée au **français, allemand, anglais, italien, latin** : diacritiques (y compris macrons), ligatures **œ / æ**, **ß → ss**. **Ignorer majuscules / minuscules** (option) : comparaison via `toLocaleLowerCase("und")` pour une casse cohérente entre langues.
- **Import d’entrées**
  - texte (paste) + fichiers TXT/CSV/TSV/JSON
  - **PDF**: extraction du texte côté backend puis import côté frontend (PDF « scanné » sans texte sélectionnable : pas d’import automatique ; saisie manuelle ou outil externe)
- **Tableau (étape 3)**: recherche, pagination, actions par ligne (éditer / inverser / supprimer). Le titre de la carte indique le **total d’entrées** et le nombre **sélectionnées pour la partie** (cases d’inclusion).
- **Défi** (saisie): page `/defi/:id`, deck **~455px**. **Écran titre** avec **Commencer** (et après **Refaire tout**) ; **Refaire les erreurs** au résumé enchaîne **sans** écran titre. **Résumé** partagé (`PlayGameSummary`) : synthèse → scores → illustration → conseil ; **Refaire tout** / **Sortir** sous la carte. Corps de carte titre **blanc** ; bandeau stats sous l’en-tête bleu. Saisie + validation (`answerGrading.ts`) ; feedback visuel correct / faux. Accès : catalogue, menu **Défi**, URL **`/defi/:id`**.
- **Swipe** (mini-jeu) : page **`/swipe/:id`** (hash prod : **`#/swipe/:id`** ; **`/play/:id`** et **`/apword/:id`** redirigent ici). **Sets de 10 mots** ; ratés rejoués dans le set ; **écran intermédiaire** après chaque set maîtrisé (rétention, cerveaux +/−, **Set suivant** / **Recommencer ce set**). Glisser **à droite** = connu, **à gauche** = inconnu. **Barre globale** + **Set X/Y · mots vus** alignés sur la carte ; **jauge brain-state** à droite (hauteur = carte). Progression **`localStorage`** (`lexigo-swipe-progress`, incl. stats 1ʳᵉ tentative cumulées). **Résumé** : stats sur **toute la liste** si le voc est terminé ; **Refaire tous les mots manqués** ; **Tout recommencer** (reset complet). Accès : catalogue, menu **Défi | Swipe**, lien direct.
- **Interface**: en **édition / listes**, le bandeau supérieur et le pied de page ont un **fond blanc** et un texte foncé ; en **jeu** (`/play/`, `/defi/`, `/swipe/`), le bandeau reste sombre avec le logo WordChest centré.

## Raccourcis clavier

- **Global**: `⌘ + Y` = export ZIP du projet sur le Bureau (voir `.env.example`: `LEXIGO_ENABLE_PROJECT_EXPORT`).
- **Défi** (`/defi/:id`) : le champ de réponse est **focusé automatiquement** lorsque la saisie est possible ; **Tab** parcourt les contrôles comme à l’habitude (champ, navigation, etc.).
- **Écrans à bouton primaire unique** (titre **Commencer**, retry chargement, résumé **Refaire tout**, etc.) : **Entrée** (y compris pavé num.) déclenche l’action via **`PlayPrimaryButton`** / **`useEnterPrimaryAction`**, sauf si le focus est dans un **champ de saisie** ou la **barre d’app** (header / footer).

## Scripts

- `npm run dev`: frontend (Vite)
- `npm run build`: build TypeScript + Vite (**admin**, app complète)
- `npm run prepare:dist:admin`: sync snapshot + build admin
- `npm run prepare:dist:game`: sync snapshot + build jeu seul (WordPress)
- `npm run prepare:dist`: alias de **`prepare:dist:game`**
- `npm run build:game-only`: jeu seul (`VITE_GAME_ONLY=1`) — **hash en prod** par défaut
- `npm run build:game-only:history`: jeu seul + **`VITE_USE_HISTORY_ROUTER=1`** (URLs **`/play/…`**, réécriture SPA requise)
- `npm run build:game-only:hash`: alias de **`build:game-only`**
- `npm run preview`: preview Vite
- `npm run server:dev`: backend en watch (tsx)
- `npm run server`: backend
- `npm run sync:hardcoded-lists`: copie `server/data/lists.json` → `public/lexilogo-hardcoded-lists.json`
- `npm run export:desktop`: export ZIP du projet sur le **Bureau** (`~/Desktop/Lexilogo_export_YYYY-MM-DD_HH-mm-ss.zip`, hors `node_modules`, `dist`, `.git`, `server/data`). Nécessite la commande `zip` (macOS).

## Stockage

Le backend persiste les listes dans `server/data/lists.json` (fichier local).

**Copie statique pour déploiement** : `public/lexilogo-hardcoded-lists.json` reprend le même format que `server/data/lists.json` (snapshot). Au **`npm run build`**, elle est copiée dans **`dist/lexilogo-hardcoded-lists.json`** ; l’app la charge via un chemin **relatif à la base Vite** (comme **`./lexilogo-hardcoded-lists.json`** avec `base: './'`). Si **`/api/lists`** ou **`/api/play/lists/:id`** échoue (pas d’API, hébergement statique seul), l’app **recharge les listes depuis ce snapshot**. Les écritures (**création / sauvegarde / suppression**) restent dépendantes de l’API. Pour mettre à jour le snapshot : `npm run sync:hardcoded-lists` puis rebuild.

## Changelog

Voir `CHANGELOG.md`.

