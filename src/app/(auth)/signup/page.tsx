import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SignUpForm } from "@/components/auth/signup-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Sign up",
};

export default function SignUpPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <SignUpGate />
    </Suspense>
  );
}

async function SignUpGate() {
  const session = await getSession();
  if (session?.user.isAnonymous) {
    redirect("/upgrade");
  }

  return <SignUpForm />;
}
