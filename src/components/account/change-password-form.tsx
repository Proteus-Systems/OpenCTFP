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
    <form className="flex flex-col gap-4" method="post" onSubmit={handleSubmit}>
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
        <Label htmlFor="password">New password</Label>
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
        <Label htmlFor="password-rep">Repeat new password</Label>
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
      <div className="flex flex-col items-start justify-center gap-3">
        {error && (
          <p className="text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button className="cursor-pointer" disabled={pending} type="submit">
          {pending ? "Changing..." : "Change password"}
        </Button>
      </div>
    </form>
  );
}
