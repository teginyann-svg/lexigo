# Changelog

Ce document liste les changements par version (SemVer).

Format: `MAJOR.MINOR.PATCH` (SemVer).

## [Unreleased]

### Added

- **Shell Cours** : 3 sélecteurs header Classe / Groupe / Matière qui filtrent le sider (modules) ; sync search params (`UserAppShell`, `buildSiderModuleItems`).
- **Français** : sider **Grammaire** / **Orthographe** / **Conjugaison** / **Vocabulaire** / **L'écrit** (6ème–11ème) ; Grammaire 9ème **Types et formes de phrases**, **Forme active / passive** ; L'écrit **Les genres de texte** (toutes années) + 9ème **Auteur / narrateur**, **Situation d’énonciation**, **Énoncé ancré**, **Registres de langue**, **Le roman** (incipit, débuts, clôture) avec exercices.
- **Géométrie** (Mathématiques, **tous niveaux 6ème–11ème**) : hub `?view=geometrie` → chapitre **Figures géométriques planes** (`?view=geometrie-figures`) → **Cours** (`?view=geometrie-cours&lecon=…`) — 6 leçons (point/droite, angles, triangles, quadrilatères, cercle, polygones) ; figures SVG déclaratives (`src/math/geometry/draw/`, `figuresPlanesFigures.ts`) ; question de compréhension après chaque étape (déblocage) + QCM final (`figuresPlanesQuiz.ts`).
- **Conjugaison** (Français, **tous niveaux 6ème–11ème**) : hub `?view=conjugaison` → **Verbox**, **Verbox Entraînement**, **Verbox Phrases** (extraits classiques à trous) ; API `/api/conjugation/*`.
- **Orthographe** (Français, **tous niveaux 6ème–11ème**) : hub `?view=orthographe` → **Dictées** (`?view=dictees`) — textes classiques par année + glossaire mots rares (`*`), TTS **Microsoft Edge** (voix neurales FR), correction par mots avec phase de correction forcée.
- **Palette Figma Colors** : familles nommées + rangs 1–10 (`src/styles/figmaPalette.ts`, CSS `--palette-*`) ; page dev `/dev/palette`.
- **Hub tables de multiplication** (`?view=multiplication`) : cartes **Calculy** et **Space Quest** avec mascottes ; parcours par classe (`src/math/multiplicationCourse.ts`, `src/gameCatalog.ts`).
- **Calculy** : landing hero (`?view=calculy`) → catalogue Fabrique (`?view=fabrique`) ; jeu **Fabrique** (`/math/fabrique`) — observation, construction, quiz ; API progression `fabrique-tables` ; assets `public/calculy/`.
- **Space Quest** : landing hero (`?view=space-quest`) → catalogue missions (`?view=fusee`) → landing mission (`/math/fusee`) → jeu (`&play=1`) ; cockpit HUD, viewport voyage, énergie, ceinture d’astéroïdes, atterrissage ; assets `public/space-quest/`.
- **Auth parent** : mot de passe oublié / réinitialisation (`/login/forgot`, `/login/reset-password`) ; doc [`docs/integration-espace-parent-skolia.md`](docs/integration-espace-parent-skolia.md).
- **Rôles** : super-admin (`003_super_admin_role.sql`, `npm run set-super-admin`) ; accès jeu depuis le profil parent.
- **Dev** : page **`/dev/screens`** — catalogue de liens vers les écrans (cours, hubs, jeux, parent).
- **Vocabulaire** : sélecteur de mode (**Défi** / **Swipe**) sur le catalogue (`VocabGameModePicker`).
- **Skolia / skolia.ch** : marque (`src/brand.ts`), logo, footers ; docs déploiement [`docs/deploiement-infomaniak.md`](docs/deploiement-infomaniak.md) et pas-à-pas [`docs/guide-pas-a-pas-skolia-ch.md`](docs/guide-pas-a-pas-skolia-ch.md).
- **Parcours enfant** : sélection profil + PIN (`/child/select`, `/child/pin`) ; session enfant signée (`childSessionToken`) ; catalogue jouable filtré par année / matières ; sync foyer parent (`householdStorage`, `HouseholdSync`).
- **Progression serveur** : API **`GET` / `PUT /api/progress`** (Swipe + Défi) ; table `lexigo_progress` ; repli `localStorage` si hors session enfant.
- **Stripe (étape 8)** : checkout + portail client ; webhook `POST /api/webhooks/stripe` ; section facturation parent (`ParentBillingSection`) ; essai 14 j.
- **Paywall strict (étape 9)** : garde `RequirePlayAccess` sur `/defi` et `/swipe` ; middleware `enforcePlayAccess` ; pages `/app/subscribe` et `PlayPaywallScreen` ; bannière essai `TrialBanner`.
- **Dashboard parent (étape 10)** : **`GET /api/me/dashboard`** — listes jouées, dernière activité, badge « A révisé cette semaine », % maîtrise Swipe ; cartes `ChildDashboardCard` sur `/app`.
- **Fusée Multiplication** : jeu maths (`/math/fusee`), logique `src/math/fusee/`, progression serveur (`skolia_game_progress`, migration `002_skolia_game_progress.sql`).
- **Connexion parent** : case « Mémoriser sur cet appareil » — email + mot de passe en `localStorage` pour préremplir `/login` (dev / usage perso).
- **Catalogue parent** : **`GET /api/me/children/:id/available-lists`** ; aperçu lecture seule (`ChildAvailableListsSection`).

