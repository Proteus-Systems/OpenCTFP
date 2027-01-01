"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { changeTempPasswordAction } from "@/app/(auth)/change-password/actions";
import { PageHeader } from "@/components/page-header";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import * as Card from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export function ChangePasswordForm() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");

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
      const result = await changeTempPasswordAction({
        currentPassword,
        newPassword: password,
      });

      if (result.success) {
        toast.success(result.message);
        router.push("/");
        router.refresh();
      } else {
        if (result.reason === "expired") {
          router.refresh();
        } else {
          if (result.reason === "wrong password") {
            setCurrentPassword("");
          }
          setError(result.message);
        }
        setPending(false);
      }
    } catch {
      setError("An unexpected error occurred, please try again later");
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
              description="Update your password from the temporary one provided by an owner"
              title="Change password"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="current-password">Current password</Label>
            <PasswordInput
              autoComplete="current-password"
              id="current-password"
              name="current-password"
              placeholder="********"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              autoComplete="new-password"
              id="password"
              maxLength={128}
              minLength={8}
              name="password"
              placeholder="********"
              required
              value={password}
              onChange={(e) => {
                if (error === "Passwords must be the same.") {
                  setError("");
                }
                setPassword(e.target.value);
              }}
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
              value={passwordRep}
              onChange={(e) => {
                if (error === "Passwords must be the same.") {
                  setError("");
                }
                setPasswordRep(e.target.value);
              }}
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
            {pending ? "Changing..." : "Change"}
          </Button>
        </Card.CardFooter>
      </form>
    </Card.Card>
  );
}
