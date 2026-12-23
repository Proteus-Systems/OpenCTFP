import "server-only";

import type { BetterAuthPlugin } from "better-auth";
import {
  APIError,
  createAuthEndpoint,
  formCsrfMiddleware,
} from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { z } from "zod";

import {
  hashRecoveryCode,
  normaliseRecoveryCode,
} from "@/lib/codes/recovery-code";
import { config } from "@/lib/config";
import { db } from "@/lib/db";

const INVALID_RECOVERY = {
  code: "INVALID_RECOVERY_CODE",
  message: "That recovery code isn't valid",
};

const guestRecovery = () =>
  ({
    id: "guest-recovery",
    endpoints: {
      signInRecovery: createAuthEndpoint(
        "/recovery/sign-in",
        {
          method: "POST",
          use: [formCsrfMiddleware],
          body: z.object({ code: z.string() }),
        },
        async (ctx) => {
          const normalised = normaliseRecoveryCode(ctx.body.code);

          if (!normalised) {
            throw APIError.from("UNAUTHORIZED", INVALID_RECOVERY);
          }

          const hashed = hashRecoveryCode(normalised, config.AUTH_SECRET);

          const row = await db.recoveryCode.findUnique({
            where: {
              codeHash: hashed,
            },
            select: {
              userId: true,
              user: {
                select: { isAnonymous: true },
              },
            },
          });

          if (!row || !row.user.isAnonymous) {
            throw APIError.from("UNAUTHORIZED", INVALID_RECOVERY);
          }

          const user = await ctx.context.internalAdapter.findUserById(
            row.userId,
          );

          if (!user) {
            throw APIError.from("UNAUTHORIZED", INVALID_RECOVERY);
          }

          const session = await ctx.context.internalAdapter.createSession(
            user.id,
          );
          if (!session) {
            throw APIError.from("INTERNAL_SERVER_ERROR", {
              code: "COULD_NOT_CREATE_SESSION",
              message: "Could not create a session for this user",
            });
          }

          await setSessionCookie(ctx, { session, user });

          return ctx.json({ user: { id: user.id, name: user.name } });
        },
      ),
    },
  }) satisfies BetterAuthPlugin;

export { guestRecovery };
