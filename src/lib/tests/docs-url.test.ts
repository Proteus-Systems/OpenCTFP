import { describe, expect, test } from "vitest";

import { getDocsUrl } from "@/lib/utils";

describe("Test getDocsUrl", () => {
  test("Check defaults to https://docs.openctfp.uk/", () => {
    expect(getDocsUrl()).toBe("https://docs.openctfp.uk/");
  });

  test.each(["/self-hosting/", "/self-hosting/#updating"])(
    "Check %s returns full url string",
    (path) => {
      expect(getDocsUrl(path)).toBe(`https://docs.openctfp.uk${path}`);
    },
  );
});
