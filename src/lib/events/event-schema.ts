import z from "zod";

export const eventNameSchema = z
  .string("Invalid event name.")
  .trim()
  .min(1, "Event name is required.")
  .max(100, "Event name is too long.");
