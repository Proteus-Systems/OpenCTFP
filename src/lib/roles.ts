// Most privileged first
export const ROLES = ["owner", "organiser", "player"] as const;

export type Role = (typeof ROLES)[number];

export function isRole(role: string | null | undefined): role is Role {
  if (typeof role !== "string") {
    return false;
  }
  return (ROLES as readonly string[]).includes(role);
}

export function hasRole(
  role: string | null | undefined,
  required: Role,
): boolean {
  if (!role || !isRole(role)) return false;
  return ROLES.indexOf(role) <= ROLES.indexOf(required);
}
