"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { updateEventAction } from "@/app/organise/[eventId]/settings/actions";
import { DateTimeInput } from "@/components/date-time-input";
import { MarkdownEditor } from "@/components/markdown-editor";
import { SettingsSection } from "@/components/settings-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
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

  const [joinMode, setJoinMode] = useState(settings.joinMode);
  const [allowGuests, setAllowGuests] = useState(settings.allowGuests);
  const [maxPlayers, setMaxPlayers] = useState(
    settings.maxPlayers?.toString() ?? "",
  );

  const [hintMode, setHintMode] = useState(settings.hintMode);
  const [freezeMinutes, setFreezeMinutes] = useState(
    settings.freezeMinutes.toString(),
  );
  const [countsTowardsGlobal, setCountsTowardsGlobal] = useState(
    settings.countsTowardsGlobal,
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
          name,
          description,
          schedule: buildSchedule(),
          joinMode,
          allowGuests,
          maxPlayers: maxPlayers === "" ? null : Number(maxPlayers),
          hintMode,
          freezeMinutes: Number(freezeMinutes),
          countsTowardsGlobal,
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
    <form className="mt-4" onSubmit={handleSubmit}>
      <SettingsSection
        className="max-w-2xl"
        description="What players see when they find your event"
        title="Details"
      >
        <div className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              maxLength={100}
              required
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
              }}
            />
          </div>
          <div className="grid gap-2">
            <Label id="description-label">Description</Label>
            <MarkdownEditor
              labelId="description-label"
              value={description}
              onChange={setDescription}
            />
          </div>
        </div>
      </SettingsSection>
      <SettingsSection
        className="max-w-2xl"
        description="When your event runs, in your own time zone"
        title="Schedule"
      >
        <RadioGroup
          value={scheduleType}
          onValueChange={(value) =>
            setScheduleType(value as EventSettings["schedule"]["type"])
          }
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem id="schedule-none" value="none" />
            <Label htmlFor="schedule-none">Not scheduled yet</Label>
          </div>

          <div className="flex items-center gap-2">
            <RadioGroupItem id="schedule-manual" value="manual" />
            <Label htmlFor="schedule-manual">Manual start</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem id="schedule-fixed" value="fixed" />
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
              id="duration"
              max={10_080}
              min={5}
              required
              type="number"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
            />
          </div>
        )}
      </SettingsSection>
      <SettingsSection
        className="max-w-2xl"
        description="Who can take part, and how they get in"
        title="Joining"
      >
        <div className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label id="join-mode-label">Who can join</Label>
            <RadioGroup
              aria-labelledby="join-mode-label"
              value={joinMode}
              onValueChange={(value) =>
                setJoinMode(value as EventSettings["joinMode"])
              }
            >
              <div className="flex items-start gap-2">
                <RadioGroupItem id="join-mode-public" value="PUBLIC" />
                <div className="grid gap-1">
                  <Label htmlFor="join-mode-public">Public</Label>
                  <p className="text-sm text-muted-foreground">
                    Listed on the events page, and anyone can join
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <RadioGroupItem id="join-mode-code" value="CODE" />
                <div className="grid gap-1">
                  <Label htmlFor="join-mode-code">Code only</Label>
                  <p className="text-sm text-muted-foreground">
                    Players need the join code, a link or the QR code
                  </p>
                </div>
              </div>
            </RadioGroup>
            {settings.joinMode === "PUBLIC" && joinMode === "CODE" && (
              <p className="mt-3 text-sm text-muted-foreground">
                Saving this will give the event a new join code. Anyone
                who&apos;s already joined stays in.
              </p>
            )}
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="grid gap-1">
              <Label htmlFor="allow-guests">Allow guests?</Label>
              <p className="text-sm text-muted-foreground">
                People can join with just a name, without making an account
              </p>
            </div>
            <Switch
              checked={allowGuests}
              id="allow-guests"
              onCheckedChange={setAllowGuests}
            />
          </div>
          <div className="grid gap-2">
            <div className="grid gap-1">
              <Label htmlFor="max-players">Maximum players</Label>
              <p className="text-sm text-muted-foreground">
                Leave empty for no limit
              </p>
            </div>
            <Input
              id="max-players"
              max={1_000}
              min={1}
              type="number"
              value={maxPlayers}
              onChange={(e) => {
                setMaxPlayers(e.target.value);
              }}
            />
          </div>
        </div>
      </SettingsSection>
      <SettingsSection
        className="max-w-2xl"
        description="How hints, the leaderboard and points work"
        title="Scoring"
      >
        <div className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label id="hints-label">Hints</Label>
            <RadioGroup
              aria-labelledby="hints-label"
              value={hintMode}
              onValueChange={(value) =>
                setHintMode(value as EventSettings["hintMode"])
              }
            >
              <div className="flex items-start gap-2">
                <RadioGroupItem id="hint-mode-free" value="FREE" />
                <div className="grid gap-1">
                  <Label htmlFor="hint-mode-free">Free</Label>
                  <p className="text-sm text-muted-foreground">
                    Players can open hints without losing points
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <RadioGroupItem id="hint-mode-cost" value="COST" />
                <div className="grid gap-1">
                  <Label htmlFor="hint-mode-cost">Costs points</Label>
                  <p className="text-sm text-muted-foreground">
                    Each hint takes points off the player&apos;s score
                  </p>
                </div>
              </div>
            </RadioGroup>
          </div>
          <div className="grid gap-2">
            <div className="grid gap-1">
              <Label htmlFor="freeze-minutes">
                Leaderboard freeze time (minutes)
              </Label>
              <p className="text-sm text-muted-foreground">
                Hides changes from players for the last few minutes, so the
                final result is a surprise. Use 0 to turn it off
              </p>
            </div>
            <Input
              id="freeze-minutes"
              min={0}
              required
              type="number"
              value={freezeMinutes}
              onChange={(e) => {
                setFreezeMinutes(e.target.value);
              }}
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="grid gap-1">
              <Label htmlFor="counts-towards-global">
                Count towards the global leaderboard
              </Label>
              <p className="text-sm text-muted-foreground">
                Turn this off for practice or test events
              </p>
            </div>
            <Switch
              checked={countsTowardsGlobal}
              id="counts-towards-global"
              onCheckedChange={setCountsTowardsGlobal}
            />
          </div>
        </div>
      </SettingsSection>
      <div className="flex flex-col items-end gap-3 border-t pt-6">
        {error && (
          <p className="text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button className="cursor-pointer" disabled={pending} type="submit">
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
