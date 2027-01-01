import { Flag } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { EmptyState } from "@/components/empty-state";
import {
  EventsTable,
  EventsTableSkeleton,
} from "@/components/organise/events-table";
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

  if (events.length < 1) {
    return (
      <EmptyState
        description="Events people create will show up here"
        icon={Flag}
        title="No events yet"
      />
    );
  }

  return <EventsTable events={events} showOrganiser={true} />;
}
