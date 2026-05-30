# Lexigo — Plateforme de soutien scolaire
## Document de cadrage : monétisation, comptes et MVP parents

**Version :** 1.1  
**Date :** 29 mai 2026  
**Statut :** Décisions produit validées (phase 1) — *v1.1 : pas d’assignation parent*

---

## 1. Vision produit

### 1.1 Plateforme multi-modules

Lexigo est le **premier module** d’une plateforme de soutien scolaire. Chaque module couvre une discipline ; Lexigo traite la **création et la révision de vocabulaire** dans le domaine des **langues**.

| Couche | Rôle |
|--------|------|
| **Plateforme** | Comptes, connexion, abonnements, écoles/classes, navigation entre modules |
| **Lexigo** (module langues) | Listes, Défi, Swipe, progression vocabulaire |
| **Futurs modules** | Autres disciplines — même compte, mêmes classes (plus tard) |

L’identité utilisateur, la facturation et les classes vivent au **niveau plateforme**. Lexigo reste une application de jeu/révision branchée sur ce socle.

### 1.2 Cible

- **Élèves** : classes 6 à 11 Harmos (environ 11–17 ans), Suisse
- **Enseignants** : création de listes, classes, suivi (phases ultérieures)
- **Parents** : révision à la maison, abonnement (phase 1)

### 1.3 État actuel de Lexigo (technique)

- Pas d’authentification ni de paiement intégrés
- Données listes en JSON (`server/data/lists.json`) ; vue publique via snapshot
- Modes de jeu : **Défi** (`/defi/:id`), **Swipe** (`/swipe/:id`)
- Métadonnées listes : `annee` (6–11), `niveau`, `subject`, `published`
- Progression jeu en grande partie **locale** (`localStorage`)

---

## 2. Stratégie de marché (ordre validé)

| Phase | Cible | Modèle |
|-------|--------|--------|
| **1** | Parents d’élèves | B2C — abonnement famille |
| **2** | Enseignants solo | B2B léger — abonnement pro + classes |
| **3** | Établissements scolaires | B2B — licence annuelle, facturation institutionnelle |

**Logique :** les parents paient rapidement (MVP) ; les enseignants apportent volume et crédibilité ; les écoles verrouillent le revenu récurrent.

---

## 3. Décisions produit — Phase 1 (parents)

Les choix suivants sont **figés** pour le MVP parents :

| # | Sujet | Décision |
|---|--------|----------|
| 1 | **Contenu** | **Fourni par l’éditeur** — catalogue de listes publiées (curriculum Harmos), pas de création de listes par le parent au lancement |
| 2 | **Accès enfant** | **Profil enfant avec PIN** (4–6 chiffres), sans email obligatoire pour l’enfant |
| 3 | **Monétisation** | **Option C** — 14 jours tout débloqué, puis **paywall strict** (pas de freemium permanent) |
| 4 | **Rôle parent sur le contenu** | **Pas d’assignation manuelle** — l’enfant choisit dans le catalogue **auto-filtré** (année Harmos + langues) ; le parent **paie et observe** |

### 3.1 Positionnement phase 1

> *« Aide ton enfant à réviser le vocabulaire des langues à la maison »*

Pas encore « plateforme scolaire institutionnelle » — focus B2C parents.

---

## 4. Parcours utilisateur

### 4.1 Parent (payeur + observateur)

1. Inscription (email + mot de passe, ou connexion Google)
2. Souscription à l’essai / abonnement (Stripe — voir § 6)
3. **Ajouter un enfant** : prénom, année Harmos (6–11), langue(s)
4. **Définir un PIN** pour cet enfant (4–6 chiffres ; modifiable par le parent)
5. Consulter le **tableau de bord** : progression, listes jouées, mots manqués, gestion abonnement

Le parent **ne sélectionne pas** les listes à réviser — c’est l’**enfant** qui choisit dans le catalogue filtré sur son profil.

### 4.2 Enfant (sans email)

1. Écran **« Je suis un élève »** → choix du prénom sur l’appareil du foyer
2. Saisie du **PIN**
3. Accès au **catalogue auto-filtré** (année Harmos + langues du profil) et aux modes **Défi** / **Swipe**
4. **Choix libre** d’une liste à réviser
5. Progression enregistrée sur le **profil enfant** (serveur)

### 4.3 Parent — suivi (sans curatelle du contenu)

- Temps de révision, **listes effectivement jouées**, résultats Défi/Swipe
- Aperçu optionnel du catalogue disponible pour l’enfant (lecture seule)
- Réinitialisation du PIN, activation/désactivation d’un profil enfant
- Gestion de l’abonnement (portail Stripe)

---

## 5. Modèle de monétisation — Option C

### 5.1 Règles

