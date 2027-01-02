import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EventsSections } from "@/components/organise/events-sections";
import { EventsTableSkeleton } from "@/components/organise/events-table";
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

  return (
    <EventsSections
      emptyDescription="Events you create will show up here"
      events={events}
    />
  );
}
