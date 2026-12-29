import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { requireEventOrganiser } from "@/lib/authz";

export const metadata: Metadata = {
  title: "Manage event",
};

export default async function OrganiseEventPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  const { event } = await requireEventOrganiser(eventId);

  return <PageHeader title={event.name} />;
}
