import { envSchema } from "@/lib/config-schema";

import "server-only";

import { z } from "zod";

const result = envSchema.safeParse(process.env);

if (!result.success) {
  throw new Error(
    "Invalid environment configuration:\n" + z.prettifyError(result.error),
  );
}

export const config = result.data;
