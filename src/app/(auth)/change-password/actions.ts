"use server";

import z from "zod";

import {
  changeTempPassword,
  type ChangeTempPasswordResult,
} from "@/lib/auth/change-temp-password";

const changeTempPasswordSchema = z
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
    message: "New password cannot match temporary password",
    path: ["newPassword"],
  });

export async function changeTempPasswordAction(
  params: z.infer<typeof changeTempPasswordSchema>,
): Promise<ChangeTempPasswordResult> {
  const checkResult = changeTempPasswordSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
      reason: "error",
    };
  }

  return changeTempPassword(checkResult.data);
}
