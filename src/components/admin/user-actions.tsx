"use client";

import { MoreHorizontalIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import {
  banUserAction,
  changeRoleAction,
  deleteUserAction,
  resetPasswordAction,
  resetRecoveryCodeAction,
  unbanUserAction,
} from "@/app/admin/users/actions";
import {
  RecoveryCodeActions,
  RecoveryCodeBox,
} from "@/components/auth/recovery-code-display";
import { HelpLink } from "@/components/help-link";
import { TimedConfirmButton } from "@/components/timed-confirm-button";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";
import * as Dropdown from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as RadioGroup from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { ROLES, type Role } from "@/lib/roles";

export function UserActions({
  name,
  userId,
  role,
  banned,
  canChangeRole,
  canResetPassword,
  canResetRecoveryCode,
  canBan,
  canDelete,
}: {
  name: string;
  userId: string;
  role: Role;
  banned: boolean | null;
  canChangeRole: boolean;
  canResetPassword: boolean;
  canResetRecoveryCode: boolean;
  canBan: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();

  const [isSaving, setIsSaving] = useState(false);

  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role>(role);

  const [passwordDialogState, setPasswordDialogState] = useState<
    "confirm" | "password"
  >("confirm");
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [tempPassword, setTempPassword] = useState("");

  const [codeDialogOpen, setCodeDialogOpen] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);

  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [banReason, setBanReason] = useState("");

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  return (
    <>
      <Dropdown.DropdownMenu>
        <Dropdown.DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8 cursor-pointer">
            <MoreHorizontalIcon />
            <span className="sr-only">Open menu</span>
          </Button>
        </Dropdown.DropdownMenuTrigger>
        <Dropdown.DropdownMenuContent>
          {canChangeRole && (
            <Dropdown.DropdownMenuItem
              onSelect={() => {
                setSelectedRole(role);
                setRoleDialogOpen(true);
              }}
              className="cursor-pointer"
            >
              Change Role
            </Dropdown.DropdownMenuItem>
          )}
          {canResetPassword && (
            <Dropdown.DropdownMenuItem
              onSelect={() => {
                setPasswordDialogState("confirm");
                setTempPassword("");
                setPasswordDialogOpen(true);
              }}
              className="cursor-pointer"
            >
              Reset password
            </Dropdown.DropdownMenuItem>
          )}
          {canResetRecoveryCode && (
            <Dropdown.DropdownMenuItem
              onSelect={() => {
                setCodeDialogOpen(true);
                setRecoveryCode(null);
              }}
              className="cursor-pointer"
            >
              Reset recovery code
            </Dropdown.DropdownMenuItem>
          )}
          {canBan && (
            <Dropdown.DropdownMenuItem
              variant={banned ? "default" : "destructive"}
              onSelect={() => {
                setBanReason("");
                setBanDialogOpen(true);
              }}
              className="cursor-pointer"
            >
              {banned ? "Unban" : "Ban"}
            </Dropdown.DropdownMenuItem>
          )}
          {canDelete && (
            <>
              <Dropdown.DropdownMenuSeparator />
              <Dropdown.DropdownMenuItem
                variant="destructive"
                onSelect={() => {
                  setDeleteDialogOpen(true);
                }}
                className="cursor-pointer"
              >
                Delete
              </Dropdown.DropdownMenuItem>
            </>
          )}
        </Dropdown.DropdownMenuContent>
      </Dropdown.DropdownMenu>
      <Dialog.Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <Dialog.DialogContent>
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>Change {name}&apos;s role</Dialog.DialogTitle>
          </Dialog.DialogHeader>
          <Dialog.DialogDescription>
            Make changes to {name}&apos;s role here.
          </Dialog.DialogDescription>
          <RadioGroup.RadioGroup
            value={selectedRole}
            onValueChange={(value) => setSelectedRole(value as Role)}
          >
            {ROLES.map((role) => (
              <div className="flex items-center gap-2" key={role}>
                <RadioGroup.RadioGroupItem
                  value={role}
                  id={role}
                  className="cursor-pointer"
                />
                <label htmlFor={role} className="cursor-pointer capitalize">
                  {role}
                </label>
              </div>
            ))}
          </RadioGroup.RadioGroup>
          <Dialog.DialogFooter>
            <Dialog.DialogClose asChild>
              <Button
                variant="outline"
                disabled={isSaving}
                className="cursor-pointer"
              >
                Cancel
              </Button>
            </Dialog.DialogClose>
            <Button
              type="submit"
              onClick={async () => {
                setIsSaving(true);
                try {
                  const { success, message } = await changeRoleAction({
                    targetId: userId,
                    newRole: selectedRole,
                  });
                  if (success) {
                    toast.success(message);
                    setRoleDialogOpen(false);
                    router.refresh();
                  } else {
                    toast.error(message);
                  }
                } catch {
                  toast.error(
                    "An unexpected error occurred, please try again later",
                  );
                } finally {
                  setIsSaving(false);
                }
              }}
              disabled={isSaving}
              className="cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Spinner /> <span>Saving...</span>
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
      <Dialog.Dialog
        open={passwordDialogOpen}
        onOpenChange={() => {
          if (passwordDialogState === "confirm" && !isSaving) {
            setPasswordDialogOpen(false);
          }
        }}
      >
        <Dialog.DialogContent
          showCloseButton={!(passwordDialogState === "password")}
          onCloseAutoFocus={() => {
            setTempPassword("");
          }}
        >
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>Reset password</Dialog.DialogTitle>
          </Dialog.DialogHeader>
          <Dialog.DialogDescription>
            {passwordDialogState === "confirm"
              ? `Are you sure you want to reset ${name}'s password? They will be
            logged out of every device and will have to change their password
            after signing back in.`
              : `${name}'s new password is shown below, provide it to them. This password will expire in 1 hour.`}
          </Dialog.DialogDescription>
          {passwordDialogState === "confirm" && (
            <HelpLink
              label="How password resets work"
              path="/accounts/resetting-a-password/"
              className="w-fit"
            />
          )}
          {passwordDialogState === "password" && tempPassword && (
            <div className="flex justify-center">
              <code className="w-fit rounded-md bg-muted px-1.5 py-0.5 text-center font-mono text-sm break-all select-all">
                {tempPassword}
              </code>
            </div>
          )}
          <Dialog.DialogFooter>
            {passwordDialogState === "confirm" ? (
              <>
                <Dialog.DialogClose asChild>
                  <Button
                    variant="outline"
                    disabled={isSaving}
                    className="cursor-pointer"
                  >
                    Cancel
                  </Button>
                </Dialog.DialogClose>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="cursor-pointer"
                  onClick={async () => {
                    setIsSaving(true);
                    try {
                      const result = await resetPasswordAction({
                        targetId: userId,
                      });

                      if (result.success) {
                        setTempPassword(result.tempPassword);
                        setPasswordDialogState("password");
                      } else {
                        toast.error(result.message);
                      }
                    } catch {
                      toast.error(
                        "An unexpected error occurred, please try again later",
                      );
                    } finally {
                      setIsSaving(false);
                    }
                  }}
                >
                  {isSaving ? (
                    <>
                      <Spinner />
                      <span>Resetting...</span>
                    </>
                  ) : (
                    "Reset"
                  )}
                </Button>
              </>
            ) : (
              <TimedConfirmButton
                label="Close"
                onConfirm={() => {
                  setPasswordDialogOpen(false);
                  router.refresh();
                }}
              />
            )}
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
      <Dialog.Dialog
        open={codeDialogOpen}
        onOpenChange={(open) => {
          if (isSaving || recoveryCode) {
            return;
          }
          setCodeDialogOpen(open);
        }}
      >
        <Dialog.DialogContent
          showCloseButton={!recoveryCode}
          onCloseAutoFocus={() => setRecoveryCode(null)}
        >
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>
              {recoveryCode
                ? "Code reset successfully"
                : `Reset ${name}'s recovery code`}
            </Dialog.DialogTitle>
          </Dialog.DialogHeader>
          <Dialog.DialogDescription>
            {recoveryCode
              ? `Give this code to ${name}. It won't be shown again.`
              : `${name}'s current code will stop working and they'll be logged out of every device. They'll need the new code to get back in.`}
          </Dialog.DialogDescription>
          {!recoveryCode && (
            <HelpLink
              label="How recovery code resets work"
              path="/accounts/recovery-codes/#resetting-a-guests-code"
              className="w-fit"
            />
          )}
          {recoveryCode && <RecoveryCodeBox recoveryCode={recoveryCode} />}
          <Dialog.DialogFooter>
            {recoveryCode ? (
              <RecoveryCodeActions
                recoveryCode={recoveryCode}
                name={name}
                label="I've passed it on"
                onDone={() => setCodeDialogOpen(false)}
              />
            ) : (
              <>
                <Dialog.DialogClose asChild>
                  <Button
                    variant="outline"
                    disabled={isSaving}
                    className="cursor-pointer"
                  >
                    Cancel
                  </Button>
                </Dialog.DialogClose>
                <Button
                  type="submit"
                  onClick={async () => {
                    setIsSaving(true);
                    try {
                      const result = await resetRecoveryCodeAction({
                        targetId: userId,
                      });
                      if (result.success) {
                        setRecoveryCode(result.recoveryCode);
                      } else {
                        toast.error(result.message);
                      }
                    } catch {
                      toast.error(
                        "An unexpected error occurred, please try again later",
                      );
                    } finally {
                      setIsSaving(false);
                    }
                  }}
                  disabled={isSaving}
                  className="cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Spinner /> <span>Resetting...</span>
                    </>
                  ) : (
                    "Reset recovery code"
                  )}
                </Button>
              </>
            )}
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
      <Dialog.Dialog open={banDialogOpen} onOpenChange={setBanDialogOpen}>
        <Dialog.DialogContent>
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>
              {banned ? "Unban" : "Ban"} {name}
            </Dialog.DialogTitle>
          </Dialog.DialogHeader>
          <Dialog.DialogDescription>
            {!banned && `If you ban ${name}, it will not expire.`} Are you sure
            you want to {banned ? `unban ${name}` : "ban them"}?
          </Dialog.DialogDescription>
          {!banned && (
            <>
              <Label htmlFor="ban-reason">Why are you banning {name}?</Label>
              <Input
                type="text"
                id="ban-reason"
                name="ban-reason"
                placeholder="Ban reason..."
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
              />
            </>
          )}
          <Dialog.DialogFooter>
            <Dialog.DialogClose asChild>
              <Button
                variant="outline"
                disabled={isSaving}
                className="cursor-pointer"
              >
                Cancel
              </Button>
            </Dialog.DialogClose>
            <Button
              type="submit"
              variant={banned ? "default" : "destructive"}
              disabled={isSaving}
              className="cursor-pointer"
              onClick={async () => {
                setIsSaving(true);
                try {
                  const { success, message } = banned
                    ? await unbanUserAction({ targetId: userId })
                    : await banUserAction({
                        targetId: userId,
                        reason: banReason,
                      });
                  if (success) {
                    toast.success(message);
                    setBanDialogOpen(false);
                    router.refresh();
                  } else {
                    toast.error(message);
                  }
                } catch {
                  toast.error(
                    "An unexpected error occurred, please try again later",
                  );
                } finally {
                  setIsSaving(false);
                }
              }}
            >
              {isSaving ? (
                <>
                  <Spinner />
                  <span>{banned ? "Unbanning..." : "Banning..."}</span>
                </>
              ) : banned ? (
                "Unban"
              ) : (
                "Ban"
              )}
            </Button>
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
      <Dialog.Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <Dialog.DialogContent>
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>Delete {name}</Dialog.DialogTitle>
          </Dialog.DialogHeader>
          <Dialog.DialogDescription>
            Are you sure you want to delete {name}? This cannot be undone.
          </Dialog.DialogDescription>
          <Dialog.DialogFooter>
            <Dialog.DialogClose asChild>
              <Button
                variant="outline"
                disabled={isSaving}
                className="cursor-pointer"
              >
                Cancel
              </Button>
            </Dialog.DialogClose>
            <Button
              type="submit"
              variant="destructive"
              onClick={async () => {
                setIsSaving(true);
                try {
                  const { success, message } = await deleteUserAction({
                    targetId: userId,
                  });
                  if (success) {
                    toast.success(message);
                    setDeleteDialogOpen(false);
                    router.refresh();
                  } else {
                    toast.error(message);
                  }
                } catch {
                  toast.error(
                    "An unexpected error occurred, please try again later",
                  );
                } finally {
                  setIsSaving(false);
                }
              }}
              disabled={isSaving}
              className="cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Spinner />
                  <span>Deleting...</span>
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
    </>
  );
}
