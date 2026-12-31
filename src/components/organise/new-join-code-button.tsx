"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { regenerateJoinCodeAction } from "@/app/organise/[eventId]/actions";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";

export function NewJoinCodeButton({ eventId }: { eventId: string }) {
  const router = useRouter();

  const [pending, setPending] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  async function regenerateCode() {
    setPending(true);

    try {
      const result = await regenerateJoinCodeAction({ eventId });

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
        variant="ghost"
        size="icon"
        title="New join code"
        onClick={() => setDialogOpen(true)}
        className="cursor-pointer"
      >
        <RefreshCw className="size-4" />
        <span className="sr-only">New join code</span>
      </Button>
      <Dialog.Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <Dialog.DialogContent>
          <Dialog.DialogHeader>
            <Dialog.DialogTitle>Get a new join code?</Dialog.DialogTitle>
            <Dialog.DialogDescription>
              The old code, and any links or QR codes using it, will stop
              working. Players who&apos;ve already joined stay in.
            </Dialog.DialogDescription>
          </Dialog.DialogHeader>
          <Dialog.DialogFooter>
            <Dialog.DialogClose asChild>
              <Button variant="secondary" className="cursor-pointer">
                Cancel
              </Button>
            </Dialog.DialogClose>
            <Button
              onClick={regenerateCode}
              disabled={pending}
              className="cursor-pointer"
            >
              {pending ? "Generating..." : "Get a new code"}
            </Button>
          </Dialog.DialogFooter>
        </Dialog.DialogContent>
      </Dialog.Dialog>
    </>
  );
}
