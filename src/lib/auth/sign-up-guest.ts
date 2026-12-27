import "server-only";

import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { createRecoveryCode } from "@/lib/auth/create-recovery-code";
import { config } from "@/lib/config";
import { db } from "@/lib/db";
import { getGuestIpKey, GUEST_GLOBAL_KEY } from "@/lib/rate-limit/keys";
import { consumeRateLimitFor } from "@/lib/rate-limit/store";
import { getSession } from "@/lib/session";
import { needsSetup } from "@/lib/setup";
import { getClientIp, getRetryAfterMessage } from "@/lib/utils";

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

  if (await needsSetup()) {
    return {
      success: false,
      message: "Finish setting up OpenCTFP before creating accounts",
    };
  }

  const reqHeaders = await headers();

  const clientIp = getClientIp(reqHeaders, config.CLIENT_IP_HEADER);

  const consumeClientIpResult = consumeRateLimitFor({
    key: getGuestIpKey(clientIp),
    limit: GUEST_IP_LIMIT,
    windowMs: GUEST_IP_WINDOW_MS,
  });

  if (!consumeClientIpResult.allowed) {
    return {
      success: false,
      message: getRetryAfterMessage({
        reason:
          "Too many guest accounts have been made from your network recently",
        retryAfterMs: consumeClientIpResult.retryAfterMs,
      }),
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
      message: getRetryAfterMessage({
        reason: "Too many guest accounts have been made recently",
        retryAfterMs: consumeGlobalResult.retryAfterMs,
      }),
    };
  }

  let signInResult;

  try {
    signInResult = await auth.api.signInAnonymous({
      headers: reqHeaders,
    });
  } catch (err) {
    console.error("Failed to create new guest user", err);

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
  } catch (err) {
    console.error("Failed to assign recovery code to new guest", err);

    try {
      await db.user.delete({
        where: {
          id: userId,
        },
      });
    } catch (err) {
      console.error("Failed to clean up orphaned guest user", err);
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
