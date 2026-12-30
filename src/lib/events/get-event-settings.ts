import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { db } from "@/lib/db";
import type { EventSettings } from "@/lib/events/event-schema";
import { getSchedule } from "@/lib/events/get-schedule-columns";

export async function getEventSettings(
  eventId: string,
): Promise<{ settings: EventSettings; joinCode: string }> {
  await requireEventOrganiser(eventId);

  const event = await db.event.findUniqueOrThrow({
    where: {
      id: eventId,
    },
    select: {
      name: true,
      description: true,
      joinMode: true,
      allowGuests: true,
      maxPlayers: true,
      hintMode: true,
      freezeMinutes: true,
      countsTowardsGlobal: true,
      startsAt: true,
      endsAt: true,
      durationMinutes: true,
      joinCode: true,
    },
  });

  const { joinCode, startsAt, endsAt, durationMinutes, ...fields } = event;

  return {
    settings: {
      ...fields,
      schedule: getSchedule({ startsAt, endsAt, durationMinutes }),
    },
    joinCode,
  };
}
