import type { Metadata } from "next";
import { Suspense } from "react";

import type { EventParams } from "@/app/organise/[eventId]/layout";
import { EventSettingsForm } from "@/components/organise/event-settings-form";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getEventSettings } from "@/lib/events/get-event-settings";

export const metadata: Metadata = {
  title: "Settings",
};

export default function EventSettingsPage({ params }: { params: EventParams }) {
  return (
    <>
      <PageHeader title="Settings" />
      <Suspense fallback={<Skeleton className="h-80 w-full" />}>
        <EventSettings params={params} />
      </Suspense>
    </>
  );
}
async function EventSettings({ params }: { params: EventParams }) {
  const { eventId } = await params;
  const { settings } = await getEventSettings(eventId);

  return <EventSettingsForm eventId={eventId} settings={settings} />;
}
