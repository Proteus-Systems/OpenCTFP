import "server-only";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { headers } from "next/headers";

export async function signUpGuest({
  name,
}: {
  name: string;
}): Promise<{ success: boolean; message: string }> {
  if (await getSession()) {
    return {
      success: false,
      message: "You are already logged into an account",
    };
  }
  let signInResult;
  try {
    signInResult = await auth.api.signInAnonymous({
      headers: await headers(),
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

  try {
    await db.user.update({
      where: {
        id: signInResult.user.id,
      },
      data: {
        name,
        updatedAt: new Date(),
      },
    });
  } catch {
    try {
      await db.user.delete({
        where: {
          id: signInResult.user.id,
        },
      });
    } catch {
      // clean-up is best effort
    }
    return { success: false, message: "An unexpected error occurred" };
  }

  return { success: true, message: "Guest account created successfully" };
}
