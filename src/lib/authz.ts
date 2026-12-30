import "server-only";

import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { db } from "@/lib/db";
import { canManageEvent } from "@/lib/events/can-manage-event";
import { hasRole, type Role } from "@/lib/roles";
import { getSession } from "@/lib/session";

async function requireLogin() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}

export async function requireUser() {
  const session = await requireLogin();

  if (session.user.mustChangePassword) {
    redirect("/change-password");
  }

  return session;
}

export async function requireRole(required: Role) {
  const session = await requireUser();

  const authorised = hasRole(session.user.role, required);

  if (!authorised) {
    notFound();
  }

  return session;
}

export const requireEventOrganiser = cache(async (eventId: string) => {
  const session = await requireRole("organiser");

  const event = await db.event.findUnique({
    where: {
      id: eventId,
    },
    select: {
      id: true,
      name: true,
      organiserId: true,
    },
  });

  if (!event || !canManageEvent(session.user, event)) {
    notFound();
  }

  return { session, event };
});

export async function requireFlaggedUser() {
  const session = await requireLogin();

  if (!session.user.mustChangePassword) {
    redirect("/");
  }

  return session;
}
