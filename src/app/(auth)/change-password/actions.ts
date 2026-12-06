"use server";

import { changePassword } from "@/lib/auth/change-temp-password";
import z from "zod";

const changePasswordSchema = z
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

export async function changePasswordAction(
  params: z.infer<typeof changePasswordSchema>,
) {
  const checkResult = changePasswordSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return changePassword(checkResult.data);
}
