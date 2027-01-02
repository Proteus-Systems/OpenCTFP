"use server";

import z from "zod";

import {
  reassignEvent,
  type ReassignEventResult,
} from "@/lib/admin/reassign-event";
import {
  archiveEvent,
  type ArchiveEventResult,
} from "@/lib/events/archive-event";
import { deleteEvent, type DeleteEventResult } from "@/lib/events/delete-event";
import {
  duplicateEvent,
  type DuplicateEventResult,
} from "@/lib/events/duplicate-event";
import {
  publishEvent,
  type PublishEventResult,
} from "@/lib/events/publish-event";
import {
  regenerateJoinCode,
  type RegenerateJoinCodeResult,
} from "@/lib/events/regenerate-join-code";
import {
  restoreEvent,
  type RestoreEventResult,
} from "@/lib/events/restore-event";
import {
  unpublishEvent,
  type UnpublishEventResult,
} from "@/lib/events/unpublish-event";

const eventIdSchema = z.object({
  eventId: z.string().trim().min(1),
});

const reassignEventSchema = eventIdSchema.extend({
  organiserId: z.string().trim().min(1),
});

export async function regenerateJoinCodeAction(
  params: z.infer<typeof eventIdSchema>,
): Promise<RegenerateJoinCodeResult> {
  const checkResult = eventIdSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return regenerateJoinCode(checkResult.data);
}

export async function publishEventAction(
  params: z.infer<typeof eventIdSchema>,
): Promise<PublishEventResult> {
  const checkResult = eventIdSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return publishEvent(checkResult.data);
}

export async function deleteEventAction(
  params: z.infer<typeof eventIdSchema>,
): Promise<DeleteEventResult> {
  const checkResult = eventIdSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return deleteEvent(checkResult.data);
}

export async function archiveEventAction(
  params: z.infer<typeof eventIdSchema>,
): Promise<ArchiveEventResult> {
  const checkResult = eventIdSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return archiveEvent(checkResult.data);
}

export async function restoreEventAction(
  params: z.infer<typeof eventIdSchema>,
): Promise<RestoreEventResult> {
  const checkResult = eventIdSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return restoreEvent(checkResult.data);
}

export async function duplicateEventAction(
  params: z.infer<typeof eventIdSchema>,
): Promise<DuplicateEventResult> {
  const checkResult = eventIdSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return duplicateEvent(checkResult.data);
}

export async function unpublishEventAction(
  params: z.infer<typeof eventIdSchema>,
): Promise<UnpublishEventResult> {
  const checkResult = eventIdSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return unpublishEvent(checkResult.data);
}

export async function reassignEventAction(
  params: z.infer<typeof reassignEventSchema>,
): Promise<ReassignEventResult> {
  const checkResult = reassignEventSchema.safeParse(params);

  if (!checkResult.success) {
    return {
      success: false,
      message: checkResult.error.issues[0]?.message ?? "Invalid input",
    };
  }

  return reassignEvent(checkResult.data);
}
