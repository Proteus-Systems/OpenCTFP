import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";

export const eventListSelect = {
  id: true,
  name: true,
  state: true,
  organiser: { select: { name: true } },
  _count: {
    select: {
      challenges: true,
      eventMemberships: { where: { status: "ACTIVE" } },
    },
  },
} satisfies Prisma.EventSelect;

export const eventListOrderBy = [
  { createdAt: "desc" },
  { id: "asc" },
] satisfies Prisma.EventOrderByWithRelationInput[];

export async function listOwnEvents() {
  const session = await requireRole("organiser");
  const userId = session.user.id;

  return db.event.findMany({
    where: {
      archivedAt: null,
      organiserId: userId,
    },
    select: eventListSelect,
    orderBy: eventListOrderBy,
  });
}
