import "server-only";

import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/authz";
import { db } from "@/lib/db";
import { getPasswordChangeKey } from "@/lib/rate-limit/keys";
import { consumeRateLimitFor } from "@/lib/rate-limit/store";
import { getRetryAfterMessage } from "@/lib/utils";

const CHANGE_PASSWORD_LIMIT = 5;
const CHANGE_PASSWORD_WINDOW_MS = 1000 * 60 * 15;

type Success = {
  success: true;
  message: string;
};

type Failure = {
  success: false;
  message: string;
  reason: "wrong password" | "error";
};

export type ChangeOwnPasswordResult = Success | Failure;

export async function changeOwnPassword({
  currentPassword,
  newPassword,
}: {
  currentPassword: string;
  newPassword: string;
}): Promise<ChangeOwnPasswordResult> {
  const session = await requireUser();
  const userId = session.user.id;

  const ctx = await auth.$context;

  if (session.user.isAnonymous) {
    return {
      success: false,
      message: "Guest accounts do not have a password",
      reason: "error",
    };
  }

  const rateLimitResult = consumeRateLimitFor({
    key: getPasswordChangeKey(userId),
    limit: CHANGE_PASSWORD_LIMIT,
    windowMs: CHANGE_PASSWORD_WINDOW_MS,
  });

  if (!rateLimitResult.allowed) {
    return {
      success: false,
      message: getRetryAfterMessage({
        reason: "You have tried to change your password too many times",
        retryAfterMs: rateLimitResult.retryAfterMs,
      }),
      reason: "error",
    };
  }

  if (newPassword === currentPassword) {
    return {
      success: false,
      message: "Your new password cannot match the current one",
      reason: "error",
    };
  }

  try {
    const account = await db.account.findFirst({
      where: {
        userId,
        providerId: "credential",
      },
    });

    if (!account?.password) {
      return {
        success: false,
        message: "This account does not have a password associated with it",
        reason: "error",
      };
    }

    if (
      !(await ctx.password.verify({
        password: currentPassword,
        hash: account.password,
      }))
    ) {
      return {
        success: false,
        message: "Current password is incorrect",
        reason: "wrong password",
      };
    }

    const passwordHash = await ctx.password.hash(newPassword);

    const result = await db.$transaction(
      async (tx): Promise<ChangeOwnPasswordResult> => {
        const accountUpdates = await tx.account.updateMany({
          where: {
            id: account.id,
            password: account.password,
          },
          data: {
            password: passwordHash,
            updatedAt: new Date(),
          },
        });

        if (accountUpdates.count !== 1) {
          return {
            success: false,
            message:
              "Your password was changed somewhere else, please try again",
            reason: "error",
          };
        }

        await tx.session.deleteMany({
          where: {
            NOT: { id: session.session.id },
            userId,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: userId,
            targetId: userId,
            actionType: "PASSWORD_CHANGE",
            action: {},
          },
        });

        return { success: true, message: "Password changed successfully" };
      },
    );

    return result;
  } catch (err) {
    console.error("Failed to change user password", err);

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
      reason: "error",
    };
  }
}
