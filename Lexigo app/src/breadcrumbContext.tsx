import React, { createContext, useContext, useMemo, useState } from "react";

type BreadcrumbOverride = {
  listEditTitle?: string;
};

type BreadcrumbContextValue = {
  override: BreadcrumbOverride;
  setOverride: React.Dispatch<React.SetStateAction<BreadcrumbOverride>>;
};

const BreadcrumbContext = createContext<BreadcrumbContextValue | null>(null);

export function BreadcrumbProvider(props: { children: React.ReactNode }) {
  const [override, setOverride] = useState<BreadcrumbOverride>({});
  const value = useMemo(() => ({ override, setOverride }), [override]);
  return <BreadcrumbContext.Provider value={value}>{props.children}</BreadcrumbContext.Provider>;
}

export function useBreadcrumbOverride() {
  const ctx = useContext(BreadcrumbContext);
  if (!ctx) throw new Error("useBreadcrumbOverride must be used within BreadcrumbProvider");
  return ctx;
}

