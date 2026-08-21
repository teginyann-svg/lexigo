import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createEmptyList, vocabListSchema, type VocabList } from "../domain/vocab";
import type { ListStoreBackend } from "./listStoreTypes";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, "../../data/lists.json");

type Db = { lists: VocabList[] };

function readDb(): Db {
  try {
    const raw = fs.readFileSync(dataPath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    const lists = Array.isArray((parsed as { lists?: unknown }).lists)
      ? (parsed as { lists: unknown[] }).lists
      : [];
    return { lists: lists.map((l) => vocabListSchema.parse(l)) };
  } catch {
    return { lists: [] };
  }
}

function writeDb(db: Db) {
  fs.mkdirSync(path.dirname(dataPath), { recursive: true });
  const json = JSON.stringify(db, null, 2);
  fs.writeFileSync(dataPath, json, "utf8");

  if (process.env.LEXIGO_DESKTOP_BACKUP === "0") return;
  try {
    const custom = process.env.LEXIGO_DESKTOP_BACKUP_PATH?.trim();
    const candidates = custom
      ? [custom]
      : [
          path.join(os.homedir(), "Desktop", "LexiGo-lists-backup.json"),
          path.join(os.homedir(), "Bureau", "LexiGo-lists-backup.json"),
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

    const msg = lastErr instanceof Error ? lastErr.message : String(lastErr);
    process.stderr.write(
      `[lexigo] Desktop backup failed (${candidates.join(", ")}): ${msg}\n`,
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    process.stderr.write(`[lexigo] Desktop backup failed (unexpected): ${msg}\n`);
  }
}

export const jsonListStore: ListStoreBackend = {
  async list() {
    return readDb().lists.sort((a, b) => b.updatedAt - a.updatedAt);
  },
  async get(id: string) {
    return readDb().lists.find((l) => l.id === id) ?? null;
  },
  async create(id: string) {
    const db = readDb();
    const list = createEmptyList(id);
    db.lists.unshift(list);
    writeDb(db);
    return list;
  },
  async patch(id: string, patch: Partial<VocabList>) {
    const db = readDb();
    const idx = db.lists.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    const prev = db.lists[idx]!;
    const mergedCorrectionRules = {
      ...prev.correctionRules,
      ...(patch.correctionRules ?? {}),
    };
    const next = vocabListSchema.parse({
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
  async delete(id: string) {
    const db = readDb();
    const before = db.lists.length;
    db.lists = db.lists.filter((l) => l.id !== id);
    if (db.lists.length === before) return false;
    writeDb(db);
    return true;
  },
};
