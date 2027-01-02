import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { db } from "@/lib/db";

export async function getEventOverview(eventId: string) {
  await requireEventOrganiser(eventId);

  return db.event.findUniqueOrThrow({
    where: {
      id: eventId,
    },
    select: {
      name: true,
      description: true,
      state: true,
      joinCode: true,
      joinMode: true,
      startsAt: true,
      endsAt: true,
      durationMinutes: true,
      maxPlayers: true,
      archivedAt: true,
      organiser: { select: { name: true } },
      _count: {
        select: {
          challenges: true,
          eventMemberships: { where: { status: "ACTIVE" } },
        },
      },
    },
  });
}
