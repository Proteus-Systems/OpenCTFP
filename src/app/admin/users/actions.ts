"use server";

import { banUser } from "@/lib/admin/ban-user";
import { changeRole } from "@/lib/admin/change-role";
import { deleteUser } from "@/lib/admin/delete-user";
import { unbanUser } from "@/lib/admin/unban-user";
import type { Role } from "@/lib/roles";

export async function changeRoleAction(params: {
  targetId: string;
  newRole: Role;
}) {
  return changeRole(params);
}

export async function banUserAction(params: {
  targetId: string;
  reason?: string;
}) {
  return banUser(params);
}

export async function unbanUserAction(params: { targetId: string }) {
  return unbanUser(params);
}

export async function deleteUserAction(params: { targetId: string }) {
  return deleteUser(params);
}
