import { randomBytes } from "node:crypto";

const SIGNING_KEY_BYTES = 32;

export function generateSigningKey(): string {
  const bytes = randomBytes(SIGNING_KEY_BYTES);
  return bytes.toString("hex");
}
