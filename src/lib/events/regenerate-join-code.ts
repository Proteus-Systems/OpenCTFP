import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { generateCode } from "@/lib/codes/generate-code";
import { db } from "@/lib/db";

export type RegenerateJoinCodeResult = {
  success: boolean;
  message: string;
};

export async function regenerateJoinCode({
  eventId,
}: {
  eventId: string;
}): Promise<RegenerateJoinCodeResult> {
  await requireEventOrganiser(eventId);

  try {
    await db.event.update({
      where: {
        id: eventId,
      },
      data: {
        joinCode: generateCode(2),
      },
      select: {
        id: true,
      },
    });
    return { success: true, message: "The event has a new join code" };
  } catch (err) {
    console.error("Failed to regenerate join code for event", { eventId, err });

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
    };
  }
}
