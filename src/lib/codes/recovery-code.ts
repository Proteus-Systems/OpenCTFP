import {
  CODE_ALPHABET,
  generateCode,
  GROUP_SIZE,
} from "@/lib/codes/generate-code";

export const RECOVERY_CODE_GROUPS = 4;
export const RECOVERY_CODE_LENGTH = RECOVERY_CODE_GROUPS * GROUP_SIZE;

export function normaliseRecoveryCode(input: string): string | null {
  const code = input.toUpperCase().replaceAll(/[\s-]/g, "");

  if (code.length !== RECOVERY_CODE_LENGTH) {
    return null;
  }
  if (!code.split("").every((char) => CODE_ALPHABET.includes(char))) {
    return null;
  }
  return code;
}

export function generateRecoveryCode(): string {
  return generateCode(RECOVERY_CODE_GROUPS);
}
