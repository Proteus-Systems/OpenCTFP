import {
  CalendarDays,
  FileText,
  Flag,
  PencilIcon,
  Ticket,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import type { EventParams } from "@/app/organise/[eventId]/layout";
import { CopyButton } from "@/components/copy-button";
import { LocalTime } from "@/components/local-time";
import { Markdown } from "@/components/markdown";
import { EventActions } from "@/components/organise/event-actions";
import { NewJoinCodeButton } from "@/components/organise/new-join-code-button";
import { PublishCard } from "@/components/organise/publish-card";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import * as Card from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { listOrganisers } from "@/lib/admin/list-organisers";
import { requireEventOrganiser } from "@/lib/authz";
import { getEventActions } from "@/lib/events/get-event-actions";
import { getEventOverview } from "@/lib/events/get-event-overview";
import { getPublishChecks } from "@/lib/events/get-publish-checks";

export const metadata: Metadata = {
  title: "Manage event",
};

export default function OrganiseEventPage({ params }: { params: EventParams }) {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-full" />}>
      <EventDetails params={params} />
    </Suspense>
  );
}

async function EventDetails({ params }: { params: EventParams }) {
  const { eventId } = await params;

  const { session, event: managedEvent } = await requireEventOrganiser(eventId);
  const event = await getEventOverview(eventId);
  const checks = getPublishChecks({
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    durationMinutes: event.durationMinutes,
    description: event.description,
    challengeCount: event._count.challenges,
    now: new Date(),
  });
  let organisers;
  if (session.user.role === "owner") {
    organisers = (await listOrganisers()).filter(
      (organiser) => organiser.id !== managedEvent.organiserId,
    );
  }

  const isOwn = managedEvent.organiserId === session.user.id;
  const backHref = isOwn ? "/organise" : "/admin/events";
  const { canDelete, canArchive, canRestore, canUnpublish } = getEventActions({
    state: event.state,
    archivedAt: event.archivedAt,
    playerCount: event._count.eventMemberships,
  });

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5">
          <PageHeader title={event.name} />
          <Badge
            className="font-mono"
            variant={
              event.state === "DRAFT" || event.state === "PAUSED"
                ? "secondary"
                : "default"
            }
          >
            {event.state}
          </Badge>
          {event.archivedAt !== null && (
            <Badge className="font-mono" variant="outline">
              ARCHIVED
            </Badge>
          )}
        </div>
        <EventActions
          backHref={backHref}
          canArchive={canArchive}
          canDelete={canDelete}
          canRestore={canRestore}
          canUnpublish={canUnpublish}
          currentOrganiser={event.organiser.name}
          eventId={eventId}
          name={event.name}
          organiserOptions={organisers}
        />
      </div>
      {event.state === "DRAFT" && !event.archivedAt && (
        <PublishCard
          checks={checks}
          eventId={eventId}
          joinMode={event.joinMode}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <OverviewCard Icon={Ticket} label="Join code">
          <div className="flex items-center justify-between">
            <span className="font-mono text-3xl font-semibold tracking-wider select-all">
              {event.joinCode}
            </span>
            <div className="flex items-center">
              <NewJoinCodeButton eventId={eventId} />
              <CopyButton label="Copy join code" text={event.joinCode} />
            </div>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {event.joinMode === "PUBLIC"
              ? "Anyone can join"
              : "Anyone with the code can join"}
          </p>
        </OverviewCard>
        <OverviewCard Icon={CalendarDays} label="Schedule">
          <Schedule
            durationMinutes={event.durationMinutes}
            endsAt={event.endsAt}
            eventId={eventId}
            startsAt={event.startsAt}
          />
        </OverviewCard>
        <OverviewCard Icon={Flag} label="Challenges">
          <span className="text-2xl font-semibold">
            {event._count.challenges}
          </span>
        </OverviewCard>
        <OverviewCard Icon={Users} label="Players">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold">
              {event._count.eventMemberships}
            </span>
            {event.maxPlayers && (
              <span className="text-muted-foreground">
                of {event.maxPlayers}
              </span>
            )}
          </div>
        </OverviewCard>
      </div>
      <Card.Card className="mt-4">
        <Card.CardHeader className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <FileText className="size-4" />
            Description
          </span>
          <Link
            aria-label="Edit description"
            className="flex items-center gap-1 underline underline-offset-4"
            href={`/organise/${eventId}/settings`}
          >
            <PencilIcon className="size-3" />
            Edit
          </Link>
        </Card.CardHeader>
        <Card.CardContent>
          {event.description ? (
            <Markdown>{event.description}</Markdown>
          ) : (
            <p className="text-muted-foreground">No description yet</p>
          )}
        </Card.CardContent>
      </Card.Card>
    </>
  );
}

function OverviewCard({
  Icon,
  label,
  children,
}: {
  Icon: LucideIcon;
  label: string;
  children?: React.ReactNode;
}) {
  return (
    <Card.Card>
      <Card.CardHeader className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </Card.CardHeader>
      <Card.CardContent>{children}</Card.CardContent>
    </Card.Card>
  );
}

function Schedule({
  startsAt,
  endsAt,
  durationMinutes,
  eventId,
}: {
  startsAt: Date | null;
  endsAt: Date | null;
  durationMinutes: number | null;
  eventId: string;
}) {
  if (startsAt && endsAt) {
    return (
      <>
        <div className="flex gap-3">
          <span className="w-12 text-muted-foreground">Starts</span>
          <LocalTime date={startsAt} />
        </div>
        <div className="flex gap-3">
          <span className="w-12 text-muted-foreground">Ends</span>
          <LocalTime date={endsAt} />
        </div>
      </>
    );
  }

  if (durationMinutes) {
    return (
      <span>
        You&apos;ll start this by hand. It runs for {durationMinutes} minutes.
      </span>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <span>Not scheduled yet.</span>
      <Link
        className="underline underline-offset-4"
        href={`/organise/${eventId}/settings`}
      >
        Set a schedule in settings
      </Link>
    </div>
  );
}
