import z from "zod";

export const credentialsSchema = z.object({
  email: z
    .string("Invalid email")
    .trim()
    .toLowerCase()
    .pipe(z.email("Invalid email")),
  password: z
    .string("Invalid password")
    .min(8, "Password too short")
    .max(128, "Password too long"),
});
