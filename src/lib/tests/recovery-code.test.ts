import {
  generateRecoveryCode,
  hashRecoveryCode,
  normaliseRecoveryCode,
} from "@/lib/codes/recovery-code";
import { afterEach, describe, expect, test, vi } from "vitest";

describe("Test normaliseRecoveryCode", () => {
  const VALID_CODE = "ABCD-EFGH-JKMN-PQ23";
  const VALID_CODE_NORMALISED_RESULT = "ABCDEFGHJKMNPQ23";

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

describe("Test hashRecoveryCode", () => {
  const VALID_CODE_1 = "ABCDEFGHJKMNPQ23";
  const VALID_CODE_2 = "32QPNMKJHGFEDCBA";

  const KNOWN_ANSWER =
    "15b4c6fb0487c9afb5bcfd6e5adca58897ec1093a584126cf36f62e4c452e9b7";

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("Check same input gives the same hash", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "secret");

    expect(hashRecoveryCode(VALID_CODE_1)).toBe(hashRecoveryCode(VALID_CODE_1));
  });

  test("Check different inputs give different hashes", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "secret");

    expect(hashRecoveryCode(VALID_CODE_1)).not.toBe(
      hashRecoveryCode(VALID_CODE_2),
    );
  });

  test("Check different spellings of a code give the same hash", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "secret");

    const a = normaliseRecoveryCode("ABCD-EFGH-JKMN-PQ23");
    const b = normaliseRecoveryCode("abcd efgh jkmn pq23");

    if (a === null || b === null) {
      throw new Error("Normaliser rejected a valid spelling");
    }

    expect(hashRecoveryCode(a)).toBe(hashRecoveryCode(b));
  });

  test("Check output is 64 hex chars", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "secret");
    const hash = hashRecoveryCode(VALID_CODE_1);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  test("Check different secret gives a different hash", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "secret");
    const a = hashRecoveryCode(VALID_CODE_1);
    vi.stubEnv("BETTER_AUTH_SECRET", "secret2");
    const b = hashRecoveryCode(VALID_CODE_1);

    expect(a).not.toBe(b);
  });

  test("Check missing secret throws", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "");

    expect(() => hashRecoveryCode(VALID_CODE_1)).toThrow(
      "A secret is required for hashing recovery codes",
    );
  });

  test("Check hash output is fixed; changing it breaks every existing recovery code", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "secret");

    expect(hashRecoveryCode(VALID_CODE_1)).toBe(KNOWN_ANSWER);
  });
});
