"user server";

import { recoverGuest, RecoverGuestResult } from "@/lib/auth/recover-guest";
import z from "zod";

const recoverGuestSchema = z.object({
  code: z
    .string("Recovery code is not valid")
    .trim()
    .min(1, "Recovery code is required")
    .max(100, "Recovery code is too long"),
});

export async function recoverGuestAction(
  params: z.infer<typeof recoverGuestSchema>,
): Promise<RecoverGuestResult> {
  const checkResult = recoverGuestSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return recoverGuest(checkResult.data);
}
