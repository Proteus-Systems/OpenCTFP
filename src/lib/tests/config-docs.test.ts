import { readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { envSchema } from "@/lib/config-schema";

const keys = Object.keys(envSchema.shape);

const envReferencePage = readFileSync(
  "docs/src/content/docs/reference/environment-variables.md",
  { encoding: "utf-8" },
);

describe("Test environment variables reference", () => {
  test.each(keys)("Check %s is on the reference page", (key) => {
    expect(envReferencePage).toContain("| `" + key + "`");
  });
});
