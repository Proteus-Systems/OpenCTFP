"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import * as Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUp } from "@/lib/auth-client";

export function SignUpForm() {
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

    await signUp.email(
      {
        name,
        email,
        password,
      },
      {
        onError: (ctx) => {
          setPending(false);
          setError(ctx.error.message);
        },
        onSuccess: (ctx) => {
          toast.success(`Welcome, ${ctx.data.user.name}`);
          router.push("/");
          router.refresh();
        },
      },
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
            <PageHeader description="Create your new account" title="Sign up" />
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
            {pending ? "Creating account..." : "Sign up"}
          </Button>
          <span className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              className="text-foreground transition duration-300 hover:underline"
              href="/login"
            >
              Log in
            </Link>
          </span>
        </Card.CardFooter>
      </form>
    </Card.Card>
  );
}
