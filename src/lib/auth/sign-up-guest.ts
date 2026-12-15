import "server-only";

import { auth } from "@/lib/auth";
import { createRecoveryCode } from "@/lib/auth/create-recovery-code";
import { consumeRateLimitFor } from "@/lib/auth/rate-limit-store";
import {
  getGuestIpKey,
  GUEST_GLOBAL_KEY,
} from "@/lib/auth/rate-limit-store-keys";
import { getClientIp } from "@/lib/client-ip";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { headers } from "next/headers";

type Success = {
  success: true;
  message: string;
  recoveryCode: string;
};
type Failure = {
  success: false;
  message: string;
};

export type SignUpGuestResult = Success | Failure;

const GUEST_IP_LIMIT = 30;
const GUEST_IP_WINDOW_MS = 1000 * 60 * 15;
const GUEST_GLOBAL_LIMIT = 200;
const GUEST_GLOBAL_WINDOW_MS = 1000 * 60 * 60;

function getPrettyWaitTime(retryAfterMs: number) {
  const mins = Math.ceil(retryAfterMs / 60_000);

  if (mins > 1) {
    return `${mins} minutes`;
  }
  return `${mins} minute`;
}

export async function signUpGuest({
  name,
}: {
  name: string;
}): Promise<SignUpGuestResult> {
  if (await getSession()) {
    return {
      success: false,
      message: "You are already logged into an account",
    };
  }

  const reqHeaders = await headers();

  const clientIp = getClientIp(reqHeaders);

  const consumeClientIpResult = consumeRateLimitFor({
    key: getGuestIpKey(clientIp),
    limit: GUEST_IP_LIMIT,
    windowMs: GUEST_IP_WINDOW_MS,
  });

  if (!consumeClientIpResult.allowed) {
    return {
      success: false,
      message: `Too many guest accounts have been made from your network recently. Please try again in ${getPrettyWaitTime(consumeClientIpResult.retryAfterMs)}`,
    };
  }

  const consumeGlobalResult = consumeRateLimitFor({
    key: GUEST_GLOBAL_KEY,
    limit: GUEST_GLOBAL_LIMIT,
    windowMs: GUEST_GLOBAL_WINDOW_MS,
  });

  if (!consumeGlobalResult.allowed) {
    return {
      success: false,
      message: `Too many guest accounts have been made recently. Please try again in ${getPrettyWaitTime(consumeGlobalResult.retryAfterMs)}`,
    };
  }

  let signInResult;

  try {
    signInResult = await auth.api.signInAnonymous({
      headers: reqHeaders,
    });
  } catch {
    return {
      success: false,
      message: "Failed to create guest account",
    };
  }

  if (!signInResult.user) {
    return { success: false, message: "Failed to create guest account" };
  }

  const userId = signInResult.user.id;

  let recoveryCode;
  try {
    recoveryCode = await db.$transaction(async (tx) => {
      await tx.user.update({
        where: {
          id: userId,
        },
        data: {
          name,
          updatedAt: new Date(),
        },
      });

      return createRecoveryCode(tx, userId);
    });
  } catch {
    try {
      await db.user.delete({
        where: {
          id: userId,
        },
      });
    } catch {
      // clean-up is best effort
    }
    return { success: false, message: "An unexpected error occurred" };
  }

  return {
    success: true,
    message: "Guest account created successfully",
    recoveryCode,
  };
}
