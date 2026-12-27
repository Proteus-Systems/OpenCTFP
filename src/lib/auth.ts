import "server-only";

import { APIError, betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin, anonymous } from "better-auth/plugins";

import { isPasswordExpired } from "@/lib/auth/is-password-expired";
import { guestRecovery } from "@/lib/auth/plugins/recovery";
import { config } from "@/lib/config";
import { db } from "@/lib/db";
import { ac, organiser, owner, player } from "@/lib/permissions";
import { needsSetup } from "@/lib/setup";

export const auth = betterAuth({
  appName: "OpenCTFP",
  database: prismaAdapter(db, { provider: "postgresql" }),
  secret: config.AUTH_SECRET,
  baseURL: config.BASE_URL,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  disabledPaths: [
    "/admin/set-role",
    "/admin/ban-user",
    "/admin/unban-user",
    "/admin/remove-user",
    "/admin/create-user",
    "/admin/update-user",
    "/admin/set-user-password",
    "/admin/impersonate-user",
    "/admin/stop-impersonating",
    "/admin/list-users",
    "/sign-in/anonymous",
    "/delete-anonymous-user",
    "/recovery/sign-in",
    "/change-password",
  ],
  user: {
    additionalFields: {
      mustChangePassword: {
        type: "boolean",
        input: false,
        defaultValue: false,
      },
      changePasswordExpiry: {
        type: "date",
        input: false,
        required: false,
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email" && (await needsSetup())) {
        throw new APIError("FORBIDDEN", {
          message: "Finish setting up OpenCTFP before creating accounts",
        });
      }

      if (!(ctx.path === "/sign-up/email" || ctx.path === "/sign-in/email")) {
        return;
      }

      const session = await getSessionFromCtx(ctx, { disableRefresh: true });
      if (session?.user.isAnonymous) {
        throw new APIError("FORBIDDEN", {
          message:
            ctx.path === "/sign-up/email"
              ? "You're using a guest account. Upgrade it instead of signing up again"
              : "You're using a guest account. Save your recovery code and log out before logging in to another account",
        });
      }
    }),
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const user = await db.user.findUnique({
            where: {
              id: session.userId,
            },
            select: {
              mustChangePassword: true,
              changePasswordExpiry: true,
            },
          });

          if (!user) {
            throw new APIError("INTERNAL_SERVER_ERROR");
          }

          if (
            user.mustChangePassword &&
            isPasswordExpired(user.changePasswordExpiry)
          ) {
            throw new APIError("FORBIDDEN", {
              message: "This password has expired, please request a new one",
            });
          }
        },
      },
    },
  },
  advanced: {
    cookiePrefix: "openctfp",
    ipAddress: {
      ipAddressHeaders: config.CLIENT_IP_HEADER
        ? [config.CLIENT_IP_HEADER, "x-forwarded-for"]
        : undefined,
    },
  },
  plugins: [
    admin({
      ac,
      roles: { owner, organiser, player },
      defaultRole: "player",
      adminRoles: ["owner"],
      bannedUserMessage: (user) => {
        return `You have been banned. ${user.banReason?.trim() ? `Reason: ${user.banReason.trim()}. ` : ""}Please contact an owner.`;
      },
    }),
    anonymous({
      disableDeleteAnonymousUser: true,
    }),
    guestRecovery(),
    nextCookies(),
  ],
});

export type User = typeof auth.$Infer.Session.user;
