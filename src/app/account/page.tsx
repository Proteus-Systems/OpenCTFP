import type { Metadata } from "next";
import { Suspense } from "react";

import { ChangePasswordForm } from "@/components/account/change-password-form";
import { SettingsSection } from "@/components/account/settings-section";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Account settings",
};

export default function AccountPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AccountPageGate />
    </Suspense>
  );
}

async function AccountPageGate() {
  return (
    <PageContainer className="max-w-3xl">
      <PageHeader
        title="Account"
        description="Manage your account settings"
        className="mb-8"
      />
      <SettingsSection
        title="Change password"
        description="You'll be logged out of all other devices"
      >
        <ChangePasswordForm />
      </SettingsSection>
    </PageContainer>
  );
}
