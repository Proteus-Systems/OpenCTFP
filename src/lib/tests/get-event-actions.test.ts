import { describe, expect, it } from "vitest";

import { getEventActions } from "@/lib/events/get-event-actions";

const archivedAt = new Date("2027-01-01T12:00:00.000Z");

describe("Test getEventActions", () => {
  it.each([
    ["DRAFT", { canDelete: true, canArchive: false, canUnpublish: false }],
    ["SCHEDULED", { canDelete: false, canArchive: true, canUnpublish: true }],
    ["LIVE", { canDelete: false, canArchive: false, canUnpublish: false }],
    ["PAUSED", { canDelete: false, canArchive: false, canUnpublish: false }],
    ["ENDED", { canDelete: false, canArchive: true, canUnpublish: false }],
    ["REVEALED", { canDelete: false, canArchive: true, canUnpublish: false }],
  ] as const)("gives the right actions for a %s event", (state, expected) => {
    expect(
      getEventActions({ state, archivedAt: null, playerCount: 0 }),
    ).toEqual({ ...expected, canRestore: false });
  });

  it.each(["SCHEDULED", "ENDED", "REVEALED"] as const)(
    "only allows restoring an archived %s event",
    (state) => {
      expect(getEventActions({ state, archivedAt, playerCount: 0 })).toEqual({
        canDelete: false,
        canArchive: false,
        canRestore: true,
        canUnpublish: false,
      });
    },
  );

  it("only allows archiving a scheduled event that has players", () => {
    expect(
      getEventActions({ state: "SCHEDULED", archivedAt: null, playerCount: 1 }),
    ).toEqual({
      canDelete: false,
      canArchive: true,
      canRestore: false,
      canUnpublish: false,
    });
  });
});
