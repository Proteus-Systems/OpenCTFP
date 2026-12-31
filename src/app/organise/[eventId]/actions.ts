"use server";

import z from "zod";

import {
  regenerateJoinCode,
  type RegenerateJoinCodeResult,
} from "@/lib/events/regenerate-join-code";

const regenerateJoinCodeSchema = z.object({
  eventId: z.string().trim().min(1),
});

export async function regenerateJoinCodeAction(
  params: z.infer<typeof regenerateJoinCodeSchema>,
): Promise<RegenerateJoinCodeResult> {
  const checkResult = regenerateJoinCodeSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return regenerateJoinCode(checkResult.data);
}
