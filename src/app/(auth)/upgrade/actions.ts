"use server";

import z from "zod";

import { credentialsSchema } from "@/lib/auth/credentials-schema";
import {
  upgradeGuest,
  type UpgradeGuestResult,
} from "@/lib/auth/upgrade-guest";

export async function upgradeGuestAction(
  params: z.infer<typeof credentialsSchema>,
): Promise<UpgradeGuestResult> {
  const checkResult = credentialsSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }
  return upgradeGuest(checkResult.data);
}
