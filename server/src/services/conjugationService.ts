import { createRequire } from "node:module";
import conjugationFr from "conjugation-fr";
import {
  CONJUGATION_SLOTS,
  PRACTICE_MODE_IDS,
  classifyFrenchVerbGroup,
  displayPronounForRow,
  formHasHardEnding,
  normalizeConjugationQuery,
  type ConjugationModeId,
  type ConjugationSearchHit,
  type ConjugationTable,
  type PracticeAspectFilter,
  type PracticeFormat,
  type PracticeQuestion,
  type VerbConjugationPayload,
} from "../domain/conjugation";
import { buildClozeSentence } from "../domain/conjugationCloze";

const require = createRequire(import.meta.url);

type VerbMeta = { t?: string; aux?: string | string[] };

type ConjugateRow = {
  pronoun: string;
  pronounIndex: number;
  verb: string;
};

const verbsMeta = require("conjugation-fr/verbs-fr.json") as Record<string, VerbMeta>;
const INFINITIVES = Object.keys(verbsMeta).sort((a, b) => a.localeCompare(b, "fr"));

/** form normalisée → infinitifs qui la produisent */
let formIndex: Map<string, Set<string>> | null = null;
let formIndexBuilding: Promise<void> | null = null;

/** Verbiste: `aux` is a string or an array (e.g. avoir/être). */
function normalizeAuxiliary(raw: unknown): string | null {
  if (typeof raw === "string") {
    const s = raw.trim();
    return s || null;
  }
  if (Array.isArray(raw)) {
    const parts = raw
      .map((x) => String(x ?? "").trim())
      .filter(Boolean);
    if (parts.length === 0) return null;
    return parts.join(" / ");
  }
  return null;
}

function primaryAuxiliary(raw: unknown): "avoir" | "être" {
  const label = normalizeAuxiliary(raw)?.toLowerCase() ?? "avoir";
  if (label === "être" || label.startsWith("être")) return "être";
  return "avoir";
}

