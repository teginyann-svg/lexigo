export const PROFILE_ROLE_SUPER_ADMIN = "super_admin" as const;

export function isSuperAdminRole(role: string | null | undefined): boolean {
  return role === PROFILE_ROLE_SUPER_ADMIN;
}
