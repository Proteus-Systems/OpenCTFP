import "server-only";

import { generateTempPassword } from "@/lib/admin/generate-temp-password";
import { RESET_PASSWORD_EXPIRY_TIME } from "@/lib/admin/reset-password-expiry";
import { auth } from "@/lib/auth";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { OWNER_PROTECTION_LOCK_ID } from "@/lib/locks";

export async function resetPassword({
  targetId,
}: {
  targetId: string;
}): Promise<{ success: boolean; message: string; tempPassword: string }> {
  const session = await requireRole("owner");
  const actorId = session.user.id;

  if (actorId === targetId) {
    return {
      success: false,
      message:
        "You cannot change your own password here. Use your profile settings instead.",
      tempPassword: "",
    };
  }

  const tempPassword = generateTempPassword();

  const ctx = await auth.$context;
  const passwordHash = await ctx.password.hash(tempPassword);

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
        tempPassword: "",
      };
    }

    const targetUser = await tx.user.findUnique({
      where: {
        id: targetId,
      },
    });

    if (!targetUser) {
      return {
        success: false,
        message: "Requested user could not be found",
        tempPassword: "",
      };
    }

    if (targetUser.banned) {
      return {
        success: false,
        message: "This account is disabled",
        tempPassword: "",
      };
    }

    if (targetUser.role === "owner") {
      return {
        success: false,
        message: "You cannot change another owner's password",
        tempPassword: "",
      };
    }

    const targetAccount = await tx.account.findFirst({
      where: {
        userId: targetId,
        providerId: "credential",
      },
    });

    if (!targetAccount) {
      return {
        success: false,
        message:
          "You cannot change the password of a user without a permanent account",
        tempPassword: "",
      };
    }

    const expiryTime = Date.now() + RESET_PASSWORD_EXPIRY_TIME;

    await tx.user.update({
      where: {
        id: targetId,
      },
      data: {
        mustChangePassword: true,
        changePasswordExpiry: new Date(expiryTime),
      },
    });

    await tx.account.update({
      where: {
        id: targetAccount.id,
      },
      data: {
        password: passwordHash,
        updatedAt: new Date(),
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
        actionType: "PASSWORD_RESET",
        action: {
          expiryTime,
        },
      },
    });

    return {
      success: true,
      message: "Password changed successfully",
      tempPassword,
    };
  });

  return result;
}
