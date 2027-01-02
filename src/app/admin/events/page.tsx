import type { Metadata } from "next";
import { Suspense } from "react";

import { EventsSections } from "@/components/organise/events-sections";
import { EventsTableSkeleton } from "@/components/organise/events-table";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
import { listAllEvents } from "@/lib/admin/list-all-events";

export const metadata: Metadata = {
  title: "All events",
};

export default function AdminEventsPage() {
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <PageHeader title="All events" />
        <RefreshButton />
      </div>
      <Suspense fallback={<EventsTableSkeleton showOrganiser={true} />}>
        <EventsList />
      </Suspense>
    </>
  );
}

async function EventsList() {
  const events = await listAllEvents();

  return (
    <EventsSections
      emptyDescription="Events people create will show up here"
      events={events}
      showOrganiser={true}
    />
  );
}
