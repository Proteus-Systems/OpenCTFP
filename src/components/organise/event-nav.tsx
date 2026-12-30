"use client";

import { SectionNav } from "@/components/section-nav";
import { getEventLinks } from "@/lib/nav";

export function EventNav({
  eventName,
  eventId,
}: {
  eventName: string;
  eventId: string;
}) {
  const links = getEventLinks(eventId);
  return <SectionNav label={eventName} links={links} />;
}
