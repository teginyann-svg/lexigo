import React, { createContext, useContext, useMemo } from "react";
import type { UserCourseSelection } from "./userCourseNav";

const UserCourseSelectionContext = createContext<UserCourseSelection | null>(null);

export function UserCourseSelectionProvider({
  selection,
  children,
}: {
  selection: UserCourseSelection | null;
  children: React.ReactNode;
}) {
  const value = useMemo(() => selection, [selection]);
  return (
    <UserCourseSelectionContext.Provider value={value}>{children}</UserCourseSelectionContext.Provider>
  );
}

export function useUserCourseSelection(): UserCourseSelection | null {
  return useContext(UserCourseSelectionContext);
}
