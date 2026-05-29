import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createEmptyList, vocabListSchema, type VocabList } from "../domain/vocab";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, "../../data/lists.json");

type Db = { lists: VocabList[] };

function readDb(): Db {
  try {
    const raw = fs.readFileSync(dataPath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    const lists = Array.isArray((parsed as any)?.lists) ? (parsed as any).lists : [];
    return { lists: lists.map((l: unknown) => vocabListSchema.parse(l)) };
  } catch {
    return { lists: [] };
  }
}

function writeDb(db: Db) {
  fs.mkdirSync(path.dirname(dataPath), { recursive: true });
  const json = JSON.stringify(db, null, 2);
  fs.writeFileSync(dataPath, json, "utf8");

  // Desktop backup (best-effort, never blocks primary save).
  // Enabled by default; set LEXIGO_DESKTOP_BACKUP="0" to disable.
  if (process.env.LEXIGO_DESKTOP_BACKUP === "0") return;
  try {
    const custom = process.env.LEXIGO_DESKTOP_BACKUP_PATH?.trim();
    const candidates = custom
      ? [custom]
      : [
          path.join(os.homedir(), "Desktop", "LexiGo-lists-backup.json"),
          path.join(os.homedir(), "Bureau", "LexiGo-lists-backup.json"), // fallback for some setups
        ];

    let lastErr: unknown = null;
    for (const p of candidates) {
      try {
        fs.mkdirSync(path.dirname(p), { recursive: true });
        fs.writeFileSync(p, json, "utf8");
        return;
      } catch (e) {
        lastErr = e;
      }
    }

    // If we can't write, log a warning (but never block primary save).
    const msg = lastErr instanceof Error ? lastErr.message : String(lastErr);
    process.stderr.write(
      `[lexigo] Desktop backup failed (${candidates.join(", ")}): ${msg}\n`,
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    process.stderr.write(`[lexigo] Desktop backup failed (unexpected): ${msg}\n`);
  }
}

export const listStore = {
  list(): VocabList[] {
    return readDb().lists.sort((a, b) => b.updatedAt - a.updatedAt);
  },
  get(id: string): VocabList | null {
    return readDb().lists.find((l) => l.id === id) ?? null;
  },
  create(id: string): VocabList {
    const db = readDb();
    const list = createEmptyList(id);
    db.lists.unshift(list);
    writeDb(db);
    return list;
  },
  patch(id: string, patch: Partial<VocabList>): VocabList | null {
    const db = readDb();
    const idx = db.lists.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    const prev = db.lists[idx]!;
    /** Fusionner les règles : un PATCH partiel ne doit pas effacer les autres clés (ex. ignorePunctuation seul). */
    const mergedCorrectionRules = {
      ...prev.correctionRules,
      ...(patch.correctionRules ?? {}),
    };
    const next: VocabList = vocabListSchema.parse({
      ...prev,
      ...patch,
      correctionRules: mergedCorrectionRules,
      id,
      updatedAt: Date.now(),
    });
    db.lists[idx] = next;
    writeDb(db);
    return next;
  },
  delete(id: string): boolean {
    const db = readDb();
    const before = db.lists.length;
    db.lists = db.lists.filter((l) => l.id !== id);
    if (db.lists.length === before) return false;
    writeDb(db);
    return true;
  },
};

