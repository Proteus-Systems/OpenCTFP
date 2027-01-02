"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { publishEventAction } from "@/app/organise/[eventId]/actions";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";
import type { EventSettings } from "@/lib/events/event-schema";

export function PublishEventButton({
  eventId,
  joinMode,
  disabled,
}: {
  eventId: string;
  joinMode: EventSettings["joinMode"];
  disabled: boolean;
}) {
  const router = useRouter();

  const [pending, setPending] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  async function publishEvent() {
    setPending(true);

    try {
      const result = await publishEventAction({ eventId });

      if (result.success) {
        setDialogOpen(false);
        toast.success(result.message);
        router.refresh();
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
      <Button
        className="cursor-pointer"
        disabled={disabled}
        onClick={() => setDialogOpen(true)}
      >
        Publish event
      </Button>
      <Dialog.Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <Dialog.DialogContent>
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>Publish this event?</Dialog.DialogTitle>
            <Dialog.DialogDescription>
              {joinMode === "PUBLIC"
                ? "It will be listed on the events page, and anyone will be able to join."
                : "Anyone with the join code will be able to join."}
            </Dialog.DialogDescription>
          </Dialog.DialogHeader>
          <Dialog.DialogFooter>
            <Dialog.DialogClose asChild>
              <Button className="cursor-pointer" variant="secondary">
                Cancel
              </Button>
            </Dialog.DialogClose>
            <Button
              className="cursor-pointer"
              disabled={pending}
              onClick={publishEvent}
            >
              {pending ? "Publishing..." : "Publish"}
            </Button>
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
    </>
  );
}