### Changed

- **Catalogues maths** : en-tête titre + tag sur une ligne (tag à droite) ; retrait du libellé de classe redondant sous le titre.
- **Hub multiplication** : mascottes Calculy / fusée alignées en hauteur (`112px`) sur les cartes.
- **Fusée / Space Quest** : refonte gameplay (paliers d’altitude, évaluation de mission, cache progression) ; dashboard cockpit à la place de l’ancienne carte simple.
- **README** : recentré Skolia / skolia.ch, hub multiplication, scripts prod, lien guides déploiement.
- **TrialBanner** : rappels in-app J-3 / J-1 (alerte + lien abonnement) ; emails automatiques non branchés (optionnel MVP).

- **Plateforme parents (MVP, étapes 0–4)** : schéma PostgreSQL Supabase (`profiles`, `children`, `student_profiles`, `lexigo_lists`, `child_list_assignments`, `lexigo_progress`) — migration `supabase/migrations/001_lexigo_platform_schema.sql` ; scripts **`npm run verify:supabase`**, **`npm run migrate:lists-to-db`**.
- **Store listes (Supabase)** : backend Supabase par défaut si `SUPABASE_SERVICE_ROLE_KEY` (`supabaseListStore.ts`), fallback JSON (`LEXIGO_USE_JSON_STORE=1`) ; log `storeMode: supabase|json` au démarrage API.
- **Auth parent** : client Supabase (`src/lib/supabaseClient.ts`) ; pages **`/login`**, **`/signup`**, espace protégé **`/app`** ; middleware JWT serveur (`requireAuth`) ; API **`GET /api/me`**.
- **Profils enfants** : pages **`/app/children`**, **`/app/children/new`** ; API **`POST` / `GET` / `PATCH /api/me/children`** ; PIN hashé côté serveur (scrypt + sel, jamais en clair en DB) ; max **3 enfants actifs** ; démarrage essai 14 j (`trial_started_at`, statut **`trialing`**) au premier enfant créé.
- **Docs MVP parents** : `docs/guide-implementation-mvp-parents.md`, `docs/etape-0-comptes-et-outils.md`, `docs/monetisation-plateforme-lexigo.md` (+ export HTML/PDF).
- **Swipe — résumé** : bouton **Refaire tous les mots manqués** ; progression persistée **`firstAttemptKnown` / `firstAttemptMissed`** par liste (cumul sur tous les sets).
- **Swipe — fin de set** : écran intermédiaire (Figma) — `SwipeSetIntermediaryResults`, cerveaux **+ / −**, rétention **% (n/n)** ; grille **barre + carte + brain-state** (jauge = hauteur de la carte).
- **Swipe — HUD** : **Set X/Y** et **mots vus** au-dessus de la barre de progression sur toutes les phases (`SwipeHudStatsRow`).
- **Swipe** (mini-jeu) : route **`/swipe/:id`** — sets de **10 mots** ; retry des ratés ; récap pass ; enchaînement « 10 mots de plus » ; résumé avec jauge **brain-state** (7 paliers, libellé en bulle, **Perfect !!!** à 100 % seulement) ; barre de **progression globale** (alignée sur la carte) sur tous les écrans ; compteur **« X/Y dans ce set »** ; **Entrée** sur boutons primaires (`PlayPrimaryButton`) ; confirmation **Tout refaire** en liste terminée. Progression **`localStorage`** (`lexigo-swipe-progress`) : `wordsCompleted` par liste ; XP de **session** (non persistée). Menu play : **Flashcards | Défi | Swipe**. Styles **`.lexigo-play-swipe-*`**. Redirection **`/apword/:id`** → **`/swipe/:id`**.
- **Listes (admin)** : champs **Niveau** et **Année** sur l’édition de liste (filtre / tri / duplication).
- **Jeu — clavier** : helper **`useEnterPrimaryAction`** + **`PlayPrimaryButton`** (focus auto + **Entrée**) pour écrans à bouton primaire unique (titre, retry chargement, résumé **Refaire tout**, etc.).
- **Défi — résumé** : animations d’entrée séquencées (synthèse → scores → illustration → conseil) ; donut et % animés ; CTA **Refaire les erreurs** avec pulse.
- **Défi — jeu** : parchemin décoratif **hors carte** (colonne gauche du deck) avec apparition avant la question.
- **Vue admin vs utilisateur** : scripts **`prepare:dist:admin`** (sync + build complet) et **`prepare:dist:game`** (sync + **`build:game-only`**) ; **`prepare:dist`** = alias WordPress vers **`prepare:dist:game`**. Doc README (tableau, workflow, checklist WP). Build jeu seul : **`GameHomePage`** à **`/`** — choix des listes publiées (Flashcards / Défi) à la place de la redirection auto vers la 1ʳᵉ liste (`GameOnlyRoot` retiré).
- **Router prod** : **`HashRouter`** (`/#/play/…`) **par défaut** dès **`vite build`** (WordPress / statique sans réécriture). **`VITE_USE_HISTORY_ROUTER=1`** force **`BrowserRouter`** (Netlify / nginx). **`VITE_USE_HASH_ROUTER=1`** force le hash en **dev**. **`npm run build:game-only:history`** = jeu seul + history router ; **`build:game-only:hash`** = alias de **`build:game-only`**. `basename` dans `main.tsx` ignore `./` et `/`.
- **Vite `base: './'`** : assets et snapshot en chemins **relatifs** (`./assets/…`, `./lexilogo-hardcoded-lists.json`) pour déploiement dans un **sous-dossier**. Helper **`appAssetUrl`** (`src/appBaseUrl.ts`) pour images / fonds / fetch snapshot ; `playPublicAsset` s’appuie dessus.
- **Snapshot listes** : `public/lexilogo-hardcoded-lists.json` (copie du format `server/data/lists.json`) copié dans `dist/` au build ; script `npm run sync:hardcoded-lists` pour régénérer avant build. **Lecture** des listes (accueil, édition, jeu) avec repli sur ce fichier si l’API ne répond pas.
- **Build jeu seul** : **`npm run build:game-only`** = `VITE_GAME_ONLY=1` (hash déjà défaut en prod). **`npm run build:game-only:history`** = jeu seul + `VITE_USE_HISTORY_ROUTER=1`. Masque listes / édition ; **`/`** = accueil jeu (choix de liste) ; ⌘Y export désactivé.
- **Résumé de partie** (Flashcards & Défi) : cellule **illustration** (slot fixe) ; image **coffre vide** à **0 %** de réussite (`public/play/wordchest-summary-chest-0pct.png`, `playSummaryIllustrationSrc`).
- **Libellé partagé** : `PLAY_STAT_TITLE_SCORE_OVER_TOTAL` (« Nombre de justes / total de questions. ») pour la 1ʳᵉ stat du résumé.
- **Page titre** (`/`) : alignement sur Figma **WordChest** [56:93](https://www.figma.com/design/iLncV98oW1MqkYXn5262gl/WordChest?node-id=56-93) (positions relatives au frame 1440×1024) ; uniquement **Commencer** (plus de second CTA sur l’écran) ; barre **#0A0A0B** + **accueil** → listes.
- **Jeu** : **écran titre** obligatoire au lancement de **Flashcards** (`/play/:id`) et du **Défi** (`/defi/:id`) — titre de liste, mode, nombre de cartes, bouton **Commencer** ; **Recommencer** renvoie à cet écran ; depuis le **résumé**, **Refaire les erreurs** lance tout de suite une partie sur les cartes ratées (**sans** repasser par l’écran titre). **Barre du haut** (#0A0A0B) avec icône **accueil** → `/lists`.
- **Défi — UI correct** : en-tête carte interne vert `#7BA800` ; image **pièces** `public/play/wordchest-correct-coins.png` (Figma 132:428) à la place du parchemin ; ligne **traduction attendue** sous la question (sans préfixe) ; pastille **Correct** en bas à gauche (`lexigo-play-defi-correct-tag-footer`).
- **Défi — champ réponse** : visible après validation ; styles **correct / incorrect** (bord 2px, texte semibold, `-webkit-text-fill-color`).
- Écran titre `/` (Figma WordChest, assets dans `public/assets/title/`) ; **Commencer** → flashcards, **Mode Défi** → `/defi/:id` sur la première liste jouable, sinon `/lists`.
- Backup de la DB sur le Bureau à chaque sauvegarde (**activé par défaut**). Pour désactiver: `LEXIGO_DESKTOP_BACKUP="0"`.
- Export ZIP du projet sur le Bureau après sauvegarde réelle (raccourci `⌘ + Y`, sans changement = pas d’export) via `LEXIGO_ENABLE_PROJECT_EXPORT="1"`.
- **Flashcards / résumé**: messages de fin selon le % de réussite (y compris 0 % et 1–30 %), texte blanc IM Fell ; donut « réussite » plus grand ; badge pièces masqué à l’écran de fin.
- **Édition**: titre du tableau `Tableau (n) · k sélectionnée(s)` (entrées incluses dans la partie).
- **Mode Défi** (`/defi/:id`): saisie de la réponse, validation avec les **règles de correction** de la liste (module `answerGrading.ts`) ; affichage comparatif puis **Suivant** ; résumé partagé avec les flashcards (`PlayGameSummary`). API play enrichie avec `correctionRules`. Entrées : menu **Défi** du bandeau sur **`/lists`**, navigation en jeu, ou URL **`/defi/:id`** ; écran titre **Mode Défi**.

### Changed

- **Backend listes** : routes `lists` / `playLists` async via facade `listStore.ts` (JSON ou Supabase).
- **`.env.example`** : variables Supabase (`VITE_SUPABASE_*`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
- **Fonds jeu** (ciel Swipe, nuit Défi) : `background-position: top center` sur toutes les routes play.
- **Swipe — résumé révélé** : si le **vocabulaire est terminé**, rétention / précision / cerveaux et jauge **brain-state** portent sur **toute la liste** (pas seulement la session) ; retrait du bloc **Résultats par set** ; **Tout recommencer** (reset liste + nouvelle partie) ; barre de progression et jauge alignées sur la carte (**520px** ; hauteur jauge = carte).
- **Swipe — continuePrompt** : barre globale alignée sur la carte (**420px**) ; padding corps carte **20px** vertical ; retrait du lien **Voir les résultats** (progression déjà sauvegardée).
- **Routes** : **`/play/:id`** et **`/apword/:id`** redirigent vers **`/swipe/:id`** ; menu play **Défi | Swipe** (plus de Flashcards).
- **Admin** : espace **`/admin`** (listes, édition) séparé de l’accueil utilisateur ; navigation avatar admin/utilisateur.
- **`npm run sync:hardcoded-lists`** : script `scripts/sync-hardcoded-lists.mjs` (évite les guillemets cassés dans `package.json`).
- **Résumé** (Flashcards & Défi) : **Sortir** renvoie à l’accueil (`/` en jeu seul, **`/lists`** en admin) — plus un stub désactivé.
- **Défi** : largeur desktop du deck **~455px** ; question **centrée**, typo plus discrète (Inter) ; retrait du libellé **Mode défi** sur l’écran titre ; **%** du donut centré dans le cercle.
- **Swipe** : barre globale calée sur la largeur de la carte (titre 449px, jeu 420px, résumé en grille avec carte).
- **Snapshot `lexilogo-hardcoded-lists.json` (prod)** : URL de fetch via **`new URL(..., import.meta.url)`** depuis le module snapshot — évite une 404 WordPress quand la page HTML n’est pas au même chemin que les fichiers `dist/assets/*.js` (l’ancien `./lexilogo-…` était résolu par rapport à la page).
- **Images / fonds jeu (prod)** : helper **`bundledPublicUrl`** (`src/bundledPublicUrl.ts`) — mêmes règles que le snapshot pour `assets/…` et `play/…` (évite `./assets/…` relatif à la page WP).
- **Listes** (`/lists`) : retrait du bouton **éclair** (lancement direct **Défi** par ligne) ; le Défi reste accessible via le **menu Défi** du bandeau, le menu jeu en session, ou l’URL **`/defi/:id`**.
- **Racine** (`/`) : **redirection** vers **`/lists`** ; suppression de la **page titre** plein écran (`TitlePage`). En jeu, l’icône **accueil** du menu et le **logo WordChest** mènent aussi à **`/lists`**.
- **Résumé** (Flashcards & Défi) : bloc **Scores** — les trois **Statistic** (score / total, pièces, série) sont **réparties sur la hauteur** de la cellule grille à côté de la **Synthèse** (flex colonne + `space-between`), au lieu d’être groupées en haut.
- **Synthèse** (message selon le % de réussite) : textes **plus courts** pour gagner en lisibilité ; à **0 %** : « Pas génial. Réessaie ! ».
- **Résumé** : **Refaire tout** / **Sortir** déplacés **sous la carte** (`lexigo-play-summary-footer-actions`) ; bloc **Actions** dans la grille réservé à l’illustration ; **« Refaire les erreurs »** aligné en bas du bloc **Conseil** ; boutons footer **Flashcards** en **ambre** comme dans la carte ; padding vertical **jeu** un peu réduit (`AppLayout` + `PlayPageShell`).
- **Écran titre** jeu (Flashcards / Défi) : **Entrée** = **Commencer** via **`shouldPlayTitleScreenEnterCommit`** (focus `main` + zone `.lexigo-play-page-shell`, exclusion header/footer app et champs) ; **NumpadEnter** ; focus auto sur **Commencer** quand le contexte le permet.
- **Refactor jeu** : hook partagé **`usePlayVocabSession`** (`order`, `idx`, score, erreurs, écran titre, `startFromTitle`, replays…) pour **Flashcards** et **Défi** ; composant **`PlayStatsProgressRow`** pour la ligne score / série / progression.
- **Défi** : le champ **réponse** reçoit le **focus** par défaut dès qu’on peut saisir (début de partie, carte suivante, retour après feedback) ; **Tab** suit l’ordre de tabulation du navigateur (retrait du raccourci Tab qui forçait le focus sur le champ).
- **Jeu — header** (`/play`, `/defi`) : suppression du lien texte **Listes** dans la barre ; les listes restent accessibles via l’icône **maison** du menu (`/lists`).
- **Jeu — espacements** : `PlayPageShell` avec **marge intérieure** (ex. **14px** haut, **20px** côtés / bas) ; contenu principal jeu **`paddingTop` 28px** sous le header (listes / édition inchangées à **40px**) ; coque **Défi** `.lexigo-play-defi-outer-direct` avec **12px** partout ; écran titre Défi : corps carte blanc avec **padding 24px** sur tous les côtés.
- **Défi — écran titre** : fond du corps de carte **blanc uniquement** (sans dégradé ni effet verre sur `ant-card-body`) ; libellés en **couleurs foncées** cohérentes avec le fond blanc.
- **Résumé de partie** : la vue **Stats** (graphique de progression par tentative) est **retirée** pour l’instant ; elle sera réintroduite lorsque les jeux seront reliés à des **comptes utilisateur** (historique / agrégation). Dépendance **recharts** supprimée.
- **Flashcards / Défi** : plus de démarrage automatique sur la première carte au chargement de la liste ; la partie commence après **Commencer** sur l’écran titre.
- **Édition — Règles** : libellé **Ignorer majuscules / minuscules** (interrupteur activé = casse ignorée), au lieu de « Sensible à la casse » inversé.
- **Correction (Défi / `answerGrading.ts`)** : avec **ignorer les accents**, normalisation élargie (NFKC + suppression des marques) pour FR / DE / EN / IT / latin ; ligatures **œ, æ** ; **ß / ẞ → ss** ; casse insensible via **`toLocaleLowerCase("und")`**.
- **Défi** : largeur paquet `PLAY_DECK_MAX_WIDTH_DEFI_PLAYING` (~568px) ; carte play **hauteur au contenu** (plus de `max-height` φ sur la carte externe) ; bandeau stats au-dessus du panneau blanc ; **score / points / série** appliqués **à la validation** si correct (`correctScoreCommitted`), sans double comptage au « suivant ».
- **Défi** : navigation shell (refaire masqué si correct ou avant validation) ; bloc « Bonne réponse » masqué si **Correct** (affichage dans le champ + ligne sous l’énoncé) ; si **Faux**, réponse attendue sous l’intitulé (rouge **#C71438**), sans libellé « Bonne réponse », pastille **Faux** + champ rouge ; illustration **Figma 133:433** (`public/play/wordchest-wrong-skull.png`) à la place du parchemin.
- **Shell app** (`AppLayout`): avatar **LG** (initiales, couleur marque en mode listes) au lieu de l’icône `UserOutlined`.
- Footer: affiche uniquement la version de l’app (suppression de l’affichage “Liste …”).
- **Shell app** (`AppLayout`): routes **backend** (`/lists`, `/list/.../edit`) — bandeau et pied **fonds blancs**, texte/icônes foncés, marque **LexiGo** en noir ; routes **jeu** (`/play/...`, `/defi/...`) — bandeau/pied sombres inchangés, logo WordChest centré (pas de LexiGo dans la barre). Fil d’Ariane **Défi** sur `/defi/`.
- **Flashcards**: carte play `max-height: 525px` avec défilement du corps ; stats résumé en 3 colonnes égales sans libellés de titres ; filigranes / mascotte retirés ; ligne « Sans faute… » centrée avec plus d’espace avant le séparateur.
- **Édition**: en-tête de colonne des cases « inclus dans la partie » sans libellé « Voir ».

### Removed

- **Mode Flashcards** : `PlayFlashcardsPage`, styles `.lexigo-play-flashcards-*` et coque verre associée ; le résumé partagé reste utilisé par le **Défi**.
- **Défi** : illustration parchemin (`question-scroll.png`) à gauche du deck.
- **Vision / OpenAI** : endpoints `GET /api/vision/status` et `POST /api/vision/ocr`, module serveur associé, variables `OPENAI_*` / `LEXIGO_DISABLE_OPENAI_API` dans `.env.example`, script `server:dev:no-openai`. L’édition de liste n’importe plus les fichiers image via l’app (TXT/CSV/TSV/JSON/PDF texte + saisie manuelle uniquement).
- Versionnage sémantique des listes (abandonné).

## [1.0.1] - 2026-05-10

### Removed

- **Export jeu HTML** : retiré (bouton sur `/lists`, modules `standalonePlayHtml*`, CSS d’export). Réintroduction possible plus tard.

## [1.0.0] - YYYY-MM-DD

- Stable / production.

## [0.2.0-beta.0] - 2026-05-08

### Added

- Mode flashcards avec gamification minimale: score, streak, best streak, fin de partie + résumé.
- Auto-évaluation après reveal: “Je savais” / “Je ne savais pas” avec auto-avance.
- Mode “Refaire les erreurs” basé sur le tracking des entrées ratées.