import { generateCode, GROUP_SIZE } from "@/lib/codes/generate-code";

export const RECOVERY_CODE_GROUPS = 4;
export const RECOVERY_CODE_LENGTH = RECOVERY_CODE_GROUPS * GROUP_SIZE;

export function generateRecoveryCode(): string {
  return generateCode(RECOVERY_CODE_GROUPS);
}