function conjugateSlot(infinitive: string, mode: string, tense: string): ConjugateRow[] {
  try {
    const rows = conjugationFr.conjugate(infinitive, mode, tense) as ConjugateRow[];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

/** Infinitif passé (Bescherelle) : « avoir écrit » / « être allé » — pas natif dans conjugation-fr. */
function syntheticInfinitivePast(infinitive: string, auxiliaryRaw: unknown): ConjugateRow[] {
  const ppRows = conjugateSlot(infinitive, "participle", "past-participle");
  const barePp = ppRows.map((r) => r.verb).find((f) => f && !/\s/.test(f));
  if (!barePp) return [];
  const aux = primaryAuxiliary(auxiliaryRaw);
  return [{ pronoun: "i", pronounIndex: -1, verb: `${aux} ${barePp}` }];
}

function rowsForSlot(
  infinitive: string,
  slot: (typeof CONJUGATION_SLOTS)[number],
  auxiliaryRaw: unknown,
): ConjugateRow[] {
  if (slot.synthetic && slot.tense === "infinitive-past") {
    return syntheticInfinitivePast(infinitive, auxiliaryRaw);
  }
  return conjugateSlot(infinitive, slot.mode, slot.tense);
}

function indexFormTokens(form: string, infinitive: string, into: Map<string, Set<string>>) {
  const full = normalizeConjugationQuery(form);
  if (!full) return;
  const add = (key: string) => {
    let set = into.get(key);
    if (!set) {
      set = new Set();
      into.set(key, set);
    }
    set.add(infinitive);
  };
  add(full);
  for (const token of full.split(" ")) {
    if (token.length >= 2) add(token);
  }
}

async function buildFormIndex(): Promise<Map<string, Set<string>>> {
  const into = new Map<string, Set<string>>();
  // Yield occasionally so the event loop stays responsive during cold start.
  let n = 0;
  for (const infinitive of INFINITIVES) {
    const auxRaw = verbsMeta[infinitive]?.aux;
    for (const slot of CONJUGATION_SLOTS) {
      const rows = rowsForSlot(infinitive, slot, auxRaw);
      for (const row of rows) {
        indexFormTokens(row.verb, infinitive, into);
      }
    }
    n += 1;
    if (n % 400 === 0) {
      await new Promise((r) => setImmediate(r));
    }
  }
  return into;
}

export function ensureConjugationFormIndex(): Promise<void> {
  if (formIndex) return Promise.resolve();
  if (!formIndexBuilding) {
    formIndexBuilding = buildFormIndex()
      .then((map) => {
        formIndex = map;
      })
      .finally(() => {
        formIndexBuilding = null;
      });
  }
  return formIndexBuilding;
}

export function listConjugationInfinitives(query?: string, limit = 40): string[] {
  const q = normalizeConjugationQuery(query ?? "");
  const max = Math.min(Math.max(limit, 1), 100);
  if (!q) return INFINITIVES.slice(0, max);
  const starts: string[] = [];
  const includes: string[] = [];
  for (const inf of INFINITIVES) {
    const n = normalizeConjugationQuery(inf);
    if (n.startsWith(q)) starts.push(inf);
    else if (n.includes(q)) includes.push(inf);
    if (starts.length >= max) break;
  }
  return [...starts, ...includes].slice(0, max);
}

export function getVerbConjugation(infinitiveRaw: string): VerbConjugationPayload | null {
  const key = String(infinitiveRaw ?? "").trim().toLowerCase();
  if (!key) return null;

  const exact =
    verbsMeta[key] != null
      ? key
      : INFINITIVES.find((inf) => normalizeConjugationQuery(inf) === normalizeConjugationQuery(key));
  if (!exact) return null;

  const meta = verbsMeta[exact];
  const auxiliary = normalizeAuxiliary(meta?.aux);
  const tables: ConjugationTable[] = [];
  for (const slot of CONJUGATION_SLOTS) {
    const rows = rowsForSlot(exact, slot, meta?.aux).map((row) => ({
      pronoun: displayPronounForRow(row.pronoun, row.pronounIndex),
      pronounIndex: row.pronounIndex,
      form: row.verb,
    }));
    if (rows.length === 0) continue;
    tables.push({ ...slot, rows });
  }

  const template = meta?.t ?? null;
  const { group, groupLabel } = classifyFrenchVerbGroup(exact, template);

  return {
    infinitive: exact,
    auxiliary,
    template,
    group,
    groupLabel,
    tables,
  };
}

export async function searchConjugation(query: string, limit = 30): Promise<ConjugationSearchHit[]> {
  const q = normalizeConjugationQuery(query);
  if (!q) return [];
  const max = Math.min(Math.max(limit, 1), 80);

  const hits: ConjugationSearchHit[] = [];
  const seen = new Set<string>();

  for (const inf of listConjugationInfinitives(q, max)) {
    hits.push({ infinitive: inf, match: "infinitive" });
    seen.add(inf);
  }

  await ensureConjugationFormIndex();
  const fromForms = formIndex?.get(q);
  if (fromForms) {
    for (const inf of [...fromForms].sort((a, b) => a.localeCompare(b, "fr"))) {
      if (seen.has(inf)) continue;
      hits.push({ infinitive: inf, match: "form", matchedForm: query.trim() });
      seen.add(inf);
      if (hits.length >= max) break;
    }
  }

  // Prefix match on indexed forms (short queries only — avoid scanning 500k keys for 1 letter).
  if (hits.length < max && q.length >= 3 && formIndex) {
    for (const [form, infinitives] of formIndex) {
      if (!form.startsWith(q)) continue;
      for (const inf of infinitives) {
        if (seen.has(inf)) continue;
        hits.push({ infinitive: inf, match: "form", matchedForm: form });
        seen.add(inf);
        if (hits.length >= max) break;
      }
      if (hits.length >= max) break;
    }
  }

  return hits.slice(0, max);
}

export function conjugationCatalogStats() {
  return {
    verbCount: INFINITIVES.length,
    formIndexReady: formIndex != null,
    formCount: formIndex?.size ?? null,
  };
}

function shuffleInPlace<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = items[i]!;
    items[i] = items[j]!;
    items[j] = tmp;
  }
  return items;
}

