import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { EventNav } from "@/components/organise/event-nav";
import { Skeleton } from "@/components/ui/skeleton";
import { requireEventOrganiser } from "@/lib/authz";

export type EventParams = Promise<{ eventId: string }>;

export default function OrganiseEventLayout({
  params,
  children,
}: {
  params: EventParams;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-[12rem_minmax(0,1fr)]">
      <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <Suspense fallback={<Skeleton className="h-28 w-full" />}>
          <EventSidebar params={params} />
        </Suspense>
      </div>
      <div className="max-w-7xl min-w-0">{children}</div>
    </div>
  );
}

async function EventSidebar({ params }: { params: EventParams }) {
  const { eventId } = await params;
  const { session, event } = await requireEventOrganiser(eventId);

  const isOwn = event.organiserId === session.user.id;
  const backHref = isOwn ? "/organise" : "/admin/events";
  const backLabel = isOwn ? "Your events" : "All events";

  return (
    <>
      <Link
        className="mb-4 flex items-center gap-2 px-3 text-sm text-muted-foreground hover:text-foreground"
        href={backHref}
      >
        <ArrowLeft className="size-4" />
        {backLabel}
      </Link>
      <EventNav eventId={eventId} eventName={event.name} />
    </>
  );
}
