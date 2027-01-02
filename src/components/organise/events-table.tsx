import Link from "next/link";

import { EventActions } from "@/components/organise/event-actions";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import * as Table from "@/components/ui/table";
import { getEventActions } from "@/lib/events/get-event-actions";
import type { listOwnEvents } from "@/lib/events/list-own-events";

export type EventListItem = Awaited<ReturnType<typeof listOwnEvents>>[number];

export function EventsTable({
  events,
  showOrganiser = false,
}: {
  events: EventListItem[];
  showOrganiser?: boolean;
}) {
  return (
    <Table.Table>
      <Table.TableHeader>
        <Table.TableRow>
          <Table.TableHead>Name</Table.TableHead>
          <Table.TableHead>State</Table.TableHead>
          {showOrganiser && <Table.TableHead>Organiser</Table.TableHead>}
          <Table.TableHead>Challenges</Table.TableHead>
          <Table.TableHead>Players</Table.TableHead>
          <Table.TableHead>Actions</Table.TableHead>
        </Table.TableRow>
      </Table.TableHeader>

      <Table.TableBody>
        {events.map((event) => {
          const { canDelete, canArchive, canRestore, canUnpublish } =
            getEventActions({
              state: event.state,
              archivedAt: event.archivedAt,
              playerCount: event._count.eventMemberships,
            });
          const showActions =
            canDelete || canArchive || canRestore || canUnpublish;
          return (
            <Table.TableRow key={event.id}>
              <Table.TableCell className="max-w-80 truncate">
                <Link
                  className="font-medium underline-offset-4 hover:underline"
                  href={`/organise/${event.id}`}
                >
                  {event.name}
                </Link>
              </Table.TableCell>
              <Table.TableCell>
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
              </Table.TableCell>
              {showOrganiser && (
                <Table.TableCell>{event.organiser.name}</Table.TableCell>
              )}
              <Table.TableCell>{event._count.challenges}</Table.TableCell>
              <Table.TableCell>{event._count.eventMemberships}</Table.TableCell>
              <Table.TableCell>
                {showActions && (
                  <EventActions
                    canArchive={canArchive}
                    canDelete={canDelete}
                    canRestore={canRestore}
                    canUnpublish={canUnpublish}
                    eventId={event.id}
                    name={event.name}
                  />
                )}
              </Table.TableCell>
            </Table.TableRow>
          );
        })}
      </Table.TableBody>
    </Table.Table>
  );
}

export function EventsTableSkeleton({
  showOrganiser = false,
}: {
  showOrganiser?: boolean;
}) {
  return (
    <Table.Table>
      <Table.TableHeader>
        <Table.TableRow>
          <Table.TableHead>Name</Table.TableHead>
          <Table.TableHead>State</Table.TableHead>
          {showOrganiser && <Table.TableHead>Organiser</Table.TableHead>}
          <Table.TableHead>Challenges</Table.TableHead>
          <Table.TableHead>Players</Table.TableHead>
          <Table.TableHead>Actions</Table.TableHead>
        </Table.TableRow>
      </Table.TableHeader>

      <Table.TableBody>
        {Array.from({ length: 3 }).map((_, i) => (
          <Table.TableRow key={i}>
            <Table.TableCell>
              <Skeleton className="h-5 w-40" />
            </Table.TableCell>
            <Table.TableCell>
              <Skeleton className="h-5 w-20" />
            </Table.TableCell>
            {showOrganiser && (
              <Table.TableCell>
                <Skeleton className="h-5 w-28" />
              </Table.TableCell>
            )}
            <Table.TableCell>
              <Skeleton className="h-5 w-6" />
            </Table.TableCell>
            <Table.TableCell>
              <Skeleton className="h-5 w-6" />
            </Table.TableCell>
            <Table.TableCell>
              <Skeleton className="ml-auto size-8" />
            </Table.TableCell>
          </Table.TableRow>
        ))}
      </Table.TableBody>
    </Table.Table>
  );
}
