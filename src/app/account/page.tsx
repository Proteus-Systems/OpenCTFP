import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { ChangePasswordForm } from "@/components/account/change-password-form";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { SettingsSection } from "@/components/settings-section";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/authz";

export const metadata: Metadata = {
  title: "Account settings",
};

export default function AccountPage() {
  return (
    <PageContainer className="max-w-3xl">
      <PageHeader
        className="mb-8"
        description="Manage your account settings"
        title="Account"
      />
      <Suspense fallback={<Skeleton className="h-50 w-full" />}>
        <AccountPageGate />
      </Suspense>
    </PageContainer>
  );
}

async function AccountPageGate() {
  const session = await requireUser();
  if (session.user.isAnonymous) {
    redirect("/upgrade");
  }

  return (
    <>
      <SettingsSection
        description="You'll be logged out of all other devices"
        title="Change password"
      >
        <ChangePasswordForm />
      </SettingsSection>
    </>
  );
}
