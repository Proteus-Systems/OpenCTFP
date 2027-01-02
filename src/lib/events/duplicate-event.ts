import "server-only";

import { requireEventOrganiser } from "@/lib/authz";
import { generateCode } from "@/lib/codes/generate-code";
import { db } from "@/lib/db";
import { generateSigningKey } from "@/lib/events/generate-signing-key";

type Success = {
  success: true;
  message: string;
  eventId: string;
};
type Failure = {
  success: false;
  message: string;
};
export type DuplicateEventResult = Success | Failure;

export async function duplicateEvent({
  eventId,
}: {
  eventId: string;
}): Promise<DuplicateEventResult> {
  const { session } = await requireEventOrganiser(eventId);
  const userId = session.user.id;

  try {
    const original = await db.event.findUniqueOrThrow({
      where: {
        id: eventId,
      },
      select: {
        name: true,
        description: true,
        joinMode: true,
        allowGuests: true,
        maxPlayers: true,
        hintMode: true,
        freezeMinutes: true,
        countsTowardsGlobal: true,
        durationMinutes: true,
        challenges: {
          select: {
            manifestId: true,
            order: true,
            title: true,
            description: true,
            category: true,
            points: true,
            hidden: true,
            hints: {
              select: {
                order: true,
                text: true,
                cost: true,
              },
            },
          },
        },
      },
    });
    const { name, challenges, ...eventSettings } = original;

    const event = await db.event.create({
      data: {
        name: `Copy of ${name}`.slice(0, 100),
        organiserId: userId,
        createdById: userId,
        signingKey: generateSigningKey(),
        joinCode: generateCode(2),
        ...eventSettings,
        challenges: {
          create: challenges.map(({ hints, ...challenge }) => ({
            ...challenge,
            hints: {
              create: hints,
            },
          })),
        },
      },
      select: {
        id: true,
      },
    });

    return {
      success: true,
      message: `Event duplicated`,
      eventId: event.id,
    };
  } catch (err) {
    console.error("Failed to duplicate event", { eventId, err });

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
    };
  }
}
