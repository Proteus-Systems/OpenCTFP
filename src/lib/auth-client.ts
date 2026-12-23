import { adminClient, anonymousClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { ac, organiser, owner, player } from "@/lib/permissions";

export const authClient = createAuthClient({
  plugins: [
    adminClient({
      ac,
      roles: { owner, organiser, player },
    }),
    anonymousClient(),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
