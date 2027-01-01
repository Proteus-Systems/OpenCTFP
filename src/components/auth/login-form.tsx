"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { HelpLink } from "@/components/help-link";
import { PageHeader } from "@/components/page-header";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import * as Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/lib/auth-client";

export function LoginForm() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setError("");

    setPending(true);

    await signIn.email(
      {
        email,
        password,
      },
      {
        onError: (ctx) => {
          setPending(false);
          setError(ctx.error.message);
        },
        onSuccess: (ctx) => {
          toast.success(`Welcome back, ${ctx.data.user.name}`);
          if (ctx.data.user.mustChangePassword) {
            router.push("/change-password");
          } else {
            router.push("/");
          }
          router.refresh();
          setPending(false);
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
            <PageHeader
              description="Sign back in to your OpenCTFP account"
              title="Log in"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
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
              autoComplete="current-password"
              id="password"
              name="password"
              placeholder="********"
              required
              onChange={(e) => setPassword(e.target.value)}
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
            {pending ? "Logging in..." : "Log in"}
          </Button>
          <span className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              className="text-foreground transition duration-300 hover:underline"
              href="/signup"
            >
              Sign up
            </Link>
          </span>
          <span className="text-center text-sm text-muted-foreground">
            Have a guest account?{" "}
            <Link
              className="text-foreground transition duration-300 hover:underline"
              href="/recover"
            >
              Recover your account
            </Link>
          </span>
          <HelpLink
            label="Forgotten your password?"
            path="/playing/your-account/#if-you-cant-get-in"
          />
        </Card.CardFooter>
      </form>
    </Card.Card>
  );
}
