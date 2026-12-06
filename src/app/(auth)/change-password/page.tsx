import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireFlaggedUser } from "@/lib/authz";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Change password",
};

export default function ChangePasswordPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <ChangePasswordGate />
    </Suspense>
  );
}

async function ChangePasswordGate() {
  const session = await requireFlaggedUser();

  return <ChangePasswordForm user={session.user} />;
}
