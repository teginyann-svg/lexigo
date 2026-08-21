import React from "react";
import { useParentAuth } from "./ParentAuthContext";
import { syncHouseholdFromSession } from "./syncHousehold";

/** Synchronise le foyer local quand le parent est connecté (Option A). */
export function HouseholdSync() {
  const { session, user } = useParentAuth();

  React.useEffect(() => {
    if (!session || !user) return;
    void syncHouseholdFromSession(session, user.id).catch((e) => {
      console.warn("[lexigo] household sync:", e instanceof Error ? e.message : e);
    });
  }, [session, user]);

  return null;
}
