import { getSchedule } from "@/lib/events/get-schedule-columns";

export type PublishCheck = { label: string; done: boolean; required: boolean };

export function getPublishChecks({
  startsAt,
  endsAt,
  durationMinutes,
  description,
  challengeCount,
  now,
}: {
  startsAt: Date | null;
  endsAt: Date | null;
  durationMinutes: number | null;
  description: string;
  challengeCount: number;
  now: Date;
}): PublishCheck[] {
  const schedule = getSchedule({ startsAt, endsAt, durationMinutes });
  return [
    { label: "Set a schedule", done: schedule.type !== "none", required: true },
    ...(schedule.type === "fixed"
      ? [
          {
            label: "Choose a start time in the future",
            done: schedule.startsAt > now,
            required: true,
          },
        ]
      : []),
    { label: "Write a description", done: description !== "", required: false },
    { label: "Add a challenge", done: challengeCount > 0, required: false },
  ];
}

export function canPublish(checks: PublishCheck[]): boolean {
  return checks.every((check) => check.done || !check.required);
}
