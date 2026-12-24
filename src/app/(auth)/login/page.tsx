import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LogOutButton } from "@/components/auth/log-out-button";
import { LoginForm } from "@/components/auth/login-form";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import * as Card from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <LoginGate />
    </Suspense>
  );
}

async function LoginGate() {
  const session = await getSession();
  if (session?.user.isAnonymous) {
    return (
      <Card.Card>
        <Card.CardHeader>
          <Card.CardTitle>
            <PageHeader
              title="Log in"
              description="You're using a guest account"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
          <p>
            Save your recovery code and log out before logging in to another
            account. Or upgrade this account to keep your progress.
          </p>
        </Card.CardContent>
        <Card.CardFooter className="flex flex-wrap justify-center gap-3">
          <Button asChild className="min-w-40">
            <Link href="/upgrade">Upgrade account</Link>
          </Button>
          <LogOutButton
            displayName={session.user.name}
            className="min-w-40"
            signOutMessage={`${session.user.name}, you have been logged out successfully`}
          />
        </Card.CardFooter>
      </Card.Card>
    );
  }

  return <LoginForm />;
}
