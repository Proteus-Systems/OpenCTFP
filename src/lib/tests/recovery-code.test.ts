import { generateRecoveryCode } from "@/lib/codes/recovery-code";
import { describe, expect, test } from "vitest";

describe("Test generateRecoveryCode", () => {
  test("Check returns expected format", { repeats: 1000 }, () => {
    const code = generateRecoveryCode();
    expect(code).toMatch(
      /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/,
    );
  });

  test(
    "Check codes are correct length without hyphens",
    { repeats: 1000 },
    () => {
      const code = generateRecoveryCode();
      const stripped = code.replaceAll("-", "");

      expect(stripped.length).toBe(16);
    },
  );

  test("Check no duplicates", () => {
    const generatedCodes: string[] = [];
    for (let i = 0; i < 10000; i++) {
      const code = generateRecoveryCode();
      generatedCodes.push(code);
    }
    const codeSet = new Set(generatedCodes);

    expect(codeSet.size).toEqual(generatedCodes.length);
  });
});
