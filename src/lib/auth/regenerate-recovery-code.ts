import "server-only";

import { createRecoveryCode } from "@/lib/auth/create-recovery-code";
import { requireUser } from "@/lib/authz";
import { db } from "@/lib/db";
import { getRecoveryRegenerateKey } from "@/lib/rate-limit/keys";
import { consumeRateLimitFor } from "@/lib/rate-limit/store";
import { getRetryAfterMessage } from "@/lib/utils";

const RECOVERY_REGENERATE_LIMIT = 5;
const RECOVERY_REGENERATE_WINDOW_MS = 1000 * 60 * 60;

type Success = {
  success: true;
  message: string;
  recoveryCode: string;
};
type Failure = {
  success: false;
  message: string;
};

export type RegenerateRecoveryCodeResult = Success | Failure;

export async function regenerateRecoveryCode(): Promise<RegenerateRecoveryCodeResult> {
  const session = await requireUser();
  const user = session.user;

  if (!user.isAnonymous) {
    return {
      success: false,
      message: "Only guest accounts have recovery codes",
    };
  }

  const rateLimitResult = consumeRateLimitFor({
    key: getRecoveryRegenerateKey(user.id),
    limit: RECOVERY_REGENERATE_LIMIT,
    windowMs: RECOVERY_REGENERATE_WINDOW_MS,
  });

  if (!rateLimitResult.allowed) {
    return {
      success: false,
      message: getRetryAfterMessage({
        reason: "You've made too many new recovery codes recently",
        retryAfterMs: rateLimitResult.retryAfterMs,
      }),
    };
  }

  try {
    const recoveryCode = await db.$transaction(async (tx) => {
      const code = await createRecoveryCode(tx, user.id);

      await tx.session.deleteMany({
        where: {
          userId: user.id,
          id: { not: session.session.id },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          targetId: user.id,
          actionType: "RECOVERY_CODE_REGENERATED",
          action: {
            by: "self",
          },
        },
      });

      return code;
    });

    return {
      success: true,
      message: "New recovery code created",
      recoveryCode,
    };
  } catch (err) {
    console.error("Failed to regenerate recovery code", err);

    return {
      success: false,
      message: "An unexpected error occurred, please try again later",
    };
  }
}
