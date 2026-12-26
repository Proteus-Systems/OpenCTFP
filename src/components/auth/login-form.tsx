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
        method="post"
        onSubmit={handleSubmit}
        className="flex flex-col gap-10"
      >
        <Card.CardHeader>
          <Card.CardTitle>
            <PageHeader
              title="Log in"
              description="Sign back in to your OpenCTFP account"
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
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              name="password"
              id="password"
              placeholder="********"
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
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
          <Button
            type="submit"
            disabled={pending}
            className="w-full cursor-pointer"
          >
            {pending ? "Logging in..." : "Log in"}
          </Button>
          <span className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              className="transition duration-300 hover:text-foreground hover:underline"
              href="/signup"
            >
              Sign up
            </Link>
          </span>
          <span className="text-center text-sm text-muted-foreground">
            Have a guest account?{" "}
            <Link
              className="transition duration-300 hover:text-foreground hover:underline"
              href="/recover"
            >
              Recover your account
            </Link>
          </span>
          <span className="text-center text-sm text-muted-foreground">
            Forgotten your password? Ask your event organiser for help resetting
            it.
          </span>
        </Card.CardFooter>
      </form>
    </Card.Card>
  );
}
