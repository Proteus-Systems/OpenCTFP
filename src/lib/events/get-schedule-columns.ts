import type { EventSettings } from "@/lib/events/event-schema";

export function getScheduleColumns(schedule: EventSettings["schedule"]) {
  if (schedule.type === "none") {
    return {
      startsAt: null,
      endsAt: null,
      durationMinutes: null,
    };
  }

  if (schedule.type === "manual") {
    return {
      startsAt: null,
      endsAt: null,
      durationMinutes: schedule.durationMinutes,
    };
  }

  return {
    startsAt: schedule.startsAt,
    endsAt: schedule.endsAt,
    durationMinutes: null,
  };
}

export function getSchedule({
  startsAt,
  endsAt,
  durationMinutes,
}: {
  startsAt: Date | null;
  endsAt: Date | null;
  durationMinutes: number | null;
}): EventSettings["schedule"] {
  if (startsAt && endsAt) {
    return {
      type: "fixed",
      startsAt,
      endsAt,
    };
  }
  if (durationMinutes) {
    return {
      type: "manual",
      durationMinutes,
    };
  }
  return {
    type: "none",
  };
}
