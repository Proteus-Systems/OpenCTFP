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
        method="post"
        onSubmit={handleSubmit}
        className="flex flex-col gap-6"
      >
        <Card.CardHeader>
          <Card.CardTitle>
            <PageHeader
              title="Upgrade your account"
              description="Add an email and password to keep your progress and appear on the global leaderboard"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              type="email"
              name="email"
              id="email"
              placeholder="alex@example.com"
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
              aria-describedby="email-hint"
              required
            />
            <span id="email-hint" className="text-sm text-muted-foreground">
              Only used to log in. We never send emails
            </span>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              name="password"
              id="password"
              placeholder="********"
              autoComplete="new-password"
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password-rep">Repeat password</Label>
            <PasswordInput
              name="password-rep"
              id="password-rep"
              placeholder="********"
              autoComplete="new-password"
              onChange={(e) => setPasswordRep(e.target.value)}
              required
            />
          </div>
        </Card.CardContent>
        <Card.CardFooter className="flex flex-col items-center justify-center gap-3">
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <span className="text-center text-sm text-muted-foreground">
            Your recovery code will stop working, and other devices will be
            logged out
          </span>
          <Button
            type="submit"
            disabled={pending}
            className="w-full cursor-pointer"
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
