import "server-only";

import { requireRole } from "@/lib/authz";
import { generateCode } from "@/lib/codes/generate-code";
import { db } from "@/lib/db";
import { generateSigningKey } from "@/lib/events/generate-signing-key";

type Success = {
  success: true;
  eventId: string;
};

type Failure = {
  success: false;
  message: string;
};

export type CreateEventResult = Success | Failure;

export async function createEvent({
  name,
}: {
  name: string;
}): Promise<CreateEventResult> {
  const session = await requireRole("organiser");
  const userId = session.user.id;

  try {
    const event = await db.event.create({
      data: {
        name,
        organiserId: userId,
        createdById: userId,
        signingKey: generateSigningKey(),
        joinCode: generateCode(2),
      },
      select: {
        id: true,
      },
    });

    return { success: true, eventId: event.id };
  } catch (err) {
    console.error("Failed to create new event", err);

    return {
      success: false,
      message: "An unexpected error occurred, please try again later.",
    };
  }
}
