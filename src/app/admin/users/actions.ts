"use server";

import { changeRole } from "@/lib/admin/role-change";
import type { Role } from "@/lib/roles";

export async function changeRoleAction(params: {
  targetId: string;
  newRole: Role;
}) {
  return changeRole(params);
}
