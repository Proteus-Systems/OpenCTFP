import "server-only";

import { hasRole, type Role } from "@/lib/roles";
import { getSession } from "@/lib/session";
import { notFound, redirect } from "next/navigation";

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

export async function requireFlaggedUser() {
  const session = await requireLogin();

  if (!session.user.mustChangePassword) {
    redirect("/");
  }

  return session;
}
