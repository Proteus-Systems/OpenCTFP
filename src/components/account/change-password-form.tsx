"use client";

import { useState } from "react";
import { toast } from "sonner";

import { changeOwnPasswordAction } from "@/app/account/actions";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function ChangePasswordForm() {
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
      const result = await changeOwnPasswordAction({
        currentPassword,
        newPassword: password,
      });

      if (result.success) {
        toast.success(result.message);
        setCurrentPassword("");
        setPassword("");
        setPasswordRep("");
      } else {
        if (result.reason === "wrong password") {
          setCurrentPassword("");
        }
        setError(result.message);
      }
    } catch {
      setError("An unexpected error occurred, please try again later");
    } finally {
      setPending(false);
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit} className="flex flex-col gap-4">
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
        <Label htmlFor="password">New password</Label>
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
        <Label htmlFor="password-rep">Repeat new password</Label>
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
      <div className="flex flex-col items-start justify-center gap-3">
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={pending} className="cursor-pointer">
          {pending ? "Changing..." : "Change password"}
        </Button>
      </div>
    </form>
  );
}
