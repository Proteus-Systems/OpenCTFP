import z from "zod";

export const eventNameSchema = z
  .string()
  .trim()
  .min(1, "Event name is required.")
  .max(100, "Event name is too long.");

export const eventScheduleSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("none"),
  }),
  z
    .object({
      type: z.literal("fixed"),
      startsAt: z.date("Choose a start date and time."),
      endsAt: z.date("Choose an end date and time."),
    })
    .refine((data) => data.endsAt > data.startsAt, {
      error: "End time must be after start time.",
      path: ["endsAt"],
    }),
  z.object({
    type: z.literal("manual"),
    durationMinutes: z
      .int()
      .min(5, "The event must be at least 5 minutes long.")
      .max(10_080, "The event can't be longer than 7 days."),
  }),
]);

export const eventSettingsSchema = z
  .object({
    name: eventNameSchema,
    description: z.string().trim().max(10_000, "Description too long."),
    joinMode: z.enum(["PUBLIC", "CODE"]),
    allowGuests: z.boolean(),
    maxPlayers: z
      .int()
      .min(1, "Max players must be at least 1.")
      .max(
        1_000,
        "Max players can't be more than 1,000. Leave it empty for no limit.",
      )
      .nullable(),
    hintMode: z.enum(["FREE", "COST"]),
    freezeMinutes: z.int().min(0, "The freeze can't be less than 0 minutes."),
    countsTowardsGlobal: z.boolean(),
    schedule: eventScheduleSchema,
  })
  .refine(
    (data) => {
      const schedule = data.schedule;

      if (schedule.type === "none") {
        return true;
      }
      let length;
      if (schedule.type === "manual") {
        length = schedule.durationMinutes;
      } else {
        length =
          (schedule.endsAt.getTime() - schedule.startsAt.getTime()) / 60_000;
      }
      return data.freezeMinutes < length;
    },
    {
      error: "The freeze must be shorter than the event.",
      path: ["freezeMinutes"],
    },
  );

export type EventSettings = z.infer<typeof eventSettingsSchema>;
