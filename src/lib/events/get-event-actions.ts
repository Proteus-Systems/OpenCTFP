import type { EventState } from "@/generated/prisma/client";

export function getEventActions({
  state,
  archivedAt,
}: {
  state: EventState;
  archivedAt: Date | null;
}) {
  const canDelete = state === "DRAFT";
  const canArchive =
    archivedAt === null && ["SCHEDULED", "ENDED", "REVEALED"].includes(state);
  const canRestore = archivedAt !== null;

  return {
    canDelete,
    canArchive,
    canRestore,
  };
}
