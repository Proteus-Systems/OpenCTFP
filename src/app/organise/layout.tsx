import type { Metadata } from "next";
import { Suspense } from "react";

import { PageContainer } from "@/components/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/authz";

export const metadata: Metadata = {
  title: {
    template: "%s | OpenCTFP Organise",
    default: "OpenCTFP Organise",
  },
};

export default function OrganiseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageContainer className="max-w-full">
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <OrganiseGate>{children}</OrganiseGate>
      </Suspense>
    </PageContainer>
  );
}

async function OrganiseGate({ children }: { children: React.ReactNode }) {
  await requireRole("organiser");
  return children;
}
