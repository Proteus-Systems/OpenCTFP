"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { reassignEventAction } from "@/app/organise/[eventId]/actions";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import * as Select from "@/components/ui/select";

export function ChangeOrganiserDialog({
  eventId,
  name,
  currentOrganiser,
  options,
  open,
  onOpenChange,
}: {
  eventId: string;
  name: string;
  currentOrganiser: string;
  options: {
    id: string;
    name: string;
    email: string;
    role: string | null;
  }[];
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const router = useRouter();

  const [pending, setPending] = useState(false);
  const [organiserId, setOrganiserId] = useState("");

  const owners = options.filter((user) => user.role === "owner");
  const organisers = options.filter((user) => user.role === "organiser");

  async function handleSubmit() {
    setPending(true);
    try {
      const result = await reassignEventAction({ eventId, organiserId });
      if (result.success) {
        toast.success(result.message);
        setOrganiserId("");
        onOpenChange(false);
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
    <Dialog.Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.DialogContent>
        <Dialog.DialogHeader>
          <Dialog.DialogTitle>Change who runs {name}</Dialog.DialogTitle>
          <Dialog.DialogDescription>
            {currentOrganiser} runs this event at the moment. They&apos;ll lose
            access to it unless they&apos;re an owner.
          </Dialog.DialogDescription>
        </Dialog.DialogHeader>
        <Label htmlFor="organiser-id">New organiser</Label>
        <Select.Select value={organiserId} onValueChange={setOrganiserId}>
          <Select.SelectTrigger
            className="w-full min-w-0 cursor-pointer"
            id="organiser-id"
          >
            <Select.SelectValue placeholder="Choose someone" />
          </Select.SelectTrigger>
          <Select.SelectContent>
            {organisers.length > 0 && (
              <Select.SelectGroup>
                <Select.SelectLabel>Organisers</Select.SelectLabel>
                {organisers.map((organiser) => (
                  <Select.SelectItem
                    key={organiser.id}
                    className="cursor-pointer"
                    value={organiser.id}
                  >
                    {organiser.name}{" "}
                    <span className="text-muted-foreground">
                      {organiser.email}
                    </span>
                  </Select.SelectItem>
                ))}
              </Select.SelectGroup>
            )}
            {owners.length > 0 && (
              <Select.SelectGroup>
                <Select.SelectLabel>Owners</Select.SelectLabel>
                {owners.map((owner) => (
                  <Select.SelectItem
                    key={owner.id}
                    className="cursor-pointer"
                    value={owner.id}
                  >
                    {owner.name}{" "}
                    <span className="text-muted-foreground">{owner.email}</span>
                  </Select.SelectItem>
                ))}
              </Select.SelectGroup>
            )}
          </Select.SelectContent>
        </Select.Select>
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
            disabled={pending || !organiserId}
            onClick={handleSubmit}
          >
            {pending ? "Moving..." : "Move event"}
          </Button>
        </Dialog.DialogFooter>
      </Dialog.DialogContent>
    </Dialog.Dialog>
  );
}
