"use server";

import z from "zod";

import {
  changeOwnPassword,
  type ChangeOwnPasswordResult,
} from "@/lib/account/change-own-password";

const changeOwnPasswordSchema = z
  .object({
    currentPassword: z
      .string("Invalid password")
      .min(1, "Current password is required"),
    newPassword: z
      .string("Invalid password")
      .min(8, "New password is too short")
      .max(128, "New password is too long"),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password cannot match current password",
    path: ["newPassword"],
  });

export async function changeOwnPasswordAction(
  params: z.infer<typeof changeOwnPasswordSchema>,
): Promise<ChangeOwnPasswordResult> {
  const checkResult = changeOwnPasswordSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
      reason: "error",
    };
  }

  return changeOwnPassword(checkResult.data);
}
