import { describe, expect, test } from "vitest";

import { normaliseLink } from "@/lib/markdown/normalise-link";

describe("Test normaliseLink", () => {
  test.each([
    ["example.com", "https://example.com/"],
    ["example.com/rules", "https://example.com/rules"],
    ["localhost:3000", "https://localhost:3000/"],
  ])("adds https:// to %s", (input, expected) => {
    expect(normaliseLink(input)).toBe(expected);
  });

  test.each([
    ["https://example.com/", "https://example.com/"],
    ["http://ctf.lab/", "http://ctf.lab/"],
    ["HTTPS://example.com/", "https://example.com/"],
    ["mailto:me@example.com", "mailto:me@example.com"],
  ])("doesn't add https:// to %s", (input, expected) => {
    expect(normaliseLink(input)).toBe(expected);
  });

  test("removes spaces from either end", () => {
    expect(normaliseLink("  example.com  ")).toBe("https://example.com/");
  });

  test("allows another address later in the link", () => {
    expect(normaliseLink("example.com/login?next=https://other.com")).toBe(
      "https://example.com/login?next=https://other.com",
    );
  });

  test.each([
    "",
    "   ",
    "ftp://example.com",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "not a link",
  ])("refuses %j", (input) => {
    expect(normaliseLink(input)).toBeNull();
  });
});
