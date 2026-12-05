import "server-only";

import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { OWNER_PROTECTION_LOCK_ID } from "@/lib/locks";

export async function unbanUser({
  targetId,
}: {
  targetId: string;
}): Promise<{ success: boolean; message: string }> {
  const session = await requireRole("owner");
  const actorId = session.user.id;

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
    if (!targetUser.banned) {
      return { success: false, message: "User is already unbanned" };
    }

    await tx.user.update({
      where: {
        id: targetId,
      },
      data: {
        banned: false,
        banReason: null,
        banExpires: null,
        updatedAt: new Date(Date.now()),
      },
    });

    await tx.auditLog.create({
      data: {
        actorId,
        targetId,
        actionType: "USER_UNBANNED",
        action: {
          previousReason: targetUser.banReason,
        },
      },
    });

    return { success: true, message: "User unbanned successfully" };
  });

  return result;
}
