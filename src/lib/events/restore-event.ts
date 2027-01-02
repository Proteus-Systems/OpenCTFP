import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { db } from "@/lib/db";

export type RestoreEventResult = {
  success: boolean;
  message: string;
};

export async function restoreEvent({
  eventId,
}: {
  eventId: string;
}): Promise<RestoreEventResult> {
  await requireEventOrganiser(eventId);

  try {
    const restoredEvent = await db.event.updateMany({
      where: {
        id: eventId,
        archivedAt: { not: null },
      },
      data: {
        archivedAt: null,
      },
    });

    if (restoredEvent.count !== 1) {
      return {
        success: false,
        message: "This event isn't archived",
      };
    }

    return {
      success: true,
      message: "Event restored",
    };
  } catch (err) {
    console.error("Failed to restore event", { eventId, err });

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
    };
  }
}
