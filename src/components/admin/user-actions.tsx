"use client";
import {
  banUserAction,
  changeRoleAction,
  deleteUserAction,
  unbanUserAction,
} from "@/app/admin/users/actions";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";
import * as Dropdown from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as RadioGroup from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { type Role, ROLES } from "@/lib/roles";
import { MoreHorizontalIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function UserActions({
  name,
  userId,
  role,
  banned,
}: {
  name: string;
  userId: string;
  role: Role;
  banned: boolean | null;
}) {
  const router = useRouter();

  const [isSaving, setIsSaving] = useState(false);

  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role>(role);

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
          <Dropdown.DropdownMenuItem
            onSelect={() => {
              setSelectedRole(role);
              setRoleDialogOpen(true);
            }}
            className="cursor-pointer"
          >
            Change Role
          </Dropdown.DropdownMenuItem>
          <Dropdown.DropdownMenuItem
            onSelect={() => {
              setBanReason("");
              setBanDialogOpen(true);
            }}
            className="cursor-pointer text-destructive"
          >
            {banned ? "Unban" : "Ban"}
          </Dropdown.DropdownMenuItem>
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
                  <Spinner />{" "}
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
                  <Spinner /> <span>Deleting...</span>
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
