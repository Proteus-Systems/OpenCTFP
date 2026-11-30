import "server-only";

import { hasRole, type Role } from "@/lib/roles";
import { getSession } from "@/lib/session";
import { notFound, redirect } from "next/navigation";

export async function requireUser() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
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
