import "server-only";

import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { handOffEvents } from "@/lib/events/hand-off-events";
import { OWNER_PROTECTION_LOCK_ID } from "@/lib/locks";
import { isRole, type Role } from "@/lib/roles";
import { formatCount } from "@/lib/utils";

export async function changeRole({
  targetId,
  newRole,
}: {
  targetId: string;
  newRole: Role;
}): Promise<{ success: boolean; message: string }> {
  const session = await requireRole("owner");
  const actorId = session.user.id;

  if (!isRole(newRole)) {
    return { success: false, message: "New role is not a valid role" };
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
    if (targetUser.isAnonymous && newRole !== "player") {
      return {
        success: false,
        message:
          "Guest accounts can only be players. Ask them to upgrade to a full account first",
      };
    }
    if (targetUser.role === newRole) {
      return { success: true, message: "Requested user already has this role" };
    }
    // If code gets here and targetUser's role is owner they must be getting demoted as previous check established they were not assigned owner again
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

    let eventsReassigned = 0;
    if (newRole === "player") {
      if (targetId === actorId) {
        const events = await tx.event.count({
          where: {
            organiserId: targetId,
          },
        });

        if (events > 0) {
          return {
            success: false,
            message:
              "Move your events to someone else before becoming a player",
          };
        }
      }
      eventsReassigned = await handOffEvents(tx, {
        fromId: targetId,
        toId: actorId,
        reason: "organiser demoted",
      });
    }

    await tx.user.update({
      where: {
        id: targetId,
      },
      data: { role: newRole, updatedAt: new Date() },
    });

    await tx.auditLog.create({
      data: {
        actorId,
        targetId,
        actionType: "ROLE_CHANGE",
        action: {
          oldValue: targetUser.role,
          newValue: newRole,
        },
      },
    });

    return {
      success: true,
      message:
        eventsReassigned > 0
          ? `Role updated. ${formatCount(eventsReassigned, "event")} moved to you`
          : "Role updated",
    };
  });

  return result;
}
