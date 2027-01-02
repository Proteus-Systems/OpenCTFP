import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { db } from "@/lib/db";

export type ArchiveEventResult = { success: boolean; message: string };

export async function archiveEvent({
  eventId,
}: {
  eventId: string;
}): Promise<ArchiveEventResult> {
  await requireEventOrganiser(eventId);

  try {
    const archivedEvent = await db.event.updateMany({
      where: {
        id: eventId,
        archivedAt: null,
        state: { in: ["SCHEDULED", "ENDED", "REVEALED"] },
      },
      data: {
        archivedAt: new Date(),
      },
    });

    if (archivedEvent.count !== 1) {
      return {
        success: false,
        message: "This event can't be archived right now",
      };
    }

    return {
      success: true,
      message: "Event archived",
    };
  } catch (err) {
    console.error("Failed to archive event", { eventId, err });

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
    };
  }
}
