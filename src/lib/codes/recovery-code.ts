import {
  CODE_ALPHABET,
  generateCode,
  GROUP_SIZE,
} from "@/lib/codes/generate-code";
import { createHmac } from "node:crypto";

export const RECOVERY_CODE_GROUPS = 4;
export const RECOVERY_CODE_LENGTH = RECOVERY_CODE_GROUPS * GROUP_SIZE;
const RECOVERY_CODE_HASH_LABEL = "recovery-code:";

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

export function hashRecoveryCode(normalised: string): string {
  const secret = process.env.BETTER_AUTH_SECRET;

  if (!secret) {
    throw new Error("A secret is required for hashing recovery codes");
  }

  return createHmac("sha256", secret)
    .update(RECOVERY_CODE_HASH_LABEL + normalised)
    .digest("hex");
}
