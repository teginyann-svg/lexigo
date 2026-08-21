# Intégration — Espace parent Skolia (auth, mot de passe, branding)

Document de référence pour brancher et vérifier l’**espace parent** : connexion Supabase, réinitialisation du mot de passe, routes front, et distinction **Skolia** (plateforme) / **Lexigo** (module vocabulaire).

Guides liés :

- Comptes et clés : [`etape-0-comptes-et-outils.md`](etape-0-comptes-et-outils.md)
- Déploiement prod : [`deploiement-infomaniak.md`](deploiement-infomaniak.md)
- Mise en ligne pas à pas : [`guide-pas-a-pas-skolia-ch.md`](guide-pas-a-pas-skolia-ch.md)

---

## 1. Nommage produit

| Nom | Rôle |
|-----|------|
| **Skolia** | Plateforme ([skolia.ch](https://skolia.ch)) — compte parent, abonnement, cours, maths (Calculy, Fusée), shell général |
| **Lexigo** | Module **vocabulaire** uniquement — listes, WordChest (Défi), Swipe |

Constantes front : `src/brand.ts` (`SKOLIA_NAME`, `LEXIGO_NAME`, `LEXIGO_REVISION_LABEL`).

---

## 2. Routes front (espace parent)

| Route | Page | Accès |
|-------|------|--------|
| `/login` | Connexion | Public ; redirige vers `/app` si déjà connecté |
| `/signup` | Inscription parent | Public ; idem |
| `/login/forgot` | Mot de passe oublié (email) | Public |
| `/login/reset-password` | Nouveau mot de passe (lien email) | Public ; **hors** garde « déjà connecté » |
| `/app` | Tableau de bord | Session parent requise |
| `/app/subscribe` | Abonnement | Session parent |
| `/app/children` | Liste enfants | Session parent |
| `/app/children/new` | Nouvel enfant | Session parent |

Constantes : `src/routes/appPaths.ts`.

En **dev** uniquement : `/dev/screens` — index de tous les écrans (`src/dev/devScreenRoutes.ts`).

### Routeur (URLs avec ou sans `#`)

| Contexte | Routeur | Exemple connexion |
|----------|---------|-------------------|
| `npm run dev` (défaut) | BrowserRouter | `http://localhost:5173/login` |
| Build prod **skolia.ch** | BrowserRouter si `VITE_USE_HISTORY_ROUTER=1` | `https://skolia.ch/login` |
| Build prod sans history | HashRouter | `https://skolia.ch/#/login` |

Détail : `src/appMode.ts`, README § Production.

---

## 3. Flux mot de passe oublié

### 3.1 Parcours utilisateur

1. **Connexion** (`/login`) → lien **« Mot de passe oublié ? »**
2. **Email** (`/login/forgot`) → saisie de l’adresse → **Envoyer le lien**
3. Email Supabase → l’utilisateur clique le lien
4. **Nouveau mot de passe** (`/login/reset-password`) → saisie + confirmation → **Enregistrer**
5. Redirection vers **`/app`** (session active après mise à jour)

Message après envoi d’email : formulation neutre (« Si un compte existe… ») — ne pas révéler si l’email est inscrit.

### 3.2 Code concerné

| Fichier | Rôle |
|---------|------|
| `src/pages/parent/ParentLoginPage.tsx` | Lien vers `/login/forgot` |
| `src/pages/parent/ParentForgotPasswordPage.tsx` | Formulaire email |
| `src/pages/parent/ParentResetPasswordPage.tsx` | Formulaire nouveau mot de passe |
| `src/auth/ParentAuthContext.tsx` | `requestPasswordReset`, `updatePassword`, `passwordRecoveryActive` |
| `src/auth/parentAuthRedirect.ts` | URL absolue `redirectTo` pour l’email Supabase |
| `src/auth/authErrors.ts` | Messages d’erreur FR |
| `src/App.tsx` | Routes sous `ParentAuthShell` ; reset **en dehors** de `RedirectIfAuthed` |

Appel Supabase :

- Envoi : `auth.resetPasswordForEmail(email, { redirectTo })`
- Mise à jour : `auth.updateUser({ password })`
- Événement session : `PASSWORD_RECOVERY` (détecté dans le provider)

---

## 4. Configuration Supabase (obligatoire)

### 4.1 Redirect URLs

**Authentication** → **URL Configuration** → **Redirect URLs**.

Le lien de réinitialisation doit pointer vers la page **reset** de ton environnement. Ajoute **explicitement** (en plus des wildcards `/**` si tu les utilises) :

**Développement**

```
http://localhost:5173/login/reset-password
http://127.0.0.1:5173/login/reset-password
```

**Production (history router — skolia.ch)**

```
https://skolia.ch/login/reset-password
```

**Production (hash router — legacy)**

```
https://skolia.ch/#/login/reset-password
```

Le front calcule `redirectTo` via `getParentAuthRedirectUrl('/login/reset-password')` (`src/auth/parentAuthRedirect.ts`) selon le mode hash ou history au moment de la demande.

Sans URL autorisée, Supabase refuse le redirect ou le lien dans l’email ne fonctionne pas.

### 4.2 Site URL

| Environnement | Site URL recommandée |
|---------------|----------------------|
| Dev local | `http://localhost:5173` |
| Prod | `https://skolia.ch` |

### 4.3 Provider Email

**Authentication** → **Providers** → **Email** : activé.

- **Confirm email** : selon ta politique (activé recommandé en bêta publique).
- **Secure email change** : activé.

### 4.4 Modèle d’email (optionnel)

**Authentication** → **Email Templates** → **Reset password** : personnaliser le texte (mentionner **Skolia**, lien vers skolia.ch). Le lien `{{ .ConfirmationURL }}` doit rester intact.

---

## 5. Variables d’environnement

Front (build Vite) :

```env
VITE_SUPABASE_URL="https://xxxx.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
# ou legacy :
# VITE_SUPABASE_ANON_KEY="..."
```

Prod skolia.ch :

```env
VITE_USE_HISTORY_ROUTER=1
```

Sans `VITE_SUPABASE_*`, les pages parent affichent « Supabase non configuré ».

---

## 6. Checklist d’intégration

### Dev local

- [ ] `.env` avec `VITE_SUPABASE_URL` + clé publishable/anon
- [ ] Redirect URLs Supabase incluent `http://localhost:5173/login/reset-password`
- [ ] `npm run dev` → `/login` → **Mot de passe oublié ?** → email reçu
- [ ] Clic lien email → `/login/reset-password` → nouveau mot de passe → `/app`
- [ ] `/dev/screens` (dev) : liens parent dont forgot / reset

### Production

- [ ] Build : `VITE_USE_HISTORY_ROUTER=1 npm run build`
- [ ] Redirect : `https://skolia.ch/login/reset-password`
- [ ] Site URL : `https://skolia.ch`
- [ ] nginx : `try_files` SPA pour `/login/*` (voir [`deploiement-infomaniak.md`](deploiement-infomaniak.md))

---

## 7. Dépannage

| Symptôme | Cause probable | Action |
|----------|----------------|--------|
| Pas d’email | Email inexistant, spam, rate limit | Vérifier logs Supabase Auth ; attendre 60 s entre demandes |
| Lien → page « Lien invalide ou expiré » | Redirect non whitelisté, lien expiré, ouvert dans un autre onglet sans session | Ajouter l’URL reset en Redirect URLs ; redemander un lien |
| Après clic, redirect vers accueil `/` sans formulaire | Mauvais `redirectTo` (hash vs history) | Aligner build (`VITE_USE_HISTORY_ROUTER`) et URL Supabase |
| « Supabase non configuré » | `.env` manquant ou dev non redémarré | Remplir `VITE_SUPABASE_*`, redémarrer `npm run dev` |
| Connecté mais pas d’accès `/app` | Profil `profiles` absent | Vérifier trigger/migration Supabase (guide pas à pas § migrations) |

---

## 8. UI auth (référence rapide)

- Shell : `ParentAuthShell` — logo Skolia, tagline **« Espace parents »**
- Champs login / forgot / reset : icônes email et cadenas (`src/pages/parent/parentAuthFieldIcons.tsx`)
- Styles carte : `src/pages/parent/parentAuthCardStyle.ts`, `.lexigo-parent-auth-*` dans `src/styles/global.css`

---

## 9. Évolutions possibles (hors scope actuel)

- Google OAuth parent (voir [`etape-0-comptes-et-outils.md` § 3.3](etape-0-comptes-et-outils.md))
- Page dédiée « email confirmé » après inscription
- Renommer produit Stripe « Famille Lexigo » → « Famille Skolia » (cosmétique facturation)

---

*Dernière mise à jour : intégration mot de passe oublié + branding Skolia / Lexigo — mai 2026.*