| Période | Accès |
|---------|--------|
| **Jours 1 à 14** (essai) | Catalogue complet, jusqu’à **3 enfants**, Défi + Swipe, statistiques parent — équivalent abonnement Famille |
| **Jour 15+** sans paiement | **Blocage total** du jeu ; écran « Essai terminé » + invitation à s’abonner |
| **Après paiement** | Reprise immédiate ; **données conservées** |

**Démarrage de l’essai recommandé :** à la **création du premier enfant** (engagement réel du parent).

**Pendant l’essai :** bandeau « Essai — X jours restants » ; rappels optionnels J-3 et J-1.

**Paywall strict :** pas de liste gratuite permanente — simplifie le produit et la conversion.

### 5.2 Offres tarifaires (indicatif Suisse)

| Offre | Prix indicatif | Contenu |
|-------|----------------|---------|
| **Essai** | 14 jours gratuits | Comme Famille |
| **Famille** | 12 CHF / mois | Jusqu’à 3 enfants, catalogue complet, stats |
| **Famille annuel** | 120 CHF / an | ~2 mois offerts, meilleure rétention |

Facturation **uniquement sur le compte parent**. Pas de paiement par l’enfant mineur.

### 5.3 Stripe — recommandations

- Produit : **« Famille Lexigo »**
- Essai : `trial_period_days: 14` ou équivalent Billing
- **Carte à l’inscription** recommandée (meilleure conversion qu’au jour 14 seul)
- Webhooks : `trial_will_end`, `subscription.updated`, `payment_failed`
- Portail client Stripe pour annulation / factures

Pour les **écoles** (phase 3) : facture PDF, bon de commande — hors scope MVP.

---

## 6. Contenu et catalogue

### 6.1 Source des listes

- L’**éditeur** crée et publie les listes (outil admin Lexigo actuel, migré vers base de données)
- Champs existants réutilisés : `title`, `subject`, `annee`, `niveau`, `published`
- Les listes **`published`** du catalogue plateforme sont visibles par l’**enfant**, filtrées automatiquement

### 6.2 Filtre catalogue enfant (automatique)

| Critère | Source |
|---------|--------|
| Année Harmos | `lexigo_lists.annee` = année du profil enfant (`harmos_year`) |
| Langue / matière | `lexigo_lists.subject` ∈ `child.languages[]` (ex. Allemand, Anglais) |
| Visibilité | `published = true` et `is_platform_catalog = true` |

**Pas d’assignation parent au MVP.** L’enfant parcourt et choisit une liste ; le parent voit ensuite ce qui a été joué (progression).

### 6.3 Assignation manuelle — hors scope MVP parents

- **Parent** : ne assigne pas de listes (rôle payeur + observateur)
- **Enseignant (phase 2)** : assignera des listes à une classe via `child_list_assignments` ou équivalent classe

### 6.4 Hors scope MVP parents

- Création de listes par le parent (possible en V2 light)
- Classes, codes enseignant, partage entre élèves
- Autres modules que Lexigo
- SSO cantonal / Microsoft 365 scolaire

---

## 7. Sécurité du PIN enfant

| Règle | Détail |
|-------|--------|
| Stockage | **Hash** (bcrypt ou argon2) + salt — jamais le PIN en clair |
| Format | 4 à 6 chiffres |
| Brute force | Après 5 échecs → cooldown 15 minutes |
| Récupération | Réinitialisation **uniquement par le parent** |
| Appareil partagé | Liste des enfants du foyer sur l’écran « Je suis un élève » |

---

## 8. Modèle de données (socle multi-phases)

Conçu pour les phases 2 (enseignants) et 3 (écoles) sans refonte majeure.

```
users
  id, email, role (parent | teacher | school_admin | student)
  stripe_customer_id, subscription_status, trial_started_at
  stripe_subscription_id

children
  id, parent_id
  display_name, harmos_year, languages[]
  pin_hash, pin_salt, is_active

student_profiles          -- pivot unique « apprenant »
  id, child_id              (phase 1)
  user_id, class_id         (phases 2–3, nullable au départ)

lexigo_lists              -- migration depuis lists.json
  id, métadonnées actuelles, is_platform_catalog, owner_teacher_id (nullable)

lexigo_progress
  student_profile_id, list_id, swipe_data, defi_data, ...

child_list_assignments    -- phase 2 enseignant (devoirs) ; inutilisé au MVP parents
  child_id, list_id

-- Phase 2–3 (prévu, pas implémenté au MVP)
organizations, classes, enrollments
```

**Règle d’or :** un seul `student_profile` par apprenant ; le parent, l’enseignant et l’école y accèdent via des vues différentes plus tard.

**Logique d’accès jeu :**

```
canPlay = subscription_status IN (trialing, active)
         OR (essai en cours ET now < trial_ends_at)

Après essai sans paiement → expired_trial → canPlay = false
```

---

## 9. Architecture technique cible

```
[ React — plateforme + module Lexigo ]
              ↓ JWT (session parent / contexte enfant)
[ API Fastify — API plateforme unique ]
              ↓
[ PostgreSQL ]
  users, children, subscriptions, student_profiles
  lexigo_lists, lexigo_progress
```

