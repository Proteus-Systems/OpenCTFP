"use client";

import {
  ArrowUpCircle,
  CalendarCog,
  KeyRound,
  LogOut,
  Shield,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import {
  RecoveryCodeActions,
  RecoveryCodeBox,
} from "@/components/auth/recovery-code-display";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";
import * as Dropdown from "@/components/ui/dropdown-menu";
import { regenerateRecoveryCodeAction } from "@/lib/actions/recovery-code";
import { signOut } from "@/lib/auth-client";
import { hasRole } from "@/lib/roles";

export function UserDropdown({
  name,
  email,
  role,
  isAnonymous,
  userInitials,
}: {
  name: string;
  email: string;
  role: string | null | undefined;
  isAnonymous: boolean | null | undefined;
  userInitials: string;
}) {
  const router = useRouter();

  const [logoutPending, setLogoutPending] = useState(false);

  const [regenPending, setRegenPending] = useState(false);
  const [newCode, setNewCode] = useState<null | string>(null);

  const [dialogState, setDialogState] = useState<
    null | "logout" | "regenerate"
  >(null);

  async function regenerateCode() {
    setRegenPending(true);
    try {
      const result = await regenerateRecoveryCodeAction();

      if (!result.success) {
        toast.error(result.message);
      } else {
        setNewCode(result.recoveryCode);
      }
    } catch {
      toast.error("An unexpected error occurred, please try again later");
    } finally {
      setRegenPending(false);
    }
  }

  async function logOut() {
    setLogoutPending(true);
    await signOut(
      {},
      {
        onError: () => {
          setLogoutPending(false);
          setDialogState(null);
          toast.error("Log out failed, please try again later");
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
          {!isAnonymous && (
            <Dropdown.DropdownMenuItem className="cursor-pointer" asChild>
              <Link href="/account">
                <UserRound />
                Account settings
              </Link>
            </Dropdown.DropdownMenuItem>
          )}
          {hasRole(role, "organiser") && (
            <Dropdown.DropdownMenuItem className="cursor-pointer" asChild>
              <Link href="/organise">
                <CalendarCog />
                Organise events
              </Link>
            </Dropdown.DropdownMenuItem>
          )}
          {hasRole(role, "owner") && (
            <Dropdown.DropdownMenuItem className="cursor-pointer" asChild>
              <Link href="/admin">
                <Shield />
                Admin
              </Link>
            </Dropdown.DropdownMenuItem>
          )}
          {isAnonymous && (
            <>
              <Dropdown.DropdownMenuItem
                className="cursor-pointer items-start"
                asChild
              >
                <Link href="/upgrade">
                  <ArrowUpCircle className="mt-0.5" />
                  <div className="flex flex-col">
                    <span>Upgrade account</span>
                    <span className="text-xs text-muted-foreground">
                      Join the global leaderboard
                    </span>
                  </div>
                </Link>
              </Dropdown.DropdownMenuItem>
              <Dropdown.DropdownMenuItem
                disabled={regenPending}
                onSelect={() => {
                  setNewCode(null);
                  setDialogState("regenerate");
                }}
                className="cursor-pointer"
              >
                <KeyRound />
                New recovery code
              </Dropdown.DropdownMenuItem>
            </>
          )}
          <Dropdown.DropdownMenuSeparator />
          <Dropdown.DropdownMenuItem
            variant="destructive"
            disabled={logoutPending}
            onSelect={() => {
              if (isAnonymous) {
                setDialogState("logout");
              } else {
                logOut();
              }
            }}
            className="cursor-pointer"
          >
            <LogOut />
            {logoutPending ? "Logging out..." : "Log out"}
          </Dropdown.DropdownMenuItem>
        </Dropdown.DropdownMenuContent>
      </Dropdown.DropdownMenu>
      <Dialog.Dialog
        open={dialogState === "regenerate"}
        onOpenChange={(open) => {
          if (!regenPending && !newCode) {
            setDialogState(open ? "regenerate" : null);
          }
        }}
      >
        <Dialog.DialogContent showCloseButton={false}>
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>
              {newCode
                ? "Your new recovery code"
                : "Create a new recovery code?"}
            </Dialog.DialogTitle>
            <Dialog.DialogDescription>
              {newCode
                ? "This code will allow you to recover your progress on another device or after clearing your browser data; it will not be shown again"
                : "Your current code will stop working straight away, and any other devices signed in to this account will be logged out"}
            </Dialog.DialogDescription>
          </Dialog.DialogHeader>
          {newCode && <RecoveryCodeBox recoveryCode={newCode} />}
          <Dialog.DialogFooter className={newCode ? "sm:flex-col" : undefined}>
            {newCode ? (
              <RecoveryCodeActions
                recoveryCode={newCode}
                name={name}
                onDone={() => {
                  setDialogState(null);
                }}
              />
            ) : (
              <>
                <Dialog.DialogClose asChild>
                  <Button
                    variant="outline"
                    disabled={regenPending}
                    className="cursor-pointer"
                  >
                    Cancel
                  </Button>
                </Dialog.DialogClose>
                <Button
                  variant="destructive"
                  onClick={regenerateCode}
                  disabled={regenPending}
                  className="cursor-pointer"
                >
                  {regenPending ? "Creating..." : "Create code"}
                </Button>
              </>
            )}
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
      <Dialog.Dialog
        open={dialogState === "logout"}
        onOpenChange={(open) => {
          if (!logoutPending) {
            setDialogState(open ? "logout" : null);
          }
        }}
      >
        <Dialog.DialogContent>
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>
              Are you sure you want to log out?
            </Dialog.DialogTitle>
            <Dialog.DialogDescription>
              You&apos;ll need your recovery code to get back into this guest
              account. If you haven&apos;t saved it, create a new one or upgrade
              your account first
            </Dialog.DialogDescription>
          </Dialog.DialogHeader>
          <Dialog.DialogFooter>
            <Dialog.DialogClose asChild>
              <Button
                variant="outline"
                disabled={logoutPending}
                className="cursor-pointer"
              >
                Cancel
              </Button>
            </Dialog.DialogClose>
            <Button
              variant="destructive"
              onClick={logOut}
              disabled={logoutPending}
              className="cursor-pointer"
            >
              {logoutPending ? "Logging out..." : "Log out"}
            </Button>
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
    </>
  );
}
