"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { recoverGuestAction } from "@/app/(auth)/recover/actions";
import { HelpLink } from "@/components/help-link";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import * as Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RecoverGuestForm() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const [code, setCode] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setError("");

    setPending(true);

    try {
      const result = await recoverGuestAction({ code });

      if (result.success) {
        toast.success(result.message);
        router.push("/");
        router.refresh();
        return;
      } else {
        setError(result.message);
      }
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
              title="Recover your guest account"
              description="Use your recovery code to log in to your guest account. If you've lost your recovery code, ask whoever runs this platform for a new one"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="code">Recovery code</Label>
            <Input
              type="text"
              name="code"
              id="code"
              placeholder="xxxx-xxxx-xxxx-xxxx"
              onChange={(e) => setCode(e.target.value)}
              autoComplete="off"
              maxLength={100}
              spellCheck={false}
              autoCapitalize="characters"
              required
              className="font-mono uppercase"
            />
          </div>
        </Card.CardContent>
        <Card.CardFooter className="flex flex-col items-center justify-center gap-3 text-center">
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
            {pending ? "Recovering..." : "Recover account"}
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
          <HelpLink
            label="Lost your code?"
            path="/accounts/recovery-codes/#if-you-lose-your-code"
          />
        </Card.CardFooter>
      </form>
    </Card.Card>
  );
}
