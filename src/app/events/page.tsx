import { Flag } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Events",
};

export default function EventsPage() {
  return (
    <PageContainer>
      <PageHeader className="mb-8" title="Events" />
      <EmptyState
        description="Events will show up here when published"
        icon={Flag}
        title="No events found"
      />
    </PageContainer>
  );
}
