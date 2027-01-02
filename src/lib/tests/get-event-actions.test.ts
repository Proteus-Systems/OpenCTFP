import { describe, expect, it } from "vitest";

import { getEventActions } from "@/lib/events/get-event-actions";

const archivedAt = new Date("2027-01-01T12:00:00.000Z");

describe("Test getEventActions", () => {
  it.each([
    ["DRAFT", { canDelete: true, canArchive: false }],
    ["SCHEDULED", { canDelete: false, canArchive: true }],
    ["LIVE", { canDelete: false, canArchive: false }],
    ["PAUSED", { canDelete: false, canArchive: false }],
    ["ENDED", { canDelete: false, canArchive: true }],
    ["REVEALED", { canDelete: false, canArchive: true }],
  ] as const)("gives the right actions for a %s event", (state, expected) => {
    expect(getEventActions({ state, archivedAt: null })).toEqual({
      ...expected,
      canRestore: false,
    });
  });

  it.each(["SCHEDULED", "ENDED", "REVEALED"] as const)(
    "only allows restoring an archived %s event",
    (state) => {
      expect(getEventActions({ state, archivedAt })).toEqual({
        canDelete: false,
        canArchive: false,
        canRestore: true,
      });
    },
  );
});
