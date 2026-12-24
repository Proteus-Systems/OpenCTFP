import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { UpgradeGuestForm } from "@/components/auth/upgrade-guest-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/authz";

export const metadata: Metadata = {
  title: "Upgrade your guest account",
};

export default function UpgradeGuestPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <UpgradeGuestGate />
    </Suspense>
  );
}

async function UpgradeGuestGate() {
  const session = await requireUser();

  if (!session.user.isAnonymous) {
    redirect("/");
  }

  return <UpgradeGuestForm />;
}
