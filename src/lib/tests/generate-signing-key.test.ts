import { describe, expect, test } from "vitest";

import { generateSigningKey } from "@/lib/events/generate-signing-key";

describe("Test generateSigningKey", () => {
  test("Check 64 char hex generated", () => {
    expect(generateSigningKey()).toMatch(/^[0-9a-f]{64}$/);
  });

  test("Check no duplicates in large set", () => {
    const keySet = new Set(
      Array.from({ length: 1000 }, () => generateSigningKey()),
    );

    expect(keySet.size).toBe(1000);
  });
});
