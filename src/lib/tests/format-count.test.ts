import { describe, expect, test } from "vitest";

import { formatCount } from "@/lib/utils";

describe("Test formatCount", () => {
  test.each([
    [0, "0 events"],
    [1, "1 event"],
    [2, "2 events"],
    [11, "11 events"],
    [21, "21 events"],
  ])("formats %i as %s", (count, expected) => {
    expect(formatCount(count, "event")).toBe(expected);
  });

  test("uses the noun it's given", () => {
    expect(formatCount(1, "player")).toBe("1 player");
    expect(formatCount(3, "player")).toBe("3 players");
  });
});
