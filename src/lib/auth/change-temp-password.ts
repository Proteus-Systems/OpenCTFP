import "server-only";

import { auth } from "@/lib/auth";
import { isPasswordExpired } from "@/lib/auth/is-password-expired";
import { requireFlaggedUser } from "@/lib/authz";
import { db } from "@/lib/db";

type Success = {
  success: true;
  message: string;
};
type Failure = {
  success: false;
  message: string;
  reason: "expired" | "wrong password" | "error";
};

export type ChangeTempPasswordResult = Success | Failure;

export async function changeTempPassword({
  currentPassword,
  newPassword,
}: {
  currentPassword: string;
  newPassword: string;
}): Promise<ChangeTempPasswordResult> {
  const session = await requireFlaggedUser();
  const userId = session.user.id;

  const ctx = await auth.$context;

  if (newPassword === currentPassword) {
    return {
      success: false,
      message: "Your new password cannot match the temporary one",
      reason: "error",
    };
  }

  try {
    const user = await db.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      return {
        success: false,
        message: "This account does not exist",
        reason: "error",
      };
    }

    if (!user.mustChangePassword) {
      return {
        success: false,
        message: "Password has already been changed",
        reason: "error",
      };
    }

    if (isPasswordExpired(user.changePasswordExpiry)) {
      return {
        success: false,
        message: "This password has expired, please request a new one",
        reason: "expired",
      };
    }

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
      async (tx): Promise<ChangeTempPasswordResult> => {
        const accountsUpdated = await tx.account.updateMany({
          where: {
            id: account.id,
            password: account.password,
          },
          data: {
            password: passwordHash,
            updatedAt: new Date(),
          },
        });

        if (accountsUpdated.count !== 1) {
          return {
            success: false,
            message:
              "Your password was changed somewhere else, please try again",
            reason: "error",
          };
        }

        await tx.user.update({
          where: {
            id: userId,
          },
          data: {
            mustChangePassword: false,
            changePasswordExpiry: null,
            updatedAt: new Date(),
          },
        });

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
    console.error("Failed to change temporary password", err);

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
      reason: "error",
    };
  }
}
