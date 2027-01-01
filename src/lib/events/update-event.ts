import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { generateCode } from "@/lib/codes/generate-code";
import { db } from "@/lib/db";
import type { EventSettings } from "@/lib/events/event-schema";
import { getScheduleColumns } from "@/lib/events/get-schedule-columns";

export type UpdateEventResult = {
  success: boolean;
  message: string;
};

export async function updateEvent({
  eventId,
  settings,
}: {
  eventId: string;
  settings: EventSettings;
}): Promise<UpdateEventResult> {
  await requireEventOrganiser(eventId);

  try {
    const current = await db.event.findUniqueOrThrow({
      where: {
        id: eventId,
      },
      select: {
        joinMode: true,
        state: true,
      },
    });

    if (current.state !== "DRAFT" && settings.schedule.type === "none") {
      return {
        success: false,
        message: "A published event needs a schedule",
      };
    }

    const needsNewCode =
      current.joinMode === "PUBLIC" && settings.joinMode === "CODE";
    const { schedule, ...fields } = settings;

    const updatedEvent = await db.event.updateMany({
      where: {
        id: eventId,
        state: current.state,
      },
      data: {
        ...fields,
        ...getScheduleColumns(schedule),
        ...(needsNewCode && { joinCode: generateCode(2) }),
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
      message: needsNewCode
        ? "Settings saved. The event has a new join code"
        : "Settings saved",
    };
  } catch (err) {
    console.error("Failed to update event", { eventId, err });

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
    };
  }
}
