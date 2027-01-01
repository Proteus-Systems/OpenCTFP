"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { upgradeGuestAction } from "@/app/(auth)/upgrade/actions";
import { HelpLink } from "@/components/help-link";
import { PageHeader } from "@/components/page-header";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import * as Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function UpgradeGuestForm() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [passwordRep, setPasswordRep] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setError("");

    if (password !== passwordRep) {
      setError("Passwords must be the same.");
      return;
    }

    setPending(true);

    try {
      const result = await upgradeGuestAction({ email, password });

      if (result.success) {
        toast.success(result.message);
        router.push("/");
        router.refresh();
        return;
      }
      setError(result.message);
    } catch {
      setError("An unexpected error occurred, please try again later");
    }
    setPending(false);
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
              description="Add an email and password to keep your progress and appear on the global leaderboard"
              title="Upgrade your account"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              aria-describedby="email-hint"
              autoComplete="email"
              id="email"
              name="email"
              placeholder="alex@example.com"
              required
              type="email"
              onChange={(e) => setEmail(e.target.value)}
            />
            <span className="text-sm text-muted-foreground" id="email-hint">
              Only used to log in. We never send emails
            </span>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              autoComplete="new-password"
              id="password"
              minLength={8}
              name="password"
              placeholder="********"
              required
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password-rep">Repeat password</Label>
            <PasswordInput
              autoComplete="new-password"
              id="password-rep"
              name="password-rep"
              placeholder="********"
              required
              onChange={(e) => setPasswordRep(e.target.value)}
            />
          </div>
        </Card.CardContent>
        <Card.CardFooter className="flex flex-col items-center justify-center gap-3">
          {error && (
            <p className="text-destructive" role="alert">
              {error}
            </p>
          )}
          <span className="text-center text-sm text-muted-foreground">
            Your recovery code will stop working, and other devices will be
            logged out
          </span>
          <Button
            className="w-full cursor-pointer"
            disabled={pending}
            type="submit"
          >
            {pending ? "Upgrading..." : "Upgrade account"}
          </Button>
          <HelpLink
            label="What changes when you upgrade"
            path="/accounts/upgrading-a-guest-account/"
          />
        </Card.CardFooter>
      </form>
    </Card.Card>
  );
}
