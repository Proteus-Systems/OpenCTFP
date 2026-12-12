"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";
import * as Dropdown from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/auth-client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function UserDropdown({
  name,
  email,
  isAnonymous,
  userInitials,
}: {
  name: string;
  email: string;
  isAnonymous: boolean | null | undefined;
  userInitials: string;
}) {
  const router = useRouter();

  const [pending, setPending] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  async function logOut() {
    setPending(true);
    await signOut(
      {},
      {
        onError: () => {
          setPending(false);
          setDialogOpen(false);
          toast.error("Log out failed, please try again later.");
        },
        onSuccess: () => {
          toast(`Sad to see you go, ${name}`);
          router.push("/");
          router.refresh();
        },
      },
    );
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
            <p className="text-base font-medium text-foreground">{name}</p>
            {isAnonymous ? (
              <Badge variant="secondary" className="font-mono uppercase">
                Guest account
              </Badge>
            ) : (
              <p className="truncate font-mono text-xs text-muted-foreground">
                {email}
              </p>
            )}
          </Dropdown.DropdownMenuLabel>
          <Dropdown.DropdownMenuSeparator />
          <Dropdown.DropdownMenuItem
            variant="destructive"
            disabled={pending}
            onSelect={() => {
              if (isAnonymous) {
                setDialogOpen(true);
              } else {
                logOut();
              }
            }}
            className="cursor-pointer"
          >
            <LogOut />
            {pending ? "Logging out..." : "Log out"}
          </Dropdown.DropdownMenuItem>
        </Dropdown.DropdownMenuContent>
      </Dropdown.DropdownMenu>
      <Dialog.Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!pending) {
            setDialogOpen(open);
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
            If you log out of a guest account your progress will be permanently
            lost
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
            <Button
              variant="destructive"
              onClick={logOut}
              disabled={pending}
              className="cursor-pointer"
            >
              {pending ? "Logging out..." : "Log out"}
            </Button>
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
    </>
  );
}
