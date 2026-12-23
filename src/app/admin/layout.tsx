import { Suspense } from "react";

import { PageContainer } from "@/components/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/authz";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageContainer>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </PageContainer>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireRole("owner");
  return children;
}
