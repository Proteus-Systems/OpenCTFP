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
        method="post"
        onSubmit={handleSubmit}
        className="flex flex-col gap-10"
      >
        <Card.CardHeader>
          <Card.CardTitle>
            <PageHeader
              title="Change password"
              description="Update your password from the temporary one provided by an owner"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="current-password">Current password</Label>
            <PasswordInput
              name="current-password"
              id="current-password"
              value={currentPassword}
              placeholder="********"
              autoComplete="current-password"
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              name="password"
              id="password"
              value={password}
              placeholder="********"
              autoComplete="new-password"
              onChange={(e) => {
                if (error === "Passwords must be the same.") {
                  setError("");
                }
                setPassword(e.target.value);
              }}
              minLength={8}
              maxLength={128}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password-rep">Repeat password</Label>
            <PasswordInput
              name="password-rep"
              id="password-rep"
              value={passwordRep}
              placeholder="********"
              autoComplete="new-password"
              onChange={(e) => {
                if (error === "Passwords must be the same.") {
                  setError("");
                }
                setPasswordRep(e.target.value);
              }}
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
            {pending ? "Changing..." : "Change"}
          </Button>
        </Card.CardFooter>
      </form>
    </Card.Card>
  );
}
