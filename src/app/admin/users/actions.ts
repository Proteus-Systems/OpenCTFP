"use server";

import z from "zod";

import { banUser } from "@/lib/admin/ban-user";
import { changeRole } from "@/lib/admin/change-role";
import { deleteUser } from "@/lib/admin/delete-user";
import {
  resetPassword,
  type ResetPasswordResult,
} from "@/lib/admin/reset-password";
import {
  resetRecoveryCode,
  type ResetRecoveryCodeResult,
} from "@/lib/admin/reset-recovery-code";
import { unbanUser } from "@/lib/admin/unban-user";
import { ROLES } from "@/lib/roles";

const changeRoleSchema = z.object({
  targetId: z.string("must be a valid ID").trim().min(1, "must be a valid ID"),
  newRole: z.enum(ROLES, "must be a valid role"),
});

const resetPasswordSchema = z.object({
  targetId: z.string("must be a valid ID").trim().min(1, "must be a valid ID"),
});

const banUserSchema = z.object({
  targetId: z.string("must be a valid ID").trim().min(1, "must be a valid ID"),
  reason: z
    .string("must be a valid string")
    .trim()
    .max(500, "too long")
    .optional(),
});

const unbanUserSchema = z.object({
  targetId: z.string("must be a valid ID").trim().min(1, "must be a valid ID"),
});

const deleteUserSchema = z.object({
  targetId: z.string("must be a valid ID").trim().min(1, "must be a valid ID"),
});

const resetRecoveryCodeSchema = z.object({
  targetId: z.string("must be a valid ID").trim().min(1, "must be a valid ID"),
});

export async function changeRoleAction(
  params: z.infer<typeof changeRoleSchema>,
) {
  const checkResult = changeRoleSchema.safeParse(params);
  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }
  return changeRole(checkResult.data);
}

export async function resetPasswordAction(
  params: z.infer<typeof resetPasswordSchema>,
): Promise<ResetPasswordResult> {
  const checkResult = resetPasswordSchema.safeParse(params);
  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }
  return resetPassword(checkResult.data);
}

export async function banUserAction(params: z.infer<typeof banUserSchema>) {
  const checkResult = banUserSchema.safeParse(params);
  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }
  return banUser(checkResult.data);
}

export async function unbanUserAction(params: z.infer<typeof unbanUserSchema>) {
  const checkResult = unbanUserSchema.safeParse(params);
  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }
  return unbanUser(checkResult.data);
}

export async function deleteUserAction(
  params: z.infer<typeof deleteUserSchema>,
) {
  const checkResult = deleteUserSchema.safeParse(params);
  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }
  return deleteUser(checkResult.data);
}

export async function resetRecoveryCodeAction(
  params: z.infer<typeof resetRecoveryCodeSchema>,
): Promise<ResetRecoveryCodeResult> {
  const checkResult = resetRecoveryCodeSchema.safeParse(params);
  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return resetRecoveryCode(checkResult.data);
}
