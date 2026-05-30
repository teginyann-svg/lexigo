import type { Session } from "@supabase/supabase-js";
import { fetchMyChildren } from "../api/me";
import { buildHousehold, writeHousehold } from "./householdStorage";

/** Met à jour le foyer local après connexion parent ou changement d’enfants. */
export async function syncHouseholdFromSession(
  session: Session,
  parentId: string,
): Promise<void> {
  const children = await fetchMyChildren(session);
  writeHousehold(
    buildHousehold(
      parentId,
      children
        .filter((c) => c.is_active)
        .map((c) => ({
          id: c.id,
          display_name: c.display_name,
          harmos_year: c.harmos_year,
          languages: c.languages,
        })),
    ),
  );
}
