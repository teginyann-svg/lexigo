import type { User } from "@supabase/supabase-js";
import type { ChildSessionClaims } from "../lib/childSessionToken";

declare module "fastify" {
  interface FastifyRequest {
    authUser?: User;
    childSession?: ChildSessionClaims;
  }
}
