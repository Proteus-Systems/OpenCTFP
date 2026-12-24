import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/authz";
import { db } from "@/lib/db";
import { getGuestUpgradeKey } from "@/lib/rate-limit/keys";
import { consumeRateLimitFor } from "@/lib/rate-limit/store";
import { getRetryAfterMessage } from "@/lib/utils";

const UPGRADE_GUEST_LIMIT = 10;
const UPGRADE_GUEST_WINDOW_MS = 1000 * 60 * 60;

const ALREADY_FULL_ACCOUNT_ERROR = "This is already a full account";

export type UpgradeGuestResult = {
  success: boolean;
  message: string;
};

export async function upgradeGuest({
  email,
  password,
}: {
  email: string;
  password: string;
}): Promise<UpgradeGuestResult> {
  const session = await requireUser();
  const user = session.user;

  if (!user.isAnonymous) {
    return { success: false, message: ALREADY_FULL_ACCOUNT_ERROR };
  }

  const rateLimitResult = consumeRateLimitFor({
    key: getGuestUpgradeKey(user.id),
    limit: UPGRADE_GUEST_LIMIT,
    windowMs: UPGRADE_GUEST_WINDOW_MS,
  });

  if (!rateLimitResult.allowed) {
    return {
      success: false,
      message: getRetryAfterMessage({
        reason: "You have tried to upgrade your account too many times",
        retryAfterMs: rateLimitResult.retryAfterMs,
      }),
    };
  }

  const ctx = await auth.$context;
  const passwordHash = await ctx.password.hash(password);

  try {
    const result = await db.$transaction(
      async (tx): Promise<UpgradeGuestResult> => {
        const targetUser = await tx.user.updateMany({
          data: {
            email,
            isAnonymous: false,
            updatedAt: new Date(),
          },
          where: {
            id: user.id,
            isAnonymous: true,
          },
        });

        if (targetUser.count !== 1) {
          return { success: false, message: ALREADY_FULL_ACCOUNT_ERROR };
        }

        await tx.account.create({
          data: {
            id: crypto.randomUUID(),
            userId: user.id,
            accountId: user.id,
            providerId: "credential",
            password: passwordHash,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        });

        await tx.recoveryCode.deleteMany({
          where: {
            userId: user.id,
          },
        });

        await tx.session.deleteMany({
          where: {
            id: { not: session.session.id },
            userId: user.id,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: user.id,
            targetId: user.id,
            actionType: "GUEST_UPGRADED",
            action: {},
          },
        });

        return {
          success: true,
          message: "Your account has been upgraded",
        };
      },
    );

    return result;
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return {
        success: false,
        message: "That email is already in use",
      };
    }

    console.error("Failed to upgrade guest account", err);

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
    };
  }
}
