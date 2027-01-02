import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { db } from "@/lib/db";
import { canPublish, getPublishChecks } from "@/lib/events/get-publish-checks";

export type PublishEventResult = { success: boolean; message: string };

export async function publishEvent({
  eventId,
}: {
  eventId: string;
}): Promise<PublishEventResult> {
  await requireEventOrganiser(eventId);

  try {
    const event = await db.event.findUniqueOrThrow({
      where: {
        id: eventId,
      },
      select: {
        state: true,
        archivedAt: true,
        startsAt: true,
        endsAt: true,
        durationMinutes: true,
        description: true,
        updatedAt: true,
        _count: {
          select: {
            challenges: true,
          },
        },
      },
    });

    if (event.archivedAt) {
      return {
        success: false,
        message: "Restore this event before publishing",
      };
    }
    if (event.state !== "DRAFT") {
      return {
        success: false,
        message: "This event has already been published",
      };
    }
    if (
      !canPublish(
        getPublishChecks({
          startsAt: event.startsAt,
          endsAt: event.endsAt,
          durationMinutes: event.durationMinutes,
          description: event.description,
          challengeCount: event._count.challenges,
          now: new Date(),
        }),
      )
    ) {
      return {
        success: false,
        message: "Finish the required steps before publishing",
      };
    }

    const updatedEvent = await db.event.updateMany({
      where: {
        id: eventId,
        state: "DRAFT",
        archivedAt: null,
        updatedAt: event.updatedAt,
      },
      data: {
        state: "SCHEDULED",
      },
    });

    if (updatedEvent.count !== 1) {
      return {
        success: false,
        message: "This event has changed, refresh and try again",
      };
    }

    return {
      success: true,
      message: "Event published",
    };
  } catch (err) {
    console.error("Failed to publish event", { eventId, err });

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
    };
  }
}
