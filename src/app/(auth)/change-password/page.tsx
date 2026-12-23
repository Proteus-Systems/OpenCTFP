import type { Metadata } from "next";
import { Suspense } from "react";

import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { LogOutButton } from "@/components/auth/log-out-button";
import { PageHeader } from "@/components/page-header";
import * as Card from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { isPasswordExpired } from "@/lib/auth/is-password-expired";
import { requireFlaggedUser } from "@/lib/authz";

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

  if (isPasswordExpired(session.user.changePasswordExpiry)) {
    return (
      <Card.Card>
        <Card.CardHeader>
          <Card.CardTitle>
            <PageHeader
              title="Change password"
              description="This password has expired"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
          <p>
            Please contact an owner to generate you a new temporary password.
          </p>
        </Card.CardContent>
        <Card.CardFooter className="flex justify-center">
          <LogOutButton
            displayName={session.user.name}
            className="min-w-40"
            signOutMessage={`${session.user.name}, you have been logged out successfully`}
          />
        </Card.CardFooter>
      </Card.Card>
    );
  }

  return <ChangePasswordForm />;
}
