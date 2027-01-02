import type { EventState } from "@/generated/prisma/client";

export function getEventActions({
  state,
  archivedAt,
  playerCount,
}: {
  state: EventState;
  archivedAt: Date | null;
  playerCount: number;
}) {
  const canDelete = state === "DRAFT";
  const canArchive =
    archivedAt === null && ["SCHEDULED", "ENDED", "REVEALED"].includes(state);
  const canRestore = archivedAt !== null;
  const canUnpublish =
    state === "SCHEDULED" && archivedAt === null && playerCount === 0;

  return {
    canDelete,
    canArchive,
    canRestore,
    canUnpublish,
  };
}
