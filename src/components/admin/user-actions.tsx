"use client";
import { updateRole } from "@/app/admin/users/actions";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";
import * as Dropdown from "@/components/ui/dropdown-menu";
import * as RadioGroup from "@/components/ui/radio-group";
import type { Role } from "@/lib/roles";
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
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role>(role);
  return (
    <Dialog.Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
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
        </Dropdown.DropdownMenuContent>
      </Dropdown.DropdownMenu>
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
          <div className="flex items-center gap-2">
            <RadioGroup.RadioGroupItem
              value="player"
              id="player"
              className="cursor-pointer"
            />
            <label htmlFor="player">Player</label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroup.RadioGroupItem
              value="organiser"
              id="organiser"
              className="cursor-pointer"
            />
            <label htmlFor="organiser">Organiser</label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroup.RadioGroupItem
              value="owner"
              id="owner"
              className="cursor-pointer"
            />
            <label htmlFor="owner">Owner</label>
          </div>
        </RadioGroup.RadioGroup>
        <Dialog.DialogFooter>
          <Dialog.DialogClose asChild>
            <Button variant="outline" className="cursor-pointer">
              Cancel
            </Button>
          </Dialog.DialogClose>
          <Button
            type="submit"
            onClick={async () => {
              const { success, message } = await updateRole({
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
            }}
            className="cursor-pointer"
          >
            Save changes
          </Button>
        </Dialog.DialogFooter>
      </Dialog.DialogContent>
    </Dialog.Dialog>
  );
}
