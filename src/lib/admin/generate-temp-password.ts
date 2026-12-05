import { randomInt } from "node:crypto";

const ALLOWED_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateTempPassword(): string {
  let tempPassword = "";

  for (let i = 0; i < 12; i++) {
    const char = ALLOWED_CHARS.charAt(randomInt(0, ALLOWED_CHARS.length));

    tempPassword += char;
  }

  tempPassword =
    tempPassword.slice(0, 4) +
    "-" +
    tempPassword.slice(4, 8) +
    "-" +
    tempPassword.slice(8, 12);

  return tempPassword;
}
