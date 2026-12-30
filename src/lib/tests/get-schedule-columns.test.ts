import { describe, expect, test } from "vitest";

import type { EventSettings } from "@/lib/events/event-schema";
import {
  getSchedule,
  getScheduleColumns,
} from "@/lib/events/get-schedule-columns";

describe("Test getScheduleColumns", () => {
  test("Check no schedule returns all null", () => {
    expect(getScheduleColumns({ type: "none" })).toEqual({
      startsAt: null,
      endsAt: null,
      durationMinutes: null,
    });
  });

  test("Check fixed times returns duration null", () => {
    expect(
      getScheduleColumns({
        type: "fixed",
        startsAt: new Date("2027-01-10T18:00:00Z"),
        endsAt: new Date("2027-01-10T20:00:00Z"),
      }),
    ).toEqual({
      startsAt: new Date("2027-01-10T18:00:00Z"),
      endsAt: new Date("2027-01-10T20:00:00Z"),
      durationMinutes: null,
    });
  });

  test("Check manual schedule returns startsAt, endsAt null", () => {
    expect(getScheduleColumns({ type: "manual", durationMinutes: 15 })).toEqual(
      {
        startsAt: null,
        endsAt: null,
        durationMinutes: 15,
      },
    );
  });
});

describe("Test getSchedule", () => {
  test.each<EventSettings["schedule"]>([
    { type: "none" },
    {
      type: "fixed",
      startsAt: new Date("2027-01-10T18:00:00Z"),
      endsAt: new Date("2027-01-10T20:00:00Z"),
    },
    { type: "manual", durationMinutes: 15 },
  ])("Check there-and-back for %j", (schedule) => {
    expect(getSchedule(getScheduleColumns(schedule))).toEqual(schedule);
  });
});
