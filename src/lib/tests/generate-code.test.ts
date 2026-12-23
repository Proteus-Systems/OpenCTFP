import { describe, expect, test } from "vitest";

import { generateCode } from "@/lib/codes/generate-code";

const CODE_SECTION_REGEX = /^[A-HJ-NP-Z2-9]{4}$/;

describe("Test generateCode", () => {
  test.each([1, 2, 3, 4])(
    "Check %s returns the correct number and qualities of groups",
    { repeats: 1000 },
    (input) => {
      const code = generateCode(input);

      const codeSections = code.split("-");

      expect(codeSections.length).toBe(input);

      codeSections.forEach((section) => {
        expect(section).toMatch(CODE_SECTION_REGEX);
      });
    },
  );

  test.each(["I", "O", "0", "1"])(
    "Check %s is not present in outputs",
    { repeats: 1000 },
    (input) => {
      expect(generateCode(4)).not.toContain(input);
    },
  );

  test.each([-1, 0, 1.5, NaN, Infinity])(
    "Check group number %s throws",
    (input) => {
      expect(() => generateCode(input)).toThrow(
        "Groups must be a positive integer",
      );
    },
  );

  test("Check every character covered", () => {
    const EXPECTED_CHARS = new Set("ABCDEFGHJKLMNPQRSTUVWXYZ23456789");

    const generatedCodes: string[] = [];

    for (let i = 0; i < 1000; i++) {
      generatedCodes.push(generateCode(4).replaceAll("-", ""));
    }

    const charSet = new Set(generatedCodes.join(""));

    expect(charSet).toEqual(EXPECTED_CHARS);
  });
});
