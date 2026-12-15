import { generateCode } from "@/lib/codes/generate-code";

export function generateTempPassword(): string {
  return generateCode(3);
}
