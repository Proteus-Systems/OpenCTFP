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
