import { describe, expect, test } from "vitest";

import {
  eventSettingsSchema,
  type EventSettings,
} from "@/lib/events/event-schema";

const valid: EventSettings = {
  name: "Autumn CTF",
  description: "",
  joinMode: "CODE",
  allowGuests: true,
  maxPlayers: null,
  hintMode: "FREE",
  freezeMinutes: 0,
  countsTowardsGlobal: true,
  schedule: { type: "none" },
};

describe("Test eventSettingsSchema", () => {
  test("Check no schedule valid", () => {
    expect(eventSettingsSchema.safeParse(valid).success).toBe(true);
  });

  test("Check fixed schedule valid", () => {
    const change = {
      schedule: {
        type: "fixed",
        startsAt: new Date("2027-01-10T18:00:00Z"),
        endsAt: new Date("2027-01-10T20:00:00Z"),
      },
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      true,
    );
  });

  test("Check manual schedule valid", () => {
    const change = {
      schedule: { type: "manual", durationMinutes: 100 },
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      true,
    );
  });

  test("Check end before start invalid", () => {
    const change = {
      schedule: {
        type: "fixed",
        startsAt: new Date("2027-01-10T20:00:00Z"),
        endsAt: new Date("2027-01-10T18:00:00Z"),
      },
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });

  test("Check end same as start invalid", () => {
    const change = {
      schedule: {
        type: "fixed",
        startsAt: new Date("2027-01-10T18:00:00Z"),
        endsAt: new Date("2027-01-10T18:00:00Z"),
      },
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });

  test("Check 5 minutes long valid", () => {
    const change = {
      schedule: { type: "manual", durationMinutes: 5 },
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      true,
    );
  });

  test("Check 4 minutes long invalid", () => {
    const change = {
      schedule: { type: "manual", durationMinutes: 4 },
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });

  test("Check 7 days long valid", () => {
    const change = {
      schedule: { type: "manual", durationMinutes: 10_080 },
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      true,
    );
  });

  test("Check over 7 days long invalid", () => {
    const change = {
      schedule: { type: "manual", durationMinutes: 10_081 },
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });

  test("Check max players 1 valid", () => {
    const change = {
      maxPlayers: 1,
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      true,
    );
  });

  test("Check max players 0 invalid", () => {
    const change = { maxPlayers: 0 };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });

  test("Check decimal max players invalid", () => {
    const change = { maxPlayers: 1.5 };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });

  test("Check freeze under fixed event valid", () => {
    const change = {
      schedule: {
        type: "fixed",
        startsAt: new Date("2027-01-10T18:00:00Z"),
        endsAt: new Date("2027-01-10T20:00:00Z"),
      },
      freezeMinutes: 119,
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      true,
    );
  });

  test("Check freeze same as fixed event invalid", () => {
    const change = {
      schedule: {
        type: "fixed",
        startsAt: new Date("2027-01-10T18:00:00Z"),
        endsAt: new Date("2027-01-10T20:00:00Z"),
      },
      freezeMinutes: 120,
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });

  test("Check freeze same as manual event invalid", () => {
    const change = {
      schedule: { type: "manual", durationMinutes: 90 },
      freezeMinutes: 90,
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });

  test("Check freeze with no schedule valid", () => {
    const change = {
      schedule: { type: "none" },
      freezeMinutes: 500,
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      true,
    );
  });

  test("Check blank name invalid", () => {
    const change = {
      name: "    ",
    };

    expect(eventSettingsSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });
});
