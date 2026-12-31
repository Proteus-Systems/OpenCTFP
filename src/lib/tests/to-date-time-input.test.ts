import { describe, expect, test } from "vitest";

import { toDateTimeInput } from "@/lib/utils";

describe("Test toDateTimeInput", () => {
  const date = new Date(2027, 0, 9, 8, 5);

  test("Check single digits are padded", () => {
    expect(toDateTimeInput(date)).toBe("2027-01-09T08:05");
  });

  test("Check there-and-back gives the same date", () => {
    expect(new Date(toDateTimeInput(date))).toEqual(date);
  });

  test("Check December is month 12", () => {
    expect(toDateTimeInput(new Date(2027, 11, 31, 23, 59))).toBe(
      "2027-12-31T23:59",
    );
  });
});
