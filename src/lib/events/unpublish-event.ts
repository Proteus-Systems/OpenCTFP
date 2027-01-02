import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { db } from "@/lib/db";

export type UnpublishEventResult = {
  success: boolean;
  message: string;
};

export async function unpublishEvent({
  eventId,
}: {
  eventId: string;
}): Promise<UnpublishEventResult> {
  await requireEventOrganiser(eventId);

  try {
    const unpublishedEvent = await db.event.updateMany({
      where: {
        id: eventId,
        state: "SCHEDULED",
        archivedAt: null,
        eventMemberships: { none: {} },
      },
      data: {
        state: "DRAFT",
      },
    });

    if (unpublishedEvent.count !== 1) {
      return {
        success: false,
        message: "Only scheduled events with no players can go back to draft",
      };
    }

    return {
      success: true,
      message: "Event moved back to draft",
    };
  } catch (err) {
    console.error("Failed to unpublish event", { eventId, err });

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
    };
  }
}
