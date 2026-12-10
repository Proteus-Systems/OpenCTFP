"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";
import * as Dropdown from "@/components/ui/dropdown-menu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { User } from "@/lib/auth";
import { signOut } from "@/lib/auth-client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function UserDropdown({
  user,
  userInitials,
}: {
  user: User;
  userInitials: string;
}) {
  const router = useRouter();

  const [pending, setPending] = useState(false);
  const [dialogPending, setDialogPending] = useState(false);

  async function logOut() {
    if (user.isAnonymous && !dialogPending) {
      setDialogPending(true);
      return;
    }
    setPending(true);
    await signOut(
      {},
      {
        onError: () => {
          setPending(false);
          setDialogPending(false);
          toast.error("Log out failed, please try again later.");
        },
        onSuccess: () => {
          if (user.name) {
            toast(`Sad to see you go, ${user.name}`);
          } else {
            toast(`Goodbye.`);
          }
          router.push("/");
          router.refresh();
        },
      },
    );
    setDialogPending(false);
  }
  return (
    <>
      <Dropdown.DropdownMenu>
        <Dropdown.DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="cursor-pointer rounded-full"
          >
            <Avatar>
              <AvatarFallback>{userInitials}</AvatarFallback>
            </Avatar>
          </Button>
        </Dropdown.DropdownMenuTrigger>
        <Dropdown.DropdownMenuContent align="end" className="min-w-56">
          <Dropdown.DropdownMenuLabel className="flex flex-col gap-1">
            <p className="text-base font-medium text-foreground">{user.name}</p>
            {user.isAnonymous ? (
              <Badge variant="secondary" className="font-mono uppercase">
                Guest account
              </Badge>
            ) : (
              <p className="truncate font-mono text-xs text-muted-foreground">
                {user.email}
              </p>
            )}
          </Dropdown.DropdownMenuLabel>
          <Dropdown.DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            disabled={pending}
            onSelect={logOut}
            className="cursor-pointer"
          >
            <LogOut />
            {pending ? "Logging out..." : "Log out"}
          </DropdownMenuItem>
        </Dropdown.DropdownMenuContent>
      </Dropdown.DropdownMenu>
      <Dialog.Dialog
        open={dialogPending}
        onOpenChange={() => {
          if (!pending) {
            setDialogPending((prev) => !prev);
          }
        }}
      >
        <Dialog.DialogContent>
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>
              Are you sure you want to log out?
            </Dialog.DialogTitle>
          </Dialog.DialogHeader>
          <Dialog.DialogDescription>
            If you log out of a guest account, you will not be able to log back
            in
          </Dialog.DialogDescription>
          <Dialog.DialogFooter>
            <Dialog.DialogClose asChild>
              <Button
                variant="outline"
                disabled={pending}
                className="cursor-pointer"
              >
                Cancel
              </Button>
            </Dialog.DialogClose>
            <Button type="submit" onClick={logOut} className="cursor-pointer">
              {pending ? "Logging out..." : "Log out"}
            </Button>
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
    </>
  );
}
