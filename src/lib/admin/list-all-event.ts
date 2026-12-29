import "server-only";

import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import {
  eventListOrderBy,
  eventListSelect,
} from "@/lib/events/list-own-events";

export async function listAllEvents() {
  await requireRole("owner");

  return db.event.findMany({
    where: {
      archivedAt: null,
    },
    select: eventListSelect,
    orderBy: eventListOrderBy,
  });
}
