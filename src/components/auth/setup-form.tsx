"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { createOwner } from "@/app/(auth)/setup/actions";
import { HelpLink } from "@/components/help-link";
import { PageHeader } from "@/components/page-header";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import * as Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SetupForm() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const [name, setName] = useState("");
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
      const result = await createOwner({ name, email, password });

      if (!result.success) {
        setError(result.message);
        setPending(false);
        return;
      }

      if (result.loggedIn) {
        toast.success(result.message);
        router.push("/");
        router.refresh();
      } else {
        toast(result.message);
        router.push("/login");
      }
    } catch {
      setError("Something went wrong, please try again later.");
      setPending(false);
    }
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
              description="This account can manage everything on the platform"
              title="Create the owner account"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Display name</Label>
            <Input
              autoComplete="name"
              id="name"
              name="name"
              placeholder="Alex Smith"
              required
              type="text"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              autoComplete="email"
              id="email"
              name="email"
              placeholder="alex@example.com"
              required
              type="email"
              onChange={(e) => setEmail(e.target.value)}
            />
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
          <Button
            className="w-full cursor-pointer"
            disabled={pending}
            type="submit"
          >
            {pending ? "Creating owner account..." : "Create owner account"}
          </Button>
          <HelpLink
            label="Help with first-time setup"
            path="/self-hosting/first-run/"
          />
        </Card.CardFooter>
      </form>
    </Card.Card>
  );
}
