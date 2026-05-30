import { createHmac, timingSafeEqual } from "node:crypto";

export type ChildSessionClaims = {
  childId: string;
  studentProfileId: string;
  parentId: string;
};

type SignedPayload = ChildSessionClaims & { exp: number };

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

function sessionSecret(): string {
  return (
    process.env.LEXIGO_CHILD_SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "lexigo-dev-child-session"
  );
}

export function signChildSessionToken(
  claims: ChildSessionClaims,
  ttlMs: number = DEFAULT_TTL_MS,
): string {
  const payload: SignedPayload = { ...claims, exp: Date.now() + ttlMs };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", sessionSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyChildSessionToken(token: string): SignedPayload | null {
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", sessionSecret()).update(body).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SignedPayload;
    if (Date.now() > payload.exp) return null;
    if (!payload.childId || !payload.studentProfileId || !payload.parentId) return null;
    return payload;
  } catch {
    return null;
  }
}

export const CHILD_SESSION_TTL_MS = DEFAULT_TTL_MS;