function pickUnique<T>(pool: T[], count: number): T[] {
  const copy = shuffleInPlace([...pool]);
  return copy.slice(0, Math.min(count, copy.length));
}

export type GeneratePracticeInput = {
  infinitives: string[];
  modes: ConjugationModeId[];
  aspect: PracticeAspectFilter;
  count: number;
  format?: PracticeFormat;
};

export function generatePracticeQuestions(input: GeneratePracticeInput): {
  questions: PracticeQuestion[];
} {
  const modes = new Set(
    input.modes.filter((m): m is ConjugationModeId =>
      (PRACTICE_MODE_IDS as readonly string[]).includes(m),
    ),
  );
  if (modes.size === 0) {
    throw Object.assign(new Error("Choisissez au moins un mode."), { code: "MODES_REQUIRED" });
  }

  const infinitives = [
    ...new Set(
      input.infinitives
        .map((v) => String(v ?? "").trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  if (infinitives.length === 0) {
    throw Object.assign(new Error("Ajoutez au moins un verbe."), { code: "VERBS_REQUIRED" });
  }

  const count = input.count;
  if (![10, 20, 30, 40, 50].includes(count)) {
    throw Object.assign(new Error("Nombre de questions invalide (10–50 par 10)."), {
      code: "COUNT_INVALID",
    });
  }

  type Candidate = PracticeQuestion & { hard: boolean };
  const hardPool: Candidate[] = [];
  const easyPool: Candidate[] = [];
  let seq = 0;

  for (const raw of infinitives) {
    const payload = getVerbConjugation(raw);
    if (!payload) continue;
    for (const table of payload.tables) {
      if (!modes.has(table.mode)) continue;
      if (input.aspect !== "both" && table.aspect !== input.aspect) continue;
      for (const row of table.rows) {
        const pronoun = String(row.pronoun ?? "").trim();
        const expected = String(row.form ?? "").trim();
        if (!pronoun || !expected) continue;
        const hard = formHasHardEnding(payload.infinitive, expected);
        const item: Candidate = {
          id: `q-${seq++}`,
          infinitive: payload.infinitive,
          mode: table.mode,
          tense: table.tense,
          modeLabel: table.modeLabel,
          tenseLabel: table.tenseLabel,
          pronoun,
          expected,
          hard,
        };
        if (hard) hardPool.push(item);
        else easyPool.push(item);
      }
    }
  }

  const totalAvailable = hardPool.length + easyPool.length;
  if (totalAvailable === 0) {
    throw Object.assign(
      new Error("Aucune forme disponible pour ces verbes / modes / temps."),
      { code: "NO_FORMS" },
    );
  }

  const target = Math.min(count, totalAvailable);
  const hardTarget = Math.min(hardPool.length, Math.ceil(target * 0.7));
  const pickedHard = pickUnique(hardPool, hardTarget);
  const remaining = target - pickedHard.length;
  const pickedEasy = pickUnique(easyPool, remaining);
  // If still short (few easy forms), top up from leftover hard forms.
  const needMore = target - pickedHard.length - pickedEasy.length;
  let extraHard: Candidate[] = [];
  if (needMore > 0) {
    const used = new Set(pickedHard.map((q) => q.id));
    const leftoverHard = hardPool.filter((q) => !used.has(q.id));
    extraHard = pickUnique(leftoverHard, needMore);
  }

  const format: PracticeFormat = input.format === "cloze" ? "cloze" : "form";
  const questions = shuffleInPlace(
    [...pickedHard, ...pickedEasy, ...extraHard].map(({ hard: _h, ...q }) => {
      if (format !== "cloze") return q;
      const cloze = buildClozeSentence(q);
      return { ...q, ...cloze };
    }),
  );

  return { questions };
}
