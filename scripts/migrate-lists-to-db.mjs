#!/usr/bin/env node
/**
 * Migre server/data/lists.json → Supabase lexigo_lists (étape 2).
 * Usage: npm run migrate:lists-to-db
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { loadEnvFile } from "./loadEnvFile.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, ".env") });
loadEnvFile(path.join(root, ".env"));

const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !key) {
  console.error("❌ SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant dans .env");
  process.exit(1);
}

const listsPath = path.join(root, "server/data/lists.json");
if (!fs.existsSync(listsPath)) {
  console.error(`❌ Fichier introuvable: ${listsPath}`);
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(listsPath, "utf8"));
const lists = Array.isArray(raw?.lists) ? raw.lists : [];
if (lists.length === 0) {
  console.log("Aucune liste dans lists.json — rien à migrer.");
  process.exit(0);
}

function toRow(list) {
  const createdAt = typeof list.createdAt === "number" ? list.createdAt : Date.now();
  const updatedAt = typeof list.updatedAt === "number" ? list.updatedAt : createdAt;
  return {
    id: list.id,
    title: list.title ?? "",
    description: list.description ?? "",
    subject: list.subject ?? "",
    classe: list.classe ?? "",
    annee: list.annee ?? "",
    niveau: list.niveau ?? "",
    published: list.published ?? false,
    is_platform_catalog: true,
    owner_teacher_id: null,
    correction_rules: list.correctionRules ?? {
      trim: false,
      caseSensitive: false,
      ignoreAccents: false,
      ignorePunctuation: false,
      fuzzyMode: "exact",
    },
    entries: Array.isArray(list.entries) ? list.entries : [],
    created_at: new Date(createdAt).toISOString(),
    updated_at: new Date(updatedAt).toISOString(),
  };
}

const sb = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const BATCH = 20;
let upserted = 0;
let errors = 0;

console.log(`Migration de ${lists.length} liste(s) vers lexigo_lists…\n`);

for (let i = 0; i < lists.length; i += BATCH) {
  const batch = lists.slice(i, i + BATCH).map(toRow);
  const { error } = await sb.from("lexigo_lists").upsert(batch, { onConflict: "id" });
  if (error) {
    console.error(`❌ Batch ${i / BATCH + 1}: ${error.message}`);
    errors += batch.length;
  } else {
    upserted += batch.length;
    console.log(`✓ ${Math.min(i + BATCH, lists.length)} / ${lists.length}`);
  }
}

const { count } = await sb.from("lexigo_lists").select("*", { count: "exact", head: true });

console.log(`\nTerminé: ${upserted} upsert(s), ${errors} erreur(s).`);
console.log(`Total en base: ${count ?? "?"} liste(s).`);

if (errors > 0) process.exit(1);
process.exit(0);
