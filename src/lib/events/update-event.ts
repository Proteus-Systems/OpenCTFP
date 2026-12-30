import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { db } from "@/lib/db";
import { EventSettings } from "@/lib/events/event-schema";

export async function updateEvent({
  eventId,
  settings,
}: {
  eventId: string;
  settings: EventSettings;
}) {
  await requireEventOrganiser(eventId);

  const currentEvent = await db.event.findUnique({
    where: {
      eventId,
    },
    select: {
      joinMode: true,
    },
  });
}
