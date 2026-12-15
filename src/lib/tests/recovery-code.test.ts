import {
  generateRecoveryCode,
  normaliseRecoveryCode,
} from "@/lib/codes/recovery-code";
import { describe, expect, test } from "vitest";

const VALID_CODE = "ABCD-EFGH-JKMN-PQ23";
const VALID_CODE_NORMALISED_RESULT = "ABCDEFGHJKMNPQ23";

describe("Test normaliseRecoveryCode", () => {
  test("Check lowercase input accepted", () => {
    expect(normaliseRecoveryCode(VALID_CODE.toLowerCase())).toBe(
      VALID_CODE_NORMALISED_RESULT,
    );
  });

  test("Check whitespace between groups accepted", () => {
    expect(normaliseRecoveryCode("ABCD\nEFGH\tJKMN PQ23")).toBe(
      VALID_CODE_NORMALISED_RESULT,
    );
  });

  test("Check no hyphens accepted", () => {
    expect(normaliseRecoveryCode(VALID_CODE.replaceAll("-", ""))).toBe(
      VALID_CODE_NORMALISED_RESULT,
    );
  });

  test("Check extra hyphens accepted", () => {
    expect(normaliseRecoveryCode(VALID_CODE.replaceAll("-", "--"))).toBe(
      VALID_CODE_NORMALISED_RESULT,
    );
  });

  test("Check leading and trailing whitespace accepted", () => {
    expect(normaliseRecoveryCode(` ${VALID_CODE} `)).toBe(
      VALID_CODE_NORMALISED_RESULT,
    );
  });

  test("Check slicing gives a valid code", () => {
    expect(
      normaliseRecoveryCode(VALID_CODE.slice(0, 6) + "z" + VALID_CODE.slice(7)),
    ).toBe("ABCDEZGHJKMNPQ23");
  });

  test("Check 15 Characters rejected", () => {
    expect(normaliseRecoveryCode("AAA-AAAA-AAAA-AAAA")).toBeNull();
  });

  test("Check 17 Characters rejected", () => {
    expect(normaliseRecoveryCode("AAAAA-AAAA-AAAA-AAAA")).toBeNull();
  });

  test.each(["0", "O", "I", "1", "o", "i"])(
    "Check including %s rejected",
    (input) => {
      expect(
        normaliseRecoveryCode(
          VALID_CODE.slice(0, 6) + input + VALID_CODE.slice(7),
        ),
      ).toBeNull();
    },
  );

  test("Check empty string rejected", () => {
    expect(normaliseRecoveryCode("")).toBeNull();
  });

  test("Check white space only rejected", () => {
    expect(normaliseRecoveryCode("  ")).toBeNull();
  });

  test("Check symbols rejected", () => {
    expect(
      normaliseRecoveryCode(VALID_CODE.slice(0, 6) + "!" + VALID_CODE.slice(7)),
    ).toBeNull();
  });

  test(
    "Check generated codes normalise to the code without hyphens",
    { repeats: 1000 },
    () => {
      const code = generateRecoveryCode();
      expect(normaliseRecoveryCode(code)).toBe(code.replaceAll("-", ""));
    },
  );
});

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
