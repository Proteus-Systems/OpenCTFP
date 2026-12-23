import { describe, expect, test } from "vitest";

import { parseUsersParams } from "@/lib/admin/users-params";

describe("Page field tests", () => {
  test("Check empty returns page 1", () => {
    expect(parseUsersParams({}).page).toBe(1);
  });

  test("Check explicit undefined returns page 1", () => {
    expect(parseUsersParams({ page: undefined }).page).toBe(1);
  });

  test.each([
    ["1", 1],
    ["3", 3],
    ["100", 100],
  ])("Check valid (%s) returns (%s) ", (input, expected) => {
    expect(parseUsersParams({ page: input }).page).toBe(expected);
  });

  test("Check empty string returns page 1", () => {
    expect(parseUsersParams({ page: "" }).page).toBe(1);
  });

  test.each(["0", "-3"])(
    "Check invalid number (%s) returns page 1",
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

describe("Query field tests", () => {
  test("Check empty field returns empty string", () => {
    expect(parseUsersParams({}).q).toBe("");
  });

  test("Check explicit undefined returns empty string", () => {
    expect(parseUsersParams({ q: undefined }).q).toBe("");
  });

  test("Check empty string returns empty string", () => {
    expect(parseUsersParams({ q: "" }).q).toBe("");
  });

  test("Check valid returns valid", () => {
    expect(parseUsersParams({ q: "alex" }).q).toBe("alex");
  });

  test("Check returns trimmed", () => {
    expect(parseUsersParams({ q: "  alex  " }).q).toBe("alex");
  });

  test("Check max characters unchanged", () => {
    expect(parseUsersParams({ q: "a".repeat(100) }).q).toBe("a".repeat(100));
  });

  test("Check over max characters returns empty string", () => {
    expect(parseUsersParams({ q: "a".repeat(101) }).q).toBe("");
  });

  test("Check max characters trimmed correctly", () => {
    expect(parseUsersParams({ q: " " + "a".repeat(100) + " " }).q).toBe(
      "a".repeat(100),
    );
  });

  test("Check array reverts to empty string", () => {
    expect(parseUsersParams({ q: ["a", "b"] }).q).toBe("");
  });
});

describe("Query and page fields test together", () => {
  test("Check valid fields return expected result", () => {
    expect(parseUsersParams({ q: "alex", page: "2" })).toEqual({
      q: "alex",
      page: 2,
    });
  });

  test("Check query stays and page defaults", () => {
    expect(parseUsersParams({ q: "alex", page: "abc" })).toEqual({
      q: "alex",
      page: 1,
    });
  });

  test("Check query defaults and page stays", () => {
    expect(parseUsersParams({ q: "a".repeat(101), page: "2" })).toEqual({
      q: "",
      page: 2,
    });
  });

  test("Empty object returns correct defaults", () => {
    expect(parseUsersParams({})).toEqual({
      q: "",
      page: 1,
    });
  });
});
