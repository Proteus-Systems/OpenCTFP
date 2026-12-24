import { describe, expect, test } from "vitest";

import { getReleaseUrl } from "@/lib/utils";

const RELEASES_URL =
  "https://github.com/Proteus-Systems/OpenCTFP/releases/tag/";

describe("Test getReleaseUrl", () => {
  test.each(["v0.2.0", "v0.2.0-alpha.1"])(
    "Check %s returns the right url",
    (version) => {
      expect(getReleaseUrl(version)).toBe(`${RELEASES_URL}${version}`);
    },
  );

  test.each(["dev", "", "0.2.0"])("Check '%s' returns null", (input) => {
    expect(getReleaseUrl(input)).toBeNull();
  });
});
