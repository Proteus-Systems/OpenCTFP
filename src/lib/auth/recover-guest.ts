import "server-only";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { config } from "@/lib/config";
import { db } from "@/lib/db";
import {
  getRecoverySignInIpKey,
  RECOVERY_SIGN_IN_GLOBAL_KEY,
} from "@/lib/rate-limit/keys";
import { consumeRateLimitFor } from "@/lib/rate-limit/store";
import { getSession } from "@/lib/session";
import { getClientIp, getRetryAfterMessage } from "@/lib/utils";

export type RecoverGuestResult = {
  success: boolean;
  message: string;
};

const RECOVER_IP_LIMIT = 30;
const RECOVER_IP_WINDOW_MS = 1000 * 60 * 15;
const RECOVER_GLOBAL_LIMIT = 200;
const RECOVER_GLOBAL_WINDOW_MS = 1000 * 60 * 60;

export async function recoverGuest({
  code,
}: {
  code: string;
}): Promise<RecoverGuestResult> {
  const session = await getSession();
  if (session) {
    return { success: false, message: "You are already signed in" };
  }

  const reqHeaders = await headers();
  const clientIp = getClientIp(reqHeaders, config.CLIENT_IP_HEADER);

  const consumeClientIpResult = consumeRateLimitFor({
    key: getRecoverySignInIpKey(clientIp),
    limit: RECOVER_IP_LIMIT,
    windowMs: RECOVER_IP_WINDOW_MS,
  });

  if (!consumeClientIpResult.allowed) {
    return {
      success: false,
      message: getRetryAfterMessage({
        reason: "Too many recovery attempts from your network recently",
        retryAfterMs: consumeClientIpResult.retryAfterMs,
      }),
    };
  }

  const consumeGlobalResult = consumeRateLimitFor({
    key: RECOVERY_SIGN_IN_GLOBAL_KEY,
    limit: RECOVER_GLOBAL_LIMIT,
    windowMs: RECOVER_GLOBAL_WINDOW_MS,
  });

  if (!consumeGlobalResult.allowed) {
    return {
      success: false,
      message: getRetryAfterMessage({
        reason: "Too many recovery attempts recently",
        retryAfterMs: consumeGlobalResult.retryAfterMs,
      }),
    };
  }

  let signInResult;

  try {
    signInResult = await auth.api.signInRecovery({
      body: { code },
      headers: reqHeaders,
    });
  } catch (err) {
    if (err instanceof APIError) {
      if (err.body?.code === "INVALID_RECOVERY_CODE") {
        return {
          success: false,
          message: "That recovery code isn't valid. Check it and try again",
        };
      }
      if (err.body?.code === "BANNED_USER") {
        return { success: false, message: err.message };
      }
    }

    console.error("Error when attempting to recover account", err);
    return { success: false, message: "An unexpected error occurred" };
  }

  try {
    await db.auditLog.create({
      data: {
        actorId: signInResult.user.id,
        targetId: signInResult.user.id,
        actionType: "GUEST_RECOVERED",
        action: {},
      },
    });
  } catch (err) {
    console.error("Failed to create an audit log for a recovered user", err);
  }

  return { success: true, message: "Welcome back" };
}
