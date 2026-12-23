import { describe, expect, test } from "vitest";

import { hasRole, ROLES } from "@/lib/roles";

describe("Test roles helper for required owner", () => {
  test.each([
    ["player", false],
    ["organiser", false],
    ["owner", true],
  ])("hasRole(%s, owner) -> %s", (input, expected) => {
    expect(hasRole(input, "owner")).toBe(expected);
  });
});

describe("Test roles helper for required organiser", () => {
  test.each([
    ["player", false],
    ["organiser", true],
    ["owner", true],
  ])("hasRole(%s, organiser) -> %s", (input, expected) => {
    expect(hasRole(input, "organiser")).toBe(expected);
  });
});

describe("Test roles helper for required player", () => {
  test.each([
    ["player", true],
    ["organiser", true],
    ["owner", true],
  ])("hasRole(%s, player) -> %s", (input, expected) => {
    expect(hasRole(input, "player")).toBe(expected);
  });
});

describe("Test roles helper none pass", () => {
  test.each([null, undefined, "", "admin", "Owner"])(
    "hasRole(%j, any role) is false",
    (input) => {
      for (const role of ROLES) {
        expect(hasRole(input, role)).toBe(false);
      }
    },
  );
});
