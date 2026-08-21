#!/usr/bin/env node
/**
 * Promouvoir un compte Supabase Auth en super_admin.
 * - auth.users.app_metadata.role (toujours, sans migration SQL)
 * - public.profiles.role = super_admin (si migration 003 appliquée)
 *
 * Usage:
 *   npm run set-super-admin -- teginyann@gmail.com
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { loadEnvFile } from "./loadEnvFile.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, ".env") });
loadEnvFile(path.join(root, ".env"));

const email = (process.argv[2] ?? process.env.SUPER_ADMIN_EMAIL ?? "").trim().toLowerCase();

if (!email) {
  console.error("Usage: npm run set-super-admin -- <email>");
  process.exit(1);
}

const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !key) {
  console.error("❌ SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant dans .env");
  process.exit(1);
}

const sb = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function findUserByEmail(targetEmail) {
  let page = 1;
  const perPage = 200;
  while (page <= 20) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const users = data?.users ?? [];
    const match = users.find((u) => u.email?.toLowerCase() === targetEmail);
    if (match) return match;
    if (users.length < perPage) break;
    page += 1;
  }
  return null;
}

async function main() {
  console.log(`Recherche du compte ${email}…`);

  const user = await findUserByEmail(email);
  if (!user) {
    console.error(`❌ Aucun utilisateur auth avec l’email ${email}`);
    process.exit(1);
  }

  const existingMeta = user.app_metadata ?? {};
  const { error: authErr } = await sb.auth.admin.updateUserById(user.id, {
    app_metadata: { ...existingMeta, role: "super_admin" },
  });

  if (authErr) {
    console.error(`❌ Mise à jour auth metadata: ${authErr.message}`);
    process.exit(1);
  }

  console.log(`✓ app_metadata.role = super_admin pour ${email} (${user.id})`);

  const { data: profile } = await sb.from("profiles").select("id, role").eq("id", user.id).maybeSingle();

  if (!profile) {
    const { error: insertErr } = await sb.from("profiles").insert({ id: user.id, role: "super_admin" });
    if (!insertErr) {
      console.log("✓ Profil créé avec role=super_admin");
    } else if (insertErr.message.includes("profiles_role_check")) {
      console.warn("⚠ profiles.role : exécute supabase/migrations/003_super_admin_role.sql (SQL Editor).");
    } else {
      console.warn(`⚠ Profil (insert): ${insertErr.message}`);
    }
  } else if (profile.role !== "super_admin") {
    const { error: updateErr } = await sb
      .from("profiles")
      .update({ role: "super_admin" })
      .eq("id", user.id);
    if (!updateErr) {
      console.log(`✓ profiles.role = super_admin (était: ${profile.role})`);
    } else if (updateErr.message.includes("profiles_role_check")) {
      console.warn("⚠ profiles.role : exécute supabase/migrations/003_super_admin_role.sql (SQL Editor).");
    } else {
      console.warn(`⚠ Profil (update): ${updateErr.message}`);
    }
  } else {
    console.log("✓ profiles.role était déjà super_admin");
  }

  console.log("\nReconnecte-toi dans l’app pour rafraîchir la session.");
}

main().catch((e) => {
  console.error("❌", e instanceof Error ? e.message : e);
  process.exit(1);
});
