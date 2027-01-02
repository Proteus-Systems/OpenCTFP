import "server-only";

import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { handOffEvents } from "@/lib/events/hand-off-events";
import { OWNER_PROTECTION_LOCK_ID } from "@/lib/locks";
import { formatCount } from "@/lib/utils";

export async function deleteUser({
  targetId,
}: {
  targetId: string;
}): Promise<{ success: boolean; message: string }> {
  const session = await requireRole("owner");
  const actorId = session.user.id;

  if (actorId === targetId) {
    return {
      success: false,
      message: "You cannot delete your own account here.",
    };
  }

  const result = await db.$transaction(async (tx) => {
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

    const targetUser = await tx.user.findUnique({
      where: {
        id: targetId,
      },
    });
    if (!targetUser) {
      return { success: false, message: "Requested user could not be found" };
    }
    if (targetUser.role === "owner" && !targetUser.banned) {
      const ownerCount = await tx.user.count({
        where: {
          role: "owner",
          OR: [{ banned: false }, { banned: null }],
        },
      });
      if (ownerCount <= 1) {
        return {
          success: false,
          message: "This person is the last active owner",
        };
      }
    }

    const eventsReassigned = await handOffEvents(tx, {
      fromId: targetId,
      toId: actorId,
      reason: "organiser deleted",
    });

    await tx.user.delete({
      where: {
        id: targetId,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId,
        targetId,
        actionType: "USER_DELETED",
        action: {
          id: targetId,
          name: targetUser.name,
          role: targetUser.role,
        },
      },
    });

    return {
      success: true,
      message:
        eventsReassigned > 0
          ? `User deleted. ${formatCount(eventsReassigned, "event")} moved to you`
          : "User deleted",
    };
  });

  return result;
}
