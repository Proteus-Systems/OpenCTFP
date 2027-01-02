"use client";

import { MoreHorizontalIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import {
  archiveEventAction,
  deleteEventAction,
  duplicateEventAction,
  restoreEventAction,
  unpublishEventAction,
} from "@/app/organise/[eventId]/actions";
import { ChangeOrganiserDialog } from "@/components/organise/change-organiser-dialog";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";
import * as Dropdown from "@/components/ui/dropdown-menu";

export function EventActions({
  eventId,
  name,
  backHref,
  canDelete,
  canArchive,
  canRestore,
  canUnpublish,
  organiserOptions = [],
  currentOrganiser,
}: {
  eventId: string;
  name: string;
  backHref?: string;
  canDelete: boolean;
  canArchive: boolean;
  canRestore: boolean;
  canUnpublish: boolean;
  organiserOptions?: {
    id: string;
    name: string;
    email: string;
    role: string | null;
  }[];
  currentOrganiser?: string;
}) {
  const router = useRouter();

  const [pending, setPending] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const [changeOrganiserDialogOpen, setChangeOrganiserDialogOpen] =
    useState(false);

  async function runAction(
    callAction: ({ eventId }: { eventId: string }) => Promise<{
      success: boolean;
      message: string;
      eventId?: string;
    }>,
    callback: (newEventId?: string) => void,
  ) {
    setPending(true);
    try {
      const result = await callAction({ eventId });
      if (result.success) {
        toast.success(result.message);
        callback(result.eventId);
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("An unexpected error occurred, please try again later");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Dropdown.DropdownMenu>
        <Dropdown.DropdownMenuTrigger asChild>
          <Button className="size-8 cursor-pointer" size="icon" variant="ghost">
            <MoreHorizontalIcon />
            <span className="sr-only">Actions for {name}</span>
          </Button>
        </Dropdown.DropdownMenuTrigger>
        <Dropdown.DropdownMenuContent align="end" className="min-w-48">
          <Dropdown.DropdownMenuItem
            className="cursor-pointer"
            disabled={pending}
            onSelect={() => {
              runAction(duplicateEventAction, (newEventId?: string) => {
                if (newEventId) {
                  router.push(`/organise/${newEventId}`);
                }
              });
            }}
          >
            Duplicate event
          </Dropdown.DropdownMenuItem>
          {currentOrganiser && organiserOptions.length > 0 && (
            <Dropdown.DropdownMenuItem
              className="cursor-pointer"
              onSelect={() => {
                setChangeOrganiserDialogOpen(true);
              }}
            >
              Change organiser
            </Dropdown.DropdownMenuItem>
          )}
          {canDelete && (
            <Dropdown.DropdownMenuItem
              className="cursor-pointer"
              variant="destructive"
              onSelect={() => {
                setDeleteDialogOpen(true);
              }}
            >
              Delete event
            </Dropdown.DropdownMenuItem>
          )}
          {canUnpublish && (
            <Dropdown.DropdownMenuItem
              className="cursor-pointer"
              disabled={pending}
              onSelect={() => {
                runAction(unpublishEventAction, () => {
                  router.refresh();
                });
              }}
            >
              Move back to draft
            </Dropdown.DropdownMenuItem>
          )}
          {canArchive && (
            <Dropdown.DropdownMenuItem
              className="cursor-pointer"
              onSelect={() => {
                setArchiveDialogOpen(true);
              }}
            >
              Archive event
            </Dropdown.DropdownMenuItem>
          )}
          {canRestore && (
            <Dropdown.DropdownMenuItem
              className="cursor-pointer"
              disabled={pending}
              onSelect={() => {
                runAction(restoreEventAction, () => {
                  router.refresh();
                });
              }}
            >
              Restore event
            </Dropdown.DropdownMenuItem>
          )}
        </Dropdown.DropdownMenuContent>
      </Dropdown.DropdownMenu>
      <Dialog.Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <Dialog.DialogContent>
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>Delete {name}?</Dialog.DialogTitle>
            <Dialog.DialogDescription>
              This can&apos;t be undone
            </Dialog.DialogDescription>
          </Dialog.DialogHeader>
          <Dialog.DialogFooter>
            <Dialog.DialogClose asChild>
              <Button
                className="cursor-pointer"
                disabled={pending}
                variant="outline"
              >
                Cancel
              </Button>
            </Dialog.DialogClose>
            <Button
              className="cursor-pointer"
              disabled={pending}
              variant="destructive"
              onClick={() =>
                runAction(deleteEventAction, () => {
                  setDeleteDialogOpen(false);
                  if (backHref) {
                    router.push(backHref);
                  } else {
                    router.refresh();
                  }
                })
              }
            >
              {pending ? "Deleting..." : "Delete"}
            </Button>
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
      <Dialog.Dialog
        open={archiveDialogOpen}
        onOpenChange={setArchiveDialogOpen}
      >
        <Dialog.DialogContent>
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>Archive {name}?</Dialog.DialogTitle>
            <Dialog.DialogDescription>
              It will move to your archived events. Nothing is deleted, and you
              can restore it later.
            </Dialog.DialogDescription>
          </Dialog.DialogHeader>
          <Dialog.DialogFooter>
            <Dialog.DialogClose asChild>
              <Button
                className="cursor-pointer"
                disabled={pending}
                variant="outline"
              >
                Cancel
              </Button>
            </Dialog.DialogClose>
            <Button
              className="cursor-pointer"
              disabled={pending}
              onClick={() =>
                runAction(archiveEventAction, () => {
                  setArchiveDialogOpen(false);
                  router.refresh();
                })
              }
            >
              {pending ? "Archiving..." : "Archive"}
            </Button>
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
      {currentOrganiser && organiserOptions.length > 0 && (
        <ChangeOrganiserDialog
          currentOrganiser={currentOrganiser}
          eventId={eventId}
          name={name}
          open={changeOrganiserDialogOpen}
          options={organiserOptions}
          onOpenChange={setChangeOrganiserDialogOpen}
        />
      )}
    </>
  );
}
