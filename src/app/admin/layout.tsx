import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminNav } from "@/components/admin/admin-nav";
import { PageContainer } from "@/components/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/authz";

export const metadata: Metadata = {
  title: {
    template: "%s | OpenCTFP Admin",
    default: "OpenCTFP Admin",
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageContainer className="max-w-full">
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </PageContainer>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireRole("owner");
  return (
    <div className="grid gap-8 lg:grid-cols-[12rem_minmax(0,1fr)]">
      <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <AdminNav />
      </div>
      <div className="max-w-7xl min-w-0">{children}</div>
    </div>
  );
}
