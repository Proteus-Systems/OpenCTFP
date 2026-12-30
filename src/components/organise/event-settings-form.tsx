"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { updateEventAction } from "@/app/organise/[eventId]/settings/actions";
import { SettingsSection } from "@/components/settings-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useIsBrowser } from "@/hooks/use-is-browser";
import type { EventSettings } from "@/lib/events/event-schema";

export function EventSettingsForm({
  eventId,
  settings,
}: {
  eventId: string;
  settings: EventSettings;
}) {
  const isBrowser = useIsBrowser();

  if (!isBrowser) {
    return <Skeleton className="h-80 w-full" />;
  }

  return <SettingsFields eventId={eventId} settings={settings} />;
}

function SettingsFields({
  eventId,
  settings,
}: {
  eventId: string;
  settings: EventSettings;
}) {
  const router = useRouter();

  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(settings.name);
  const [description, setDescription] = useState(settings.description);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setError("");
    setPending(true);

    try {
      const result = await updateEventAction({
        eventId,
        settings: {
          ...settings,
          name,
          description,
        },
      });

      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        setError(result.message);
      }
    } catch {
      setError("An unexpected error occurred, please try again later");
    } finally {
      setPending(false);
    }
  }
  return (
    <form onSubmit={handleSubmit} className="mt-4">
      <SettingsSection title="Details" className="max-w-2xl">
        <div className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              type="text"
              name="name"
              id="name"
              maxLength={100}
              onChange={(e) => {
                setName(e.target.value);
              }}
              value={name}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              name="description"
              id="description"
              onChange={(e) => {
                setDescription(e.target.value);
              }}
              value={description}
              className="min-h-40"
            />
          </div>
        </div>
      </SettingsSection>
      <div className="flex flex-col items-end gap-3 border-t pt-6">
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={pending} className="cursor-pointer">
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
