import "server-only";

import { config } from "@/lib/config";
import { db } from "@/lib/db";
import { ac, organiser, owner, player } from "@/lib/permissions";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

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
  advanced: {
    cookiePrefix: "openctfp",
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
    nextCookies(),
  ],
});

export type User = typeof auth.$Infer.Session.user;
