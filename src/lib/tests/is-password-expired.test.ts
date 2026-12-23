import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { isPasswordExpired } from "@/lib/auth/is-password-expired";

describe("Test isPasswordExpired", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-07T12:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test.each([null, undefined])("Check %s returns true", (input) => {
    expect(isPasswordExpired(input)).toBe(true);
  });

  test("Check current time returns true", () => {
    expect(isPasswordExpired(new Date("2026-12-07T12:00:00.000Z"))).toBe(true);
  });

  test("Check 1ms before current time returns true", () => {
    expect(isPasswordExpired(new Date("2026-12-07T11:59:59.999Z"))).toBe(true);
  });

  test("Check 1ms after current time returns false", () => {
    expect(isPasswordExpired(new Date("2026-12-07T12:00:00.001Z"))).toBe(false);
  });
});
