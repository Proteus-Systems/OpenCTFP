import "server-only";

import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";

export async function listOrganisers() {
  await requireRole("owner");

  return db.user.findMany({
    where: {
      OR: [{ banned: false }, { banned: null }],
      role: { in: ["owner", "organiser"] },
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
    orderBy: {
      name: "asc",
    },
  });
}
