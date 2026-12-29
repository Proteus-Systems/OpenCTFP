import { hasRole } from "@/lib/roles";

export function canManageEvent(
  user: { id: string; role?: string | null },
  event: { organiserId: string },
): boolean {
  if (user.role === "owner") {
    return true;
  }

  if (!hasRole(user.role, "organiser")) {
    return false;
  }

  return user.id === event.organiserId;
}
