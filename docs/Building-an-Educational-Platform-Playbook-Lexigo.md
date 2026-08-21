# Building an educational platform — Lexigo / Skolia playbook

Adapted from BassBird’s **Building an Educational Platform Playbook** for **Skolia** ([skolia.ch](https://skolia.ch)) and its first module **Lexigo** (vocab revision: Défi, Swipe), plus early maths hubs (Calculy / Space Quest).

Related docs:

- Parent MVP implementation: [`guide-implementation-mvp-parents.md`](guide-implementation-mvp-parents.md)
- Monetisation framing: [`monetisation-plateforme-lexigo.md`](monetisation-plateforme-lexigo.md)
- Deploy: [`deploiement-infomaniak.md`](deploiement-infomaniak.md)
- Agent rules: `.cursor/rules/` (`app-coherence`, `infomaniak-deploy-remind`, …)

---

## One-line summary

Outcome → Harmos path → list/track catalog → thin play loop → gates & progress → signature practice (Défi/Swipe) → billing → production checklist → coherent growth.

---

## How to use this playbook

Work **top to bottom**. Each numbered phase is a **gate**. Finish the **Do** list until the **Exit criterion** is true before treating the phase as done.

- Parallelize only **inside** a phase (e.g. legal copy while hardening auth), not across distant phases.
- Checkmarks below are a **snapshot of the repo** (Skolia MVP + tracks work). Re-validate on production, not only localhost.
- When pedagogy or access changes: update **data + dependent UI/copy in the same turn** (see `app-coherence.mdc`).

### Status legend

| Mark | Meaning |
|------|---------|
| ✅ | Largely done in product/code |
| 🟡 | Partial — finish checklist items |
| ⬜ | Not done / next focus |

---

## Phase map at a glance

| # | Phase | Status |
|---|--------|--------|
| 1 | Clarify the learner and the outcome | ✅ |
| 2 | Design the curriculum before the UI | 🟡 (pilot cell locked) |
| 3 | Define the content model (single source of truth) | 🟡 |
| 4 | Ship a thin vertical slice (MVP) | ✅ |
| 5 | Auth, identity, and access gates | ✅ |
| 6 | Progress, assessment, and motivation | 🟡 |
| 7 | Interaction quality for the skill domain | 🟡 |
| 8 | Monetization that matches the learning promise | ✅ |
| 9 | Content production pipeline | 🟡 |
| 10 | Product surface architecture | 🟡 |
| 11 | Engineering foundations | ✅ |
| 12 | Analytics and learning feedback loops | ⬜ |
| 13 | Legal, trust, and accessibility | ⬜ |
| 14 | Launch readiness and operations | 🟡 |
| 15 | Iterate with coherence, not feature sprawl | 🟡 |

---

## Recommended sequence (Lexigo / Skolia)

| When | Phases | Focus |
|------|--------|--------|
| Done / validate | 4–5, 8, 11 | Parent → child PIN → Défi/Swipe → Stripe → paywall |
| **Do next** | **1–3** (write & lock), then **6–7, 9–10** | Curriculum clarity, honest progress, content ops |
| Before paid traffic | **12–14** | Analytics, legal, Infomaniak launch checklist |
| Ongoing | **15** | Grow path; no kitchen-sink LMS |

Timelines assume 1 builder + you as pedagogy owner. Scale the calendar, not skipped phases.

---

## Core principle

An educational platform is a **curriculum delivery system** first, and a web app second. If the learning path (Harmos year + filière + lists + practice) is unclear, UI, payments, and analytics will not create retention.

**Skolia-specific:** Parent pays; child revises. Lexigo = vocab module. Multiplication hubs and the French **Verbox** (conjugaison) reference module are additional verticals — keep official-program content (EN/DE/Maths/Latin) and the parent–child loop coherent when expanding.

---

## Phase 1 — Clarify the learner and the outcome 🟡

**Summary:** Define who learns, what they can do after, and what you will not teach yet.

**Why:** Without a sharp outcome, the catalog grows sideways (random lists, mixed maths) and progress becomes meaningless.

### Do

1. Write one sentence: *« Après N semaines, un élève de [année Harmos] en [VG1/VG2/VP] peut ___ en contexte réel (école / contrôle). »*
2. List 3–5 jobs-to-be-done (e.g. mémoriser la liste de la semaine, réussir le Défi sans indices, Swipe ≥ X % rétention).
3. Name the **anti-audience** (not for: adults learning casual travel phrases only; not a full LMS for teachers yet).
4. Pick one skill domain for mastery loops: **vocabulaire scolaire (Lexigo)** — keep maths as optional add-on until vocab path is solid.
5. Lock market order already decided: **parents → teachers → schools**.

### Exit criterion

A one-page learner profile + measurable end skill exists and is shared (this file or a short Notion/doc) by product and pedagogy.

### Lexigo notes

- Filières: **VG1 / VG2 / VP** (`src/tracks.ts`).
- Years: Harmos mapping (`src/schoolYears.ts`).
- Buyer = parent; learner = child with PIN.

### Locked — outcome sentence (2026-08-07)

> After **6 weeks**, a Harmos learner on **VG1, VG2, or VP** can **target weak official-program vocab**, **practice it in Défi/Swipe until mastery improves**, and **show clearer comprehension and better scores** on those lists.

Intent (product owner): for each Harmos year and each track, revise official-program parts the learner is weak on; raise competence, comprehension, and school results.

### Locked — jobs-to-be-done (Swiss official curriculum lens)

1. **Locate weakness in the official program** — Identify which parts of the Harmos / cantonal (e.g. PER) expectations for their year and filière the learner has not yet mastered.
2. **Practise those program parts deliberately** — Revisit the matching vocabulary / competence items until recall and use improve (not only “open a list once”).
3. **Consolidate errors in the same learning cycle** — Return to missed items in the same week so fragile knowledge becomes stable.
4. **Make progress visible to the home** — The parent (or adult) can see that the learner worked on program-aligned material this week and whether mastery is moving.

### Locked — anti-audience

Not for (this phase / MVP):

- A **full teacher LMS** (classes, assignments, school admin, gradebooks)
- **Adult** self-learners outside the Swiss school (Harmos) parent–child context

### Locked — market order

**Parents → teachers → schools** (unchanged).

### Locked — 90-day focus (content build)

Neither “vocab only” nor “vocab vs maths equal” as a product tradeoff. **Priority is building official-program content** for:

- **English**
- **German**
- **Maths**
- **Latin**

Aligned to Harmos year + filière (VG1 / VG2 / VP) where relevant. Platform loop already exists; the gate is **curriculum coverage**, not more shell features.

### Phase 1 — complete ✅

Outcome, jobs, anti-audience, market order, and 90-day content focus are locked.

---

## Phase 2 — Design the curriculum before the UI 🟡

**Summary:** Build a learning path: years / filières, ordered lists, concept ↔ practice pairing.

**Why:** UI without a path becomes a content dump. Paths create sequencing and honest “what’s next”.

### Do

1. For each year you sell (e.g. 6e–11e Harmos), list **ordered** published lists (or weekly packs).
2. Tag each list with **tracks** (VG1, VG2, VP) and languages / matières matching child profiles.
3. Pair every list with practice: at least **Défi** and/or **Swipe** (already the product surfaces).
4. Define **done** per list: e.g. Swipe first-attempt mastery ≥ N %, or Défi “errors cleared” — not “opened once”.
5. Keep path order unique so parent dashboard “lists played” and child “next” stay honest.

### Exit criterion

A spreadsheet or DB query lists every path item with year, track(s), order, and linked practice mode.

### Lexigo notes

- Lists live in `lexigo_lists` (+ migration `004` `tracks`).
- Parent does **not** assign lists in MVP; child picks from filtered catalog.
- Admin edit: `/lists` / `ListEditPage` (niveau, année, tracks).

### Locked — pilot cell (2026-08-07)

| Field | Value |
|-------|--------|
| Year | **9e** (Harmos) |
| Subject | **German** |
| Tracks | **VG1 + VG2 + VP** |

Next in this phase: ordered list of **official-program parts** for this cell (then map each to a Lexigo list / practice unit). Note where VG and VP diverge (shared core vs track-specific blocks). Latin / English / Maths cells come after this pilot path is solid.

### Your action

List the **ordered program parts** for **9e German (VG1 + VG2 + VP)** — themes / chapters / competence blocks as in the official program (names are enough; word lists can come later). Aim for a sequence a learner would follow over ~6 weeks or a term. Mark items that are **VP-only** or **VG-only** if they differ.

---

## Phase 3 — Define the content model (single source of truth) 🟡

**Summary:** One catalog schema drives API, admin, child catalog, and (later) emails.

**Why:** Duplicated titles and flags across JSON snapshot + DB create contradictions.

### Do

1. Stable list IDs; fields: title, year, tracks, languages, published, platform catalog flag.
2. Prefer **Supabase `lexigo_lists`** as source of truth; JSON snapshot only for game-only builds.
3. Derive child catalog + parent “available lists” from the same filters (year, matières, tracks).
4. Never mark content “free forever” by accident — trial is **time-based access**, not a free catalog flag soup.
5. Coherence rule: pedagogy change → list data + filters + play entry + docs in the same change.

### Exit criterion

Adding or editing one list updates admin + child catalog + play from shared data (verify with `npm run verify:supabase` + one UI pass).

### Lexigo notes

- Scripts: `npm run migrate:lists-to-db`, `migrate:004-tracks`, `verify:supabase`.
- Hardcoded snapshot: `src/api/hardcodedListsSnapshot.ts` (keep in sync when using game-only builds).

---

## Phase 4 — Ship a thin vertical slice (MVP) ✅

**Summary:** Parent signup → child PIN → catalog → Défi/Swipe → progress → parent sees activity.

**Why:** A beautiful empty shell teaches nothing. A narrow complete loop validates retention.

### Do (reference — largely shipped)

- First path segment: published lists for the child’s year/languages (+ track).
- Practice: Défi + Swipe.
- Persist progress (`lexigo_progress`).
- Parent dashboard shows activity.
- Deferred: teacher accounts, school SSO, native apps, AI coach.

### Exit criterion

A new family can complete the loop without support and see progress on `/app`.

### Validate yourself

1. Signup → add child → start trial.  
2. Child PIN → open a list → finish one Swipe set.  
3. Parent `/app` shows activity.

---

## Phase 5 — Auth, identity, and access gates ✅

**Summary:** Accounts, child sessions, clear trial vs paid surfaces.

### Do (shipped)

- Supabase auth (email); parent JWT on API.
- Child session token after PIN.
- Access: trialing / active → play; else paywall (`RequirePlayAccess`, `enforcePlayAccess`).
- Entitlements on **profile** (server), not only client.

### Exit criterion

Incognito tests: signed-out, trial, expired trial, paid — match the access matrix.

### Access matrix (Lexigo)

| Surface | Guest | Trial / paid parent+child | Expired / no sub |
|---------|-------|---------------------------|------------------|
| Marketing / home | OK | OK | OK |
| `/app` parent | login | OK | OK (subscribe CTA) |
| Child catalog + Défi/Swipe | — | OK | Blocked (paywall) |
| Progress / play APIs | — | OK | 403 |

---

## Phase 6 — Progress, assessment, and motivation 🟡

**Summary:** Honest totals, mastery vs started, parent-visible signals.

### Do

1. Countable units: lists with real Défi/Swipe attempts; define mastery (Swipe first-attempt %, Défi errors cleared).
2. Do not count “opened catalog” as done.
3. Parent cards: lists played, last activity, “révisé cette semaine”, Swipe mastery % (shipped v1).
4. Optional later: streaks / practice journal — only if tied to real sessions.
5. Audit dashboard % against a manual count on 2–3 children.

### Exit criterion

Dashboard metrics match a manual audit of completed practice for sample children.

### Your action

Pick 2 test children; play known amounts; verify `/app` numbers. Fix mismatches before marketing “suivi de progression”.

---

## Phase 7 — Interaction quality for the skill domain 🟡

**Summary:** Défi grading and Swipe UX must stay pedagogically correct (accents, sets, retry).

### Do

1. Signature surfaces: **Défi** (typed recall) and **Swipe** (recognition / confidence).
2. Keep grading rules centralized (`answerGrading.ts`); don’t fork per page.
3. Respect `lexilogo-play-defi-scope.mdc` — Défi-only work must not silently change flashcards.
4. Empty / locked / paywall states explicit — never fake a playable list.
5. Spot-play after grading or set-size changes; automate checks when you can.

### Exit criterion

Critical grading cases (accents FR/DE/EN/IT, case rules) documented and spot-checked; Swipe set/retry flow stable on phone.

---

## Phase 8 — Monetization that matches the learning promise ✅

**Summary:** 14-day trial → paywall; Stripe Checkout + Portal + webhooks.

### Do (shipped)

- Model: trial then subscription (Famille).
- Checkout + Customer Portal; webhook → `profiles` entitlement.
- Align FAQ / subscribe / TrialBanner with the same promise.
- Keep return URLs session-safe (`APP_URL` / origin — see `stripe-return-origin.mdc`).

### Exit criterion

Test-mode purchase, cancel, portal return update access correctly (local + prod-like).

### Validate

`stripe listen --forward-to localhost:3001/api/webhooks/stripe` + card `4242…`.

---

## Phase 9 — Content production pipeline 🟡

**Summary:** How new lists enter without breaking filters, tracks, or progress.

### Do

1. Template fields: title, year, tracks, languages, entries, published.
2. Same-turn checklist: DB/admin save → child catalog filter → play → (optional) snapshot sync.
3. Editorial voice: plain, school-appropriate; no claims about lists you didn’t publish.
4. Run `migrate:004-tracks` / verify schema when columns change.
5. Media light (icons only unless you add list art later).

### Exit criterion

A new list ships in one change that updates every dependent surface (admin → child → play).

### Your action

Write a 5-line **“new list” checklist** you follow every time (paste into Appendix B).

---

## Phase 10 — Product surface architecture 🟡

**Summary:** Hub (catalog) vs play workspace vs parent account vs admin.

### Do

1. **Hub:** course home, vocab catalog, multiplication hub.  
2. **Workspace:** Défi / Swipe immersive play (stable header, track toggle).  
3. **Account:** `/app` — children, billing, dashboard.  
4. **Admin:** `/lists`, super-admin — never public without auth.  
5. Freeze public URLs for skolia.ch (`VITE_USE_HISTORY_ROUTER=1`).

### Exit criterion

Hub ↔ play ↔ parent navigation does not wipe child session or flash blank paywall incorrectly.

---

## Phase 11 — Engineering foundations ✅

**Summary:** Typed stack, domain modules, deployable Build vs Start.

### Do (in place)

- TypeScript front + server; domain vs routes.
- Infomaniak: static `dist/` + Node API; Supabase EU; Stripe webhooks.
- Env split: `VITE_*` at Build vs secrets at Start (`docs/deploiement-infomaniak.md`).
- Agent rules imported from Bassbird for coherence, deploy reminders, UI verify.

### Exit criterion

`npm run build` green; production restart procedure documented; verify:supabase when schema changes.

---

## Phase 12 — Analytics and learning feedback loops ⬜

**Summary:** Measure activation and drop-off — then change the path.

### Do

1. Events: signup, first child, trial start, first Défi/Swipe complete, checkout, churn.
2. Content: which lists started vs finished; drop-off by set.
3. Weekly review (even a spreadsheet): one pedagogy fix owned.
4. Talk to 5 families after first cohort before teachers phase.

### Exit criterion

You can answer: where do learners stop, and which content fix has an owner.

---

## Phase 13 — Legal, trust, and accessibility ⬜

**Summary:** Terms, privacy (children), consent, usable play UI.

### Do

1. Privacy (parent + child data, EU hosting), CGU, contact — before paid ads.
2. Clear cancel via Stripe Customer Portal copy in-app.
3. Keyboard / contrast basics on Défi and Swipe (Enter primary already partly there).
4. nLPD / consent notes as already framed in monetisation doc.

### Exit criterion

Legal pages match real billing and data practices; no dark patterns on cancel.

---

## Phase 14 — Launch readiness and operations 🟡

**Summary:** Security, smoke tests, backups, Infomaniak Build/Start.

### Do

1. Critical: HTTPS, secrets off client, webhook verify, admin lock, auth redirects `https://skolia.ch/**`.
2. Smoke: login, child PIN, one Swipe loop, one paywall, one checkout test on **production**.
3. Backups: Supabase + list export habit.
4. After every ship: say if Infomaniak Build/Start must change (`infomaniak-deploy-remind.mdc`).
5. Tick [`guide-pas-a-pas-skolia-ch.md`](guide-pas-a-pas-skolia-ch.md) on the live domain.

### Exit criterion

All critical checklist items green on **skolia.ch**.

---

## Phase 15 — Iterate with coherence, not feature sprawl 🟡

**Summary:** Expand year/track coverage; keep claims and progress aligned.

### Do

1. Add the next year/language only when the previous pilot’s lists and drills are solid.
2. Pedagogy change → list + filters + play + parent copy in the same change.
3. Resist AI coach / teacher LMS until the parent–child vocab loop retains families.
4. Prefer deepening Défi/Swipe over unrelated verticals (or consciously productise maths as module 2).
5. Quarterly prune: unpublish stubs; finish or remove “coming soon”.

### Exit criterion

Roadmap is path-driven; marketing never promises lists or modules that are not built.

---

## Anti-patterns (avoid)

- Building a generic multi-school LMS before 20 solid published lists.
- Catalog with no “done” definition (opened ≠ mastered).
- Hard-coding year/track filters in five places.
- Progress that counts page opens as mastery.
- Paywall copy that disagrees with TrialBanner / subscribe / FAQ.
- Launching without webhook-tested entitlements on production.
- Teachers, AI, and marketplace before the first family loop retains users.

---

## MVP checklist (Lexigo / Skolia)

| Item | Status |
|------|--------|
| Learner outcome sentence written and approved | ✅ Phase 1 |
| Path for pilot year × track with ordered lists | ⬜ Phase 2 |
| Catalog schema with stable IDs (+ tracks) | 🟡 |
| Auth + access matrix implemented | ✅ |
| Défi + Swipe live | ✅ |
| Progress persistence + parent dashboard | 🟡 audit |
| Checkout / trial tested in test mode | ✅ |
| Legal pages + production checklist | ⬜ |
| Analytics signup → first complete | ⬜ |

---

## Appendix A — Phase 1 worksheet

Copy and fill:

```text
Outcome sentence: LOCKED
After 6 weeks, a Harmos learner on VG1, VG2, or VP can target weak official-program
vocab, practice it in Défi/Swipe until mastery improves, and show clearer
comprehension and better scores on those lists.

Jobs-to-be-done: LOCKED (Swiss curriculum lens)
1. Locate weakness in the official program (year + filière / Harmos–PER expectations).
2. Practise those program parts deliberately until recall/use improve.
3. Consolidate errors in the same learning cycle (same week).
4. Make progress visible to the home (worked this week + mastery moving).

Anti-audience: LOCKED
- Full teacher LMS
- Adult learners (outside Swiss school parent–child use)

Primary domain for next 90 days: LOCKED — build content for English, German, Maths, Latin
Market order: LOCKED — parents → teachers → schools
```

---

## Appendix B — New list checklist (Phase 9)

```text
[ ] Title, year, tracks, languages set
[ ] Entries graded-friendly (same rules as answerGrading)
[ ] published = true only when ready
[ ] Appears in child catalog for matching profile + track
[ ] Défi + Swipe open and save progress
[ ] Parent available-lists preview OK (if used)
[ ] Snapshot synced if game-only build matters
```

---

## Next concrete step

→ **Phase 1 complete.**  
→ **Phase 2:** pilot = **9e × German × VG1+VG2+VP** — list ordered official-program parts for that cell.