### 9.1 Stack recommandée

| Besoin | Outil |
|--------|--------|
| Auth + base | **Supabase** (Auth + Postgres + RLS) ou **Clerk** + Postgres |
| Paiement | **Stripe Billing** |
| API | **Fastify** actuel (étendu) |
| Frontend | **React + Ant Design** (existant) |
| Routes | `/app` (parent), `/child` (PIN), `/lexigo/*` (jeu) |

### 9.2 Évolution depuis Lexigo actuel

1. Migrer `lists.json` → PostgreSQL (`is_platform_catalog = true`)
2. Remplacer / compléter progression `localStorage` → API
3. Ajouter auth parent + profils enfants + PIN
4. Intégrer Stripe + paywall
5. Conserver les écrans Défi / Swipe ; brancher `student_profile_id`

---

## 10. Écrans à construire (MVP)

| # | Écran | Rôle |
|---|--------|------|
| 1 | Landing + inscription | Parent |
| 2 | Checkout Stripe (essai 14 j) | Parent |
| 3 | Ajouter enfant + PIN | Parent |
| 4 | Tableau de bord (progression, listes jouées) | Parent |
| 5 | « Je suis un élève » → PIN | Enfant |
| 6 | Catalogue jeu filtré (choix liste) | Enfant |
| 7 | Défi / Swipe (existant) | Enfant |
| 8 | Paywall fin d’essai | Parent + enfant |
| 9 | Gestion abonnement | Parent |

**Switch** permanent : « Espace parent » ↔ « Réviser (enfant) ».

---

## 11. Conformité — Suisse (nLPD)

| Point | Mesure |
|-------|--------|
| Mineurs | Inscription et **consentement par le parent** |
| Données enfant | Prénom + PIN ; pas d’email obligatoire |
| Hébergement | **Suisse ou UE** (Supabase EU, Infomaniak, etc.) |
| Transparence | Politique de confidentialité claire |
| Facturation | Parent uniquement — pas de vente directe aux mineurs |
| Écoles (phase 3) | DPA (accord de traitement des données) |

---

## 12. Phase 2 — Enseignants solo (aperçu)

| Élément | Détail |
|---------|--------|
| Comptes | Enseignant + classes + élèves (code ou QR) |
| Produit | Admin listes, assignation, dashboard progression |
| Tarifs | Gratuit limité (1 classe, 30 élèves) ; Pro 12–25 CHF/mois |
| Pont | Fusion / sync **élève classe ↔ profil enfant parent** (à prévoir tôt) |

Les enseignants deviennent un **canal d’acquisition** vers les abonnements parents.

---

## 13. Phase 3 — Écoles (aperçu)

| Élément | Détail |
|---------|--------|
| Vente | Devis, bon de commande, contrat cadre |
| Comptes | Organisation → admin école → enseignants → élèves |
| Tarifs | Licence annuelle (ex. 2–5 CHF/élève/an, minimum 500–2000 CHF/an) |
| Produit | Console admin, pack multi-modules, conformité, pilotes trimestriels |

---

## 14. Roadmap indicative

| Période | Livrable |
|---------|----------|
| **M1** | Auth parent, enfants + PIN, catalogue en base |
| **M2** | Progression serveur, parcours enfant, branchement Défi/Swipe |
| **M3** | Stripe essai 14 j + paywall, abonnement Famille |
| **M4** | Stats parent, bêta 10–20 familles |
| **M3–M6** | Phase 2 enseignants (classes, dashboard) |
| **M6–M12** | Phase 3 pilotes écoles |

---

## 15. Risques et atténuations

| Risque | Atténuation |
|--------|-------------|
| Abandon au jour 14 | Rappels J-3/J-1 ; compte à rebours visible |
| Refus carte à l’inscription | Page de réassurance ; annulation simple |
| Enfant bloqué brutalement | Message « Demande à ton parent » |
| Double progression parent/enseignant (phase 2) | `student_profile` unique dès la phase 1 |
| Données élèves | Hébergement CH/UE ; pas de revente de données |

---

## 16. Synthèse des décisions

| Domaine | Choix retenu |
|---------|----------------|
| Vision | Plateforme multi-modules ; Lexigo = module langues |
| Marché (ordre) | Parents → enseignants solo → écoles |
| Contenu MVP | **Catalogue fourni par l’éditeur** ; enfant choisit dans le filtre profil |
| Rôle parent contenu | **Paie + observe** — pas d’assignation manuelle |
| Enfant | **Profil + PIN**, pas d’email |
| Monétisation MVP | **14 jours tout débloqué → paywall strict** |
| Payeur | Parent (Stripe) |
| Stack | Supabase/Clerk + Postgres + Stripe + Fastify + React |

---

*Document généré pour le projet Lexigo — usage interne / partage investisseurs ou partenaires.*
