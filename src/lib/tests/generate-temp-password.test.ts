import { describe, expect, test } from "vitest";

import { generateTempPassword } from "@/lib/admin/generate-temp-password";

describe("Test generateTempPassword", () => {
  test("Check returns expected format", { repeats: 1000 }, () => {
    const password = generateTempPassword();
    expect(password).toMatch(
      /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/,
    );
  });

  test.each(["I", "O", "0", "1"])(
    "Ensure that invalid character %s is not included",
    (invalidCharacter) => {
      for (let i = 0; i < 1000; i++) {
        const password = generateTempPassword();
        expect(password).not.toContain(invalidCharacter);
      }
    },
  );

  test(
    "Check passwords are correct length without hyphens",
    { repeats: 1000 },
    () => {
      const password = generateTempPassword();
      const stripped = password.replaceAll("-", "");

      expect(stripped.length).toBe(12);
    },
  );

  test("Check no duplicates", () => {
    const generatedPasswords: string[] = [];
    for (let i = 0; i < 10000; i++) {
      const password = generateTempPassword();
      generatedPasswords.push(password);
    }
    const passwordSet = new Set(generatedPasswords);

    expect(passwordSet.size).toEqual(generatedPasswords.length);
  });

  test("Check every character covered", () => {
    const EXPECTED_CHARS = new Set("ABCDEFGHJKLMNPQRSTUVWXYZ23456789");

    const generatedPasswords: string[] = [];

    for (let i = 0; i < 1000; i++) {
      const password = generateTempPassword();
      generatedPasswords.push(password.replaceAll("-", ""));
    }

    const charSet = new Set(generatedPasswords.join(""));

    expect(charSet).toEqual(EXPECTED_CHARS);
  });
});
