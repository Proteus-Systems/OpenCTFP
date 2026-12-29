import { Flag } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Your events",
};

export default function OrganisePage() {
  return (
    <>
      <PageHeader title="Your events" className="mb-8" />
      <EmptyState
        icon={Flag}
        title="No events yet"
        description="Events you create will show up here"
      />
    </>
  );
}
