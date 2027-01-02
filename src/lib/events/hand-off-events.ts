import "server-only";

import type { Prisma } from "@/generated/prisma/client";

export async function handOffEvents(
  tx: Prisma.TransactionClient,
  {
    fromId,
    toId,
    reason,
  }: {
    fromId: string;
    toId: string;
    reason: "organiser deleted" | "organiser demoted";
  },
): Promise<number> {
  const updatedEvents = await tx.event.updateManyAndReturn({
    where: {
      organiserId: fromId,
    },
    data: {
      organiserId: toId,
    },
    select: {
      id: true,
    },
  });

  if (updatedEvents.length === 0) {
    return 0;
  }

  await tx.auditLog.createMany({
    data: updatedEvents.map((event) => ({
      actorId: toId,
      targetId: event.id,
      actionType: "EVENT_REASSIGNED",
      action: {
        from: fromId,
        to: toId,
        reason,
      },
    })),
  });

  return updatedEvents.length;
}
