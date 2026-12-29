import { describe, expect, test } from "vitest";

import { canManageEvent } from "@/lib/events/can-manage-event";

describe("Test canManageEvent", () => {
  test.each([
    [{ role: "owner", id: "a" }, { organiserId: "a" }, true],
    [{ role: "owner", id: "a" }, { organiserId: "b" }, true],
    [{ role: "organiser", id: "a" }, { organiserId: "a" }, true],
    [{ role: "organiser", id: "a" }, { organiserId: "b" }, false],
    [{ role: "player", id: "a" }, { organiserId: "a" }, false],
    [{ role: "player", id: "a" }, { organiserId: "b" }, false],
    [{ role: null, id: "a" }, { organiserId: "a" }, false],
    [{ role: undefined, id: "a" }, { organiserId: "a" }, false],
  ])("Check user %j and event %j returns %s", (user, event, expected) => {
    expect(canManageEvent(user, event)).toBe(expected);
  });
});
