import "server-only";

import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { OWNER_PROTECTION_LOCK_ID } from "@/lib/locks";

export async function banUser({
  targetId,
  reason,
}: {
  targetId: string;
  reason?: string;
}): Promise<{ success: boolean; message: string }> {
  const session = await requireRole("owner");
  const actorId = session.user.id;

  if (actorId === targetId) {
    return { success: false, message: "You cannot ban yourself" };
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
    if (targetUser.banned) {
      return { success: false, message: "User is already banned" };
    }
    if (targetUser.role === "owner") {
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

    const banReason = reason?.trim() || null;

    await tx.user.update({
      where: {
        id: targetId,
      },
      data: {
        banned: true,
        banReason,
        banExpires: null,
        updatedAt: new Date(Date.now()),
      },
    });

    await tx.session.deleteMany({
      where: {
        userId: targetId,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId,
        targetId,
        actionType: "USER_BANNED",
        action: {
          reason: banReason,
        },
      },
    });

    return { success: true, message: "User banned successfully" };
  });

  return result;
}
