#!/usr/bin/env node
/**
 * Vérifie que le schéma Supabase (étape 1) est en place.
 * Usage: npm run verify:supabase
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

const sb = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const tables = [
  "profiles",
  "children",
  "student_profiles",
  "lexigo_lists",
  "child_list_assignments",
  "lexigo_progress",
  "skolia_game_progress",
];

let failed = false;

console.log("Vérification schéma Supabase…\n");

for (const table of tables) {
  const { error } = await sb.from(table).select("*", { count: "exact", head: true });
  if (error) {
    console.error(`❌ ${table}: ${error.message}`);
    failed = true;
  } else {
    console.log(`✓ ${table}`);
  }
}

const { count, error: countErr } = await sb
  .from("lexigo_lists")
  .select("*", { count: "exact", head: true });

if (countErr) {
  console.error(`❌ lexigo_lists count: ${countErr.message}`);
  failed = true;
} else {
  console.log(`\nlexigo_lists: ${count ?? 0} ligne(s)`);
  if ((count ?? 0) === 0) {
    console.log("→ Lance: npm run migrate:lists-to-db");
  }
}

const { error: tracksErr } = await sb.from("lexigo_lists").select("tracks").limit(1);
if (tracksErr) {
  if (/tracks/i.test(tracksErr.message)) {
    console.error(`❌ lexigo_lists.tracks: colonne absente — npm run migrate:004-tracks`);
    failed = true;
  } else {
    console.error(`❌ lexigo_lists.tracks: ${tracksErr.message}`);
    failed = true;
  }
} else {
  console.log("✓ lexigo_lists.tracks (filières VG/VP)");
}

if (failed) {
  console.error(
    "\nSchéma incomplet : exécute dans SQL Editor :\n" +
      "  - supabase/migrations/001_lexigo_platform_schema.sql\n" +
      "  - supabase/migrations/002_skolia_game_progress.sql\n" +
      "  - supabase/migrations/004_list_tracks.sql",
  );
  process.exit(1);
}

console.log("\n✅ Schéma OK (étapes 1 + progression jeux + tracks).");
process.exit(0);
