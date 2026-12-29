import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { requireEventOrganiser } from "@/lib/authz";

type Params = { eventId: string };

export const metadata: Metadata = {
  title: "Manage event",
};

export default function OrganiseEventPage({
  params,
}: {
  params: Promise<Params>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-10 w-64" />}>
      <EventDetails params={params} />
    </Suspense>
  );
}

async function EventDetails({ params }: { params: Promise<Params> }) {
  const { eventId } = await params;

  const { event } = await requireEventOrganiser(eventId);

  return <PageHeader title={event.name} />;
}
