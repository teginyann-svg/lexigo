#!/usr/bin/env node
/**
 * Vérifie la colonne lexigo_lists.tracks et affiche la migration à appliquer si besoin.
 * Usage: npm run migrate:004-tracks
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
const sqlPath = path.join(root, "supabase/migrations/004_list_tracks.sql");
const sql = fs.readFileSync(sqlPath, "utf8");

if (!url || !key) {
  console.error("❌ SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant dans .env");
  process.exit(1);
}

const sb = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { error } = await sb.from("lexigo_lists").select("tracks").limit(1);

if (!error) {
  console.log("✅ Colonne lexigo_lists.tracks déjà présente.");
  process.exit(0);
}

if (!/tracks/i.test(error.message)) {
  console.error(`❌ Erreur inattendue: ${error.message}`);
  process.exit(1);
}

console.log("⚠️  Colonne lexigo_lists.tracks absente.\n");
console.log("Dans Supabase Dashboard → SQL Editor → New query, colle et exécute :\n");
console.log("---");
console.log(sql.trim());
console.log("---\n");
console.log("Puis relance : npm run verify:supabase");
process.exit(1);
