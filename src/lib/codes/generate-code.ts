import { randomInt } from "node:crypto";

export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const GROUP_SIZE = 4;
export const GROUP_SEPARATOR = "-";

export function generateCode(groups: number): string {
  if (!Number.isInteger(groups) || groups < 1) {
    throw new Error("Groups must be a positive integer");
  }

  const codeGroups: string[] = [];

  for (let i = 0; i < groups; i++) {
    let group = "";
    for (let x = 0; x < GROUP_SIZE; x++) {
      const char = CODE_ALPHABET.charAt(randomInt(0, CODE_ALPHABET.length));

      group += char;
    }

    codeGroups.push(group);
  }
  const code = codeGroups.join(GROUP_SEPARATOR);

  return code;
}
