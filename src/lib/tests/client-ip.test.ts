import { describe, expect, test } from "vitest";

import { getClientIp } from "@/lib/utils";

describe("Test getClientIp", () => {
  test("Single entry returns that entry", () => {
    const headers = new Headers({
      "x-forwarded-for": "1.1.1.1",
    });
    expect(getClientIp(headers)).toBe("1.1.1.1");
  });

  test("Final entry returns", () => {
    const headers = new Headers({
      "x-forwarded-for": "1.1.1.1,2.2.2.2,3.3.3.3,4.4.4.4,5.5.5.5",
    });
    expect(getClientIp(headers)).toBe("5.5.5.5");
  });

  test("Messy whitespace returns last ip", () => {
    const headers = new Headers({
      "x-forwarded-for": " 1.1.1.1  ,  2.2.2.2  ,",
    });
    expect(getClientIp(headers)).toBe("2.2.2.2");
  });

  test("Trailing commas and empty parts returns only entry", () => {
    const headers = new Headers({
      "x-forwarded-for": "1.1.1.1   ,  ,,  ,",
    });
    expect(getClientIp(headers)).toBe("1.1.1.1");
  });

  test("Only x-real-ip returns real ip", () => {
    const headers = new Headers({
      "x-real-ip": "192.168.1.1",
    });
    expect(getClientIp(headers)).toBe("192.168.1.1");
  });

  test("Whitespace x-forwarded-for returns x-real-ip", () => {
    const headers = new Headers({
      "x-forwarded-for": "   ,  ,,  ,",
      "x-real-ip": "192.168.1.1",
    });
    expect(getClientIp(headers)).toBe("192.168.1.1");
  });

  test("Nothing set returns unknown", () => {
    const headers = new Headers();
    expect(getClientIp(headers)).toBe("unknown");
  });

  test("Whitespace only x-real-ip returns unknown", () => {
    const headers = new Headers({
      "x-real-ip": "   ",
    });
    expect(getClientIp(headers)).toBe("unknown");
  });

  test("Both x-forwarded-for and x-real-ip returns x-forwarded-for", () => {
    const headers = new Headers({
      "x-forwarded-for": "1.1.1.1",
      "x-real-ip": "192.168.1.1",
    });
    expect(getClientIp(headers)).toBe("1.1.1.1");
  });

  test("Uses configured header", () => {
    const headers = new Headers({
      "cf-connecting-ip": "1.1.1.1",
      "x-forwarded-for": "2.2.2.2",
    });
    expect(getClientIp(headers, "cf-connecting-ip")).toBe("1.1.1.1");
  });

  test("Falls back when configured header missing", () => {
    const headers = new Headers({
      "x-forwarded-for": "2.2.2.2",
    });
    expect(getClientIp(headers, "cf-connecting-ip")).toBe("2.2.2.2");
  });

  test("Falls back when configured header blank", () => {
    const headers = new Headers({
      "cf-connecting-ip": "   ",
      "x-forwarded-for": "2.2.2.2",
    });
    expect(getClientIp(headers, "cf-connecting-ip")).toBe("2.2.2.2");
  });

  test("Ignores additional header when not configured", () => {
    const headers = new Headers({
      "cf-connecting-ip": "1.1.1.1",
      "x-forwarded-for": "2.2.2.2",
    });
    expect(getClientIp(headers)).toBe("2.2.2.2");
  });
});
