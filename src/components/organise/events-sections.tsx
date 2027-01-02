import { Flag } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { EventListItem, EventsTable } from "@/components/organise/events-table";

export function EventsSections({
  events,
  emptyDescription,
  showOrganiser = false,
}: {
  events: EventListItem[];
  emptyDescription: string;
  showOrganiser?: boolean;
}) {
  const activeEvents = events.filter((event) => event.archivedAt === null);
  const archivedEvents = events.filter((event) => event.archivedAt !== null);

  return (
    <>
      {activeEvents.length < 1 ? (
        <EmptyState
          description={emptyDescription}
          icon={Flag}
          title={
            archivedEvents.length > 0 ? "No active events" : "No events yet"
          }
        />
      ) : (
        <EventsTable events={activeEvents} showOrganiser={showOrganiser} />
      )}
      {archivedEvents.length > 0 && (
        <div className="mt-4">
          <details className="mt-8">
            <summary className="cursor-pointer text-sm text-muted-foreground">
              Archived ({archivedEvents.length})
            </summary>
            <EventsTable
              events={archivedEvents}
              showOrganiser={showOrganiser}
            />
          </details>
        </div>
      )}
    </>
  );
}
