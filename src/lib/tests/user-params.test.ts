import { describe, expect, test } from "vitest";

import { parseUsersParams } from "@/lib/admin/users-params";

describe("Page field tests", () => {
  test("Empty returns page 1", () => {
    expect(parseUsersParams({}).page).toBe(1);
  });
  test("Explicit undefined returns page 1", () => {
    expect(parseUsersParams({ page: undefined }).page).toBe(1);
  });
  test.each([
    ["1", 1],
    ["3", 3],
    ["100", 100],
  ])("parseUserParams({page: %s}) -> %s", (input, expected) => {
    expect(parseUsersParams({ page: input }).page).toBe(expected);
  });
  test("Check empty string returns page 1", () => {
    expect(parseUsersParams({ page: "" }).page).toBe(1);
  });
  test.each(["0", "-3"])(
    "parseUserParams({page: %s}) -> {page: 1}",
    (input) => {
      expect(parseUsersParams({ page: input }).page).toBe(1);
    },
  );
  test("Check alphabetic string returns page 1", () => {
    expect(parseUsersParams({ page: "abc" }).page).toBe(1);
  });
  test("Check float returns page 1", () => {
    expect(parseUsersParams({ page: "2.5" }).page).toBe(1);
  });
  test("Check over maximum returns page 1", () => {
    expect(parseUsersParams({ page: "101" }).page).toBe(1);
  });
  test("Check single element array coerces", () => {
    expect(parseUsersParams({ page: ["2"] }).page).toBe(2);
  });
  test("Check multiple item array returns page 1", () => {
    expect(parseUsersParams({ page: ["2", "3"] }).page).toBe(1);
  });
});
