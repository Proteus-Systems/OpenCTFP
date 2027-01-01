import { describe, expect, it } from "vitest";

import { canPublish, getPublishChecks } from "@/lib/events/get-publish-checks";

const SCHEDULE = "Set a schedule";
const START_TIME = "Choose a start time in the future";
const DESCRIPTION = "Write a description";
const CHALLENGE = "Add a challenge";

const now = new Date("2027-01-01T12:00:00.000Z");

const readyEvent = {
  startsAt: new Date("2027-01-02T12:00:00.000Z"),
  endsAt: new Date("2027-01-02T14:00:00.000Z"),
  durationMinutes: null,
  description: "A description",
  challengeCount: 1,
  now,
};

const noSchedule = { startsAt: null, endsAt: null, durationMinutes: null };
const manualSchedule = { startsAt: null, endsAt: null, durationMinutes: 60 };

type Input = Parameters<typeof getPublishChecks>[0];

function getCheck(label: string, overrides: Partial<Input> = {}) {
  return getPublishChecks({ ...readyEvent, ...overrides }).find(
    (check) => check.label === label,
  );
}

function isPublishable(overrides: Partial<Input> = {}) {
  return canPublish(getPublishChecks({ ...readyEvent, ...overrides }));
}

describe("Test getPublishChecks", () => {
  it("lists every check in order, all done, for an event that is ready", () => {
    expect(getPublishChecks(readyEvent)).toEqual([
      { label: SCHEDULE, done: true, required: true },
      { label: START_TIME, done: true, required: true },
      { label: DESCRIPTION, done: true, required: false },
      { label: CHALLENGE, done: true, required: false },
    ]);
  });

  it("counts a duration as a schedule", () => {
    expect(getCheck(SCHEDULE, manualSchedule)?.done).toBe(true);
  });

  it("needs a schedule", () => {
    expect(getCheck(SCHEDULE, noSchedule)?.done).toBe(false);
  });

  it.each([
    ["there is no schedule", noSchedule],
    ["the event is started by hand", manualSchedule],
  ])("leaves out the start time check when %s", (_, schedule) => {
    expect(getCheck(START_TIME, schedule)).toBeUndefined();
  });

  it.each([
    ["just after now", 1, true],
    ["exactly now", 0, false],
    ["just before now", -1, false],
  ])("handles a start time %s", (_, offsetMs, done) => {
    const startsAt = new Date(now.getTime() + offsetMs);

    expect(getCheck(START_TIME, { startsAt })?.done).toBe(done);
  });

  it("notices an empty description", () => {
    expect(getCheck(DESCRIPTION, { description: "" })?.done).toBe(false);
  });

  it("notices when there are no challenges", () => {
    expect(getCheck(CHALLENGE, { challengeCount: 0 })?.done).toBe(false);
  });
});

describe("Test canPublish", () => {
  it("allows an event that is ready", () => {
    expect(isPublishable()).toBe(true);
  });

  it("allows an event that is started by hand", () => {
    expect(isPublishable(manualSchedule)).toBe(true);
  });

  it("allows an event with no description or challenges", () => {
    expect(isPublishable({ description: "", challengeCount: 0 })).toBe(true);
  });

  it("refuses an event with no schedule", () => {
    expect(isPublishable(noSchedule)).toBe(false);
  });

  it("refuses an event with a start time in the past", () => {
    expect(
      isPublishable({ startsAt: new Date("2026-12-31T12:00:00.000Z") }),
    ).toBe(false);
  });
});
