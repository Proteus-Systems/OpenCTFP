import { getPrettyWaitTime } from "@/lib/auth/pretty-wait-time";
import { describe, expect, test } from "vitest";

describe("Test getPrettyWaitTime", () => {
  test("Check less than a minute rounds up", () => {
    expect(getPrettyWaitTime(1)).toBe("1 minute");
  });

  test("Check exactly 1 minute returns 1 minute", () => {
    expect(getPrettyWaitTime(60_000)).toBe("1 minute");
  });

  test("Over 1 minute rounds up", () => {
    expect(getPrettyWaitTime(60_001)).toBe("2 minutes");
  });

  // 0 minutes can never happen so no need for a test
});
