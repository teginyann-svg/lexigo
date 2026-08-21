import type { SupabaseClient } from "@supabase/supabase-js";
import { MAX_PIN_ATTEMPTS, PIN_LOCKOUT_MS } from "../domain/childPin";
import { verifyChildPin } from "../lib/childPin";
import { CHILD_SESSION_TTL_MS, signChildSessionToken } from "../lib/childSessionToken";
import { ChildInactiveError } from "./childPlayListsService";
import { ChildNotFoundError } from "./childrenService";

export class PinLockedError extends Error {
  readonly lockedUntil: string;

  constructor(lockedUntil: string) {
    super("PIN temporairement bloqué");
    this.name = "PinLockedError";
    this.lockedUntil = lockedUntil;
  }
}

export class InvalidPinError extends Error {
  readonly locked: boolean;
  readonly attemptsRemaining: number;

  constructor(locked: boolean, attemptsRemaining: number) {
    super(locked ? "Trop de tentatives — réessaie plus tard" : "PIN incorrect");
    this.name = "InvalidPinError";
    this.locked = locked;
    this.attemptsRemaining = attemptsRemaining;
  }
}

export type ChildSessionResponse = {
  childSessionToken: string;
  expiresAt: string;
  child: { id: string; displayName: string };
  studentProfileId: string;
};

export async function verifyChildPinAndCreateSession(
  sb: SupabaseClient,
  childId: string,
  pin: string,
): Promise<ChildSessionResponse> {
  const { data: child, error } = await sb
    .from("children")
    .select(
      "id, display_name, pin_hash, pin_salt, pin_failed_attempts, pin_locked_until, is_active, parent_id",
    )
    .eq("id", childId)
    .maybeSingle();

  if (error) throw error;
  if (!child) throw new ChildNotFoundError();
  if (!child.is_active) throw new ChildInactiveError();

  if (child.pin_locked_until && new Date(child.pin_locked_until) > new Date()) {
    throw new PinLockedError(child.pin_locked_until);
  }

  const pinOk = verifyChildPin(pin, child.pin_hash, child.pin_salt);

  if (!pinOk) {
    const nextAttempts = (child.pin_failed_attempts ?? 0) + 1;
    const locked = nextAttempts >= MAX_PIN_ATTEMPTS;
    const updates: Record<string, unknown> = locked
      ? {
          pin_failed_attempts: 0,
          pin_locked_until: new Date(Date.now() + PIN_LOCKOUT_MS).toISOString(),
        }
      : { pin_failed_attempts: nextAttempts };

    await sb.from("children").update(updates).eq("id", childId);

    throw new InvalidPinError(
      locked,
      locked ? 0 : Math.max(0, MAX_PIN_ATTEMPTS - nextAttempts),
    );
  }

  await sb
    .from("children")
    .update({ pin_failed_attempts: 0, pin_locked_until: null })
    .eq("id", childId);

  const { data: studentProfile, error: spError } = await sb
    .from("student_profiles")
    .select("id")
    .eq("child_id", childId)
    .maybeSingle();

  if (spError) throw spError;
  if (!studentProfile) {
    throw new Error("Profil apprenant introuvable");
  }

  const parentId = child.parent_id as string;

  const expiresAt = new Date(Date.now() + CHILD_SESSION_TTL_MS).toISOString();
  const childSessionToken = signChildSessionToken({
    childId,
    studentProfileId: studentProfile.id,
    parentId,
  });

  return {
    childSessionToken,
    expiresAt,
    child: { id: child.id, displayName: child.display_name },
    studentProfileId: studentProfile.id,
  };
}
