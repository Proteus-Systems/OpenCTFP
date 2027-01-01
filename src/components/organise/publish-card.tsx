import { cn } from "cn";
import { Circle, CircleCheck } from "lucide-react";
import Link from "next/link";

import { PublishEventButton } from "@/components/organise/publish-event-button";
import { Badge } from "@/components/ui/badge";
import * as Card from "@/components/ui/card";
import type { EventSettings } from "@/lib/events/event-schema";
import { canPublish, type PublishCheck } from "@/lib/events/get-publish-checks";

export function PublishCard({
  eventId,
  joinMode,
  checks,
}: {
  eventId: string;
  joinMode: EventSettings["joinMode"];
  checks: PublishCheck[];
}) {
  const canPublishEvent = canPublish(checks);
  return (
    <Card.Card className="mb-4">
      <Card.CardHeader className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>Before you publish</span>
        <PublishEventButton
          disabled={!canPublishEvent}
          eventId={eventId}
          joinMode={joinMode}
        />
      </Card.CardHeader>
      <Card.CardContent>
        <ul className="flex flex-col gap-2">
          {checks.map((check) => (
            <li key={check.label} className="flex items-center gap-2">
              {check.done ? (
                <CircleCheck className="size-4 text-primary" />
              ) : (
                <Circle className="size-4 text-muted-foreground" />
              )}
              <span className={cn(check.done && "text-muted-foreground")}>
                {check.label}
              </span>
              <span className="sr-only">
                {check.done ? "Done" : "Not done"}
              </span>
              {!check.required && <Badge variant="secondary">Optional</Badge>}
            </li>
          ))}
        </ul>
        {!canPublishEvent && (
          <p className="mt-4 text-sm text-muted-foreground">
            Finish the required steps to publish.{" "}
            <Link
              className="underline underline-offset-4"
              href={`/organise/${eventId}/settings`}
            >
              Go to settings
            </Link>
          </p>
        )}
      </Card.CardContent>
    </Card.Card>
  );
}
