import type { Metadata } from "next";
import { Suspense } from "react";

import type { EventParams } from "@/app/organise/[eventId]/layout";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { requireEventOrganiser } from "@/lib/authz";

export const metadata: Metadata = {
  title: "Manage event",
};

export default function OrganiseEventPage({ params }: { params: EventParams }) {
  return (
    <Suspense fallback={<Skeleton className="h-10 w-64" />}>
      <EventDetails params={params} />
    </Suspense>
  );
}

async function EventDetails({ params }: { params: EventParams }) {
  const { eventId } = await params;

  const { event } = await requireEventOrganiser(eventId);

  return <PageHeader title={event.name} />;
}
