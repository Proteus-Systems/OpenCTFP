"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { updateEventAction } from "@/app/organise/[eventId]/settings/actions";
import { DateTimeInput } from "@/components/date-time-input";
import { SettingsSection } from "@/components/settings-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useIsBrowser } from "@/hooks/use-is-browser";
import type { EventSettings } from "@/lib/events/event-schema";
import { toDateTimeInput } from "@/lib/utils";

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

  const { schedule } = settings;

  const [scheduleType, setScheduleType] = useState<
    EventSettings["schedule"]["type"]
  >(schedule.type);

  const [startsAt, setStartsAt] = useState(
    schedule.type === "fixed" ? toDateTimeInput(schedule.startsAt) : "",
  );
  const [endsAt, setEndsAt] = useState(
    schedule.type === "fixed" ? toDateTimeInput(schedule.endsAt) : "",
  );
  const [durationMinutes, setDurationMinutes] = useState(
    schedule.type === "manual" ? String(schedule.durationMinutes) : "",
  );

  function buildSchedule(): EventSettings["schedule"] {
    if (scheduleType === "fixed") {
      return {
        type: "fixed",
        startsAt: new Date(startsAt),
        endsAt: new Date(endsAt),
      };
    }
    if (scheduleType === "manual") {
      return {
        type: "manual",
        durationMinutes: Number(durationMinutes),
      };
    }
    return { type: "none" };
  }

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
          schedule: buildSchedule(),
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
      <SettingsSection
        title="Schedule"
        description="When your event runs, in your own time zone"
      >
        <RadioGroup
          value={scheduleType}
          onValueChange={(value) =>
            setScheduleType(value as EventSettings["schedule"]["type"])
          }
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="none" id="schedule-none" />
            <Label htmlFor="schedule-none">Not scheduled yet</Label>
          </div>

          <div className="flex items-center gap-2">
            <RadioGroupItem value="manual" id="schedule-manual" />
            <Label htmlFor="schedule-manual">Manual start</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="fixed" id="schedule-fixed" />
            <Label htmlFor="schedule-fixed">Set start and end</Label>
          </div>
        </RadioGroup>
        {scheduleType === "fixed" && (
          <div className="mt-6 flex flex-col gap-4">
            <div className="grid gap-2">
              <Label htmlFor="starts-at">Start time</Label>
              <DateTimeInput
                id="starts-at"
                label="Start"
                value={startsAt}
                onChange={setStartsAt}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ends-at">End time</Label>
              <DateTimeInput
                id="ends-at"
                label="End"
                value={endsAt}
                onChange={setEndsAt}
              />
            </div>
          </div>
        )}
        {scheduleType === "manual" && (
          <div className="mt-6 grid gap-2">
            <Label htmlFor="duration">Duration (in minutes)</Label>
            <Input
              type="number"
              id="duration"
              min={5}
              max={10_080}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              required
            />
          </div>
        )}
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
