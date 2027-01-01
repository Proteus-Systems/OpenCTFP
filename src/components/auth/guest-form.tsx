"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { signUpGuestAction } from "@/app/(auth)/guest/actions";
import { RecoveryCodeView } from "@/components/auth/recovery-code-view";
import { HelpLink } from "@/components/help-link";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import * as Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function GuestForm() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);

  const [name, setName] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setError("");

    setPending(true);

    try {
      const result = await signUpGuestAction({ name });

      if (result.success) {
        toast.success(result.message);
        setRecoveryCode(result.recoveryCode);
        return;
      } else {
        setError(result.message);
      }
    } catch {
      setError("An unexpected error occurred, please try again later");
    }
    setPending(false);
  }

  if (recoveryCode) {
    return (
      <RecoveryCodeView
        name={name.trim()}
        recoveryCode={recoveryCode}
        onDone={() => {
          router.push("/");
          router.refresh();
        }}
      />
    );
  }

  return (
    <Card.Card>
      <form
        className="flex flex-col gap-6"
        method="post"
        onSubmit={handleSubmit}
      >
        <Card.CardHeader>
          <Card.CardTitle>
            <PageHeader
              description="A guest account with no email or password; you'll get a recovery code to get back in from another device"
              title="Create a guest account"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Display name</Label>
            <Input
              autoComplete="name"
              id="name"
              maxLength={50}
              name="name"
              placeholder="Alex Smith"
              required
              type="text"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </Card.CardContent>
        <Card.CardFooter className="flex flex-col items-center justify-center gap-3 text-center">
          {error && (
            <p className="text-destructive" role="alert">
              {error}
            </p>
          )}
          <Button
            className="w-full cursor-pointer"
            disabled={pending}
            type="submit"
          >
            {pending ? "Creating account..." : "Create guest account"}
          </Button>
          <span className="text-sm text-muted-foreground">
            Already have a full account?{" "}
            <Link
              className="text-foreground transition duration-300 hover:underline"
              href="/login"
            >
              Log in
            </Link>
          </span>
          <span className="text-sm text-muted-foreground">
            Already have a guest account?{" "}
            <Link
              className="text-foreground transition duration-300 hover:underline"
              href="/recover"
            >
              Recover your account
            </Link>
          </span>
          <HelpLink
            label="What guest accounts can do"
            path="/accounts/guest-accounts/"
          />
        </Card.CardFooter>
      </form>
    </Card.Card>
  );
}
