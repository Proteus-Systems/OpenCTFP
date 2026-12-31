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
      },
    });

    const needsNewCode =
      current.joinMode === "PUBLIC" && settings.joinMode === "CODE";
    const { schedule, ...fields } = settings;

    await db.event.update({
      where: {
        id: eventId,
      },
      data: {
        ...fields,
        ...getScheduleColumns(schedule),
        ...(needsNewCode && { joinCode: generateCode(2) }),
      },
      select: { id: true },
    });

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
