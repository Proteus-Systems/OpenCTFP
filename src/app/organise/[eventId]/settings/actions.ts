"use server";

import z from "zod";

import { eventSettingsSchema } from "@/lib/events/event-schema";
import { updateEvent, type UpdateEventResult } from "@/lib/events/update-event";

const updateEventSchema = z.object({
  eventId: z.string(),
  settings: eventSettingsSchema,
});

export async function updateEventAction(
  params: z.infer<typeof updateEventSchema>,
): Promise<UpdateEventResult> {
  const checkResult = updateEventSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return updateEvent(checkResult.data);
}
