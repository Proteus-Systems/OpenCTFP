import "server-only";

import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { OWNER_PROTECTION_LOCK_ID } from "@/lib/locks";
import { hasRole } from "@/lib/roles";

export type ReassignEventResult = {
  success: boolean;
  message: string;
};

export async function reassignEvent({
  eventId,
  organiserId,
}: {
  eventId: string;
  organiserId: string;
}): Promise<ReassignEventResult> {
  const session = await requireRole("owner");
  const actorId = session.user.id;

  const result = await db.$transaction(
    async (tx): Promise<ReassignEventResult> => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(${OWNER_PROTECTION_LOCK_ID}::BIGINT)`;

      const actor = await tx.user.findUnique({
        where: { id: actorId },
        select: { role: true, banned: true },
      });

      if (!actor || actor.role !== "owner" || actor.banned) {
        return {
          success: false,
          message: "You are no longer authorised to perform this action",
        };
      }

      const event = await tx.event.findUnique({
        where: {
          id: eventId,
        },
        select: {
          organiserId: true,
        },
      });

      if (!event) {
        return {
          success: false,
          message: "This event does not exist",
        };
      }

      if (event.organiserId === organiserId) {
        return {
          success: false,
          message: "This person already organises this event",
        };
      }

      const newOrganiser = await tx.user.findUnique({
        where: {
          id: organiserId,
        },
      });

      if (!newOrganiser) {
        return {
          success: false,
          message: "This person does not exist",
        };
      }

      if (newOrganiser.banned) {
        return {
          success: false,
          message: "This user is banned. Unban them to assign them this event",
        };
      }

      if (!hasRole(newOrganiser.role, "organiser")) {
        return {
          success: false,
          message: "This user is not authorised to organise events",
        };
      }

      await tx.event.update({
        where: {
          id: eventId,
        },
        data: {
          organiserId,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId,
          targetId: eventId,
          actionType: "EVENT_REASSIGNED",
          action: {
            from: event.organiserId,
            to: organiserId,
            reason: "moved by owner",
          },
        },
      });

      return {
        success: true,
        message: `Event moved to ${newOrganiser.name}`,
      };
    },
  );

  return result;
}
