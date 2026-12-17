"use server";

import {
  regenerateRecoveryCode,
  type RegenerateRecoveryCodeResult,
} from "@/lib/auth/regenerate-recovery-code";

export async function regenerateRecoveryCodeAction(): Promise<RegenerateRecoveryCodeResult> {
  return regenerateRecoveryCode();
}
