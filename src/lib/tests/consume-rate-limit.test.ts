import { describe, expect, test } from "vitest";

import { consumeRateLimit } from "@/lib/rate-limit/consume-rate-limit";

const NOW = 100_000_000_000;
const LIMIT = 5;
const WINDOW = 1000 * 60 * 5;

describe("Test consumeRateLimit", () => {
  test("Empty list is allowed", () => {
    expect(
      consumeRateLimit({
        timestamps: [],
        time: NOW,
        limit: LIMIT,
        windowMs: WINDOW,
      }),
    ).toEqual({ allowed: true, timestamps: [NOW] });
  });

  test("Under limit is allowed", () => {
    const timestamps = [NOW - 4000, NOW - 3000, NOW - 2000, NOW - 1000];
    expect(
      consumeRateLimit({
        timestamps,
        time: NOW,
        limit: LIMIT,
        windowMs: WINDOW,
      }),
    ).toEqual({
      allowed: true,
      timestamps: [...timestamps, NOW],
    });
  });

  test("LIMIT + 1 call denied", () => {
    const timestamps = [
      NOW - 5000,
      NOW - 4000,
      NOW - 3000,
      NOW - 2000,
      NOW - 1000,
    ];
    expect(
      consumeRateLimit({
        timestamps,
        time: NOW,
        limit: LIMIT,
        windowMs: WINDOW,
      }),
    ).toEqual({
      allowed: false,
      timestamps,
      retryAfterMs: 295_000,
    });
  });

  test("Old entries dropped", () => {
    const timestamps = [
      NOW - WINDOW - 1000,
      NOW - 3000,
      NOW - 2000,
      NOW - 1000,
    ];
    expect(
      consumeRateLimit({
        timestamps,
        time: NOW,
        limit: LIMIT,
        windowMs: WINDOW,
      }).timestamps,
    ).toEqual([NOW - 3000, NOW - 2000, NOW - 1000, NOW]);
  });

  test("Boundary checks", () => {
    const timestamps = [NOW - WINDOW - 1, NOW - WINDOW, NOW - WINDOW + 1];
    expect(
      consumeRateLimit({
        timestamps,
        time: NOW,
        limit: LIMIT,
        windowMs: WINDOW,
      }).timestamps,
    ).toEqual([NOW - WINDOW + 1, NOW]);
  });

  test("retryAfterMs is the right value", () => {
    const timestamps = [
      NOW - 4000,
      NOW - 2000,
      NOW - 5000,
      NOW - 1000,
      NOW - 3000,
    ];
    expect(
      consumeRateLimit({
        timestamps,
        time: NOW,
        limit: LIMIT,
        windowMs: WINDOW,
      }),
    ).toEqual({
      allowed: false,
      timestamps,
      retryAfterMs: 295_000,
    });
  });

  test("retryAfterMs is a usable value", () => {
    const timestamps = [
      NOW - 4000,
      NOW - 2000,
      NOW - 5000,
      NOW - 1000,
      NOW - 3000,
    ];

    const result = consumeRateLimit({
      timestamps,
      time: NOW,
      limit: LIMIT,
      windowMs: WINDOW,
    });

    if (result.allowed) {
      throw new Error("Call over limit allowed within window.");
    }

    expect(
      consumeRateLimit({
        timestamps,
        time: NOW + result.retryAfterMs - 1,
        limit: LIMIT,
        windowMs: WINDOW,
      }),
    ).toEqual({
      allowed: false,
      timestamps,
      retryAfterMs: 1,
    });
    expect(
      consumeRateLimit({
        timestamps,
        time: NOW + result.retryAfterMs,
        limit: LIMIT,
        windowMs: WINDOW,
      }),
    ).toEqual({
      allowed: true,
      timestamps: [
        NOW - 4000,
        NOW - 2000,
        NOW - 1000,
        NOW - 3000,
        NOW + result.retryAfterMs,
      ],
    });
  });

  test("Denial returns pruned list without NOW", () => {
    const timestamps = [
      NOW - WINDOW - 6000,
      NOW - 5000,
      NOW - 4000,
      NOW - 3000,
      NOW - 2000,
      NOW - 1000,
    ];
    const result = consumeRateLimit({
      timestamps,
      time: NOW,
      limit: LIMIT,
      windowMs: WINDOW,
    });
    expect(result.allowed).toBe(false);
    expect(result.timestamps.length).toBe(5);
    expect(result.timestamps).toEqual([
      NOW - 5000,
      NOW - 4000,
      NOW - 3000,
      NOW - 2000,
      NOW - 1000,
    ]);
  });

  test("Calls up to the limit are allowed, then the next is denied", () => {
    let timestamps: number[] = [];

    for (let i = 0; i < LIMIT; i++) {
      const result = consumeRateLimit({
        timestamps,
        time: NOW + i * 1000,
        limit: LIMIT,
        windowMs: WINDOW,
      });
      expect(result.allowed).toBe(true);
      timestamps = result.timestamps;
    }
    const deniedResult = consumeRateLimit({
      timestamps,
      time: NOW + LIMIT * 1000,
      limit: LIMIT,
      windowMs: WINDOW,
    });

    expect(deniedResult).toEqual({
      allowed: false,
      timestamps,
      retryAfterMs: 295_000,
    });
  });

  test("Passed timestamp list is not altered", () => {
    const allowedTestTimestamps = Object.freeze([
      NOW - 4000,
      NOW - 3000,
      NOW - 2000,
      NOW - 1000,
    ]);
    const deniedTestTimestamps = Object.freeze([
      NOW - 5000,
      NOW - 4000,
      NOW - 3000,
      NOW - 2000,
      NOW - 1000,
    ]);
    expect(
      consumeRateLimit({
        timestamps: allowedTestTimestamps,
        time: NOW,
        limit: LIMIT,
        windowMs: WINDOW,
      }).allowed,
    ).toBe(true);
    expect(
      consumeRateLimit({
        timestamps: deniedTestTimestamps,
        time: NOW,
        limit: LIMIT,
        windowMs: WINDOW,
      }).allowed,
    ).toBe(false);
  });

  test.each([0, -1, 1.5, NaN])(
    "Limit throws with invalid value %s",
    (input) => {
      expect(() =>
        consumeRateLimit({
          timestamps: [],
          time: NOW,
          limit: input,
          windowMs: WINDOW,
        }),
      ).toThrow("Attempt limit is invalid");
    },
  );

  test.each([0, -1, 1.5, NaN])(
    "Window throws with invalid value %s",
    (input) => {
      expect(() =>
        consumeRateLimit({
          timestamps: [],
          time: NOW,
          limit: LIMIT,
          windowMs: input,
        }),
      ).toThrow("Rate limit window is invalid");
    },
  );
});
