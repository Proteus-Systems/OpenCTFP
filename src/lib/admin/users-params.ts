import { z } from "zod";

export type SearchParams = {
  q?: string | string[];
  page?: string | string[];
};

export const PAGE_SIZE = 25;

export const usersParamsSchema = z.object({
  q: z
    .string("must be a valid search string")
    .trim()
    .max(100, "is too long")
    .catch(""),
  page: z.coerce
    .number("must be a valid page number")
    .int("must be a valid page number")
    .min(1, "must be a valid page number")
    .max(100, "must be a valid page number")
    .catch(1),
});

export function parseUsersParams(searchParams: SearchParams) {
  return usersParamsSchema.parse(searchParams);
}
