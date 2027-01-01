import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { db } from "@/lib/db";

export type DeleteEventResult = { success: boolean; message: string };

export async function deleteEvent({
  eventId,
}: {
  eventId: string;
}): Promise<DeleteEventResult> {
  const { session, event } = await requireEventOrganiser(eventId);
  const userId = session.user.id;

  try {
    const result = await db.$transaction(
      async (tx): Promise<DeleteEventResult> => {
        const deletedEvent = await tx.event.deleteMany({
          where: {
            id: event.id,
            state: "DRAFT",
          },
        });

        if (deletedEvent.count !== 1) {
          return {
            success: false,
            message: "Only draft events can be deleted",
          };
        }

        await tx.auditLog.create({
          data: {
            actorId: userId,
            targetId: event.id,
            actionType: "EVENT_DELETED",
            action: {
              id: event.id,
              name: event.name,
              organiserId: event.organiserId,
            },
          },
        });

        return {
          success: true,
          message: "Event deleted",
        };
      },
    );

    return result;
  } catch (err) {
    console.error("Failed to delete event", { eventId, err });

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
    };
  }
}
