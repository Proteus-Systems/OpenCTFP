import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { ChangePasswordForm } from "@/components/account/change-password-form";
import { SettingsSection } from "@/components/account/settings-section";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/authz";

export const metadata: Metadata = {
  title: "Account settings",
};

export default function AccountPage() {
  return (
    <PageContainer className="max-w-3xl">
      <PageHeader
        title="Account"
        description="Manage your account settings"
        className="mb-8"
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
        title="Change password"
        description="You'll be logged out of all other devices"
      >
        <ChangePasswordForm />
      </SettingsSection>
    </>
  );
}
