"use server";

import z from "zod";

import { createEvent, type CreateEventResult } from "@/lib/events/create-event";
import { eventNameSchema } from "@/lib/events/event-schema";

const createEventSchema = z.object({
  name: eventNameSchema,
});

export async function createEventAction(
  params: z.infer<typeof createEventSchema>,
): Promise<CreateEventResult> {
  const checkResult = createEventSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return createEvent(checkResult.data);
}
