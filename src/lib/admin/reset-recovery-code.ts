import "server-only";

import { createRecoveryCode } from "@/lib/auth/create-recovery-code";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";

type Success = {
  success: true;
  recoveryCode: string;
};

type Failure = {
  success: false;
  message: string;
};

export type ResetRecoveryCodeResult = Success | Failure;

export async function resetRecoveryCode({
  targetId,
}: {
  targetId: string;
}): Promise<ResetRecoveryCodeResult> {
  const session = await requireRole("owner");
  const actorId = session.user.id;

  const result = await db.$transaction(
    async (tx): Promise<ResetRecoveryCodeResult> => {
      const targetUser = await tx.user.findUnique({
        where: {
          id: targetId,
        },
      });

      if (!targetUser) {
        return { success: false, message: "Requested user could not be found" };
      }
      if (targetUser.banned) {
        return {
          success: false,
          message: "This account is disabled",
        };
      }
      if (!targetUser.isAnonymous) {
        return {
          success: false,
          message: "Requested user is not a guest account",
        };
      }

      const recoveryCode = await createRecoveryCode(tx, targetId);

      await tx.session.deleteMany({
        where: {
          userId: targetId,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId,
          targetId,
          actionType: "RECOVERY_CODE_REGENERATED",
          action: {
            by: "owner",
          },
        },
      });

      return { success: true, recoveryCode };
    },
  );

  return result;
}
