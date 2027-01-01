import { Flag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/empty-state";
import {
  EventsTable,
  EventsTableSkeleton,
} from "@/components/organise/events-table";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
import { Button } from "@/components/ui/button";
import { listOwnEvents } from "@/lib/events/list-own-events";

export const metadata: Metadata = {
  title: "Your events",
};

export default function OrganisePage() {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <PageHeader title="Your events" />
        <div className="flex items-center justify-end gap-2">
          <RefreshButton />
          <Button asChild>
            <Link href="/organise/new">New event</Link>
          </Button>
        </div>
      </div>
      <Suspense fallback={<EventsTableSkeleton />}>
        <EventsList />
      </Suspense>
    </div>
  );
}

async function EventsList() {
  const events = await listOwnEvents();

  if (events.length < 1) {
    return (
      <EmptyState
        description="Events you create will show up here"
        icon={Flag}
        title="No events yet"
      />
    );
  }

  return <EventsTable events={events} />;
}
