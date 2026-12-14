"use server";

import { signUpGuest } from "@/lib/auth/sign-up-guest";
import z from "zod";

const signUpGuestSchema = z.object({
  name: z
    .string("Name is not valid")
    .trim()
    .min(1, "Name is required")
    .max(50, "Name is too long"),
});

export async function signUpGuestAction(
  params: z.infer<typeof signUpGuestSchema>,
): Promise<{ success: boolean; message: string }> {
  const checkResult = signUpGuestSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return signUpGuest(checkResult.data);
}
