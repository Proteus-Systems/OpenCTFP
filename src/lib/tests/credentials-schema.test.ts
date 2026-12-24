import { describe, expect, test } from "vitest";

import { credentialsSchema } from "@/lib/auth/credentials-schema";

describe("Test credentialsSchema", () => {
  test("Check email gets normalised", () => {
    const result = credentialsSchema.safeParse({
      email: "  Alex@Example.COM  ",
      password: "validpassword",
    });
    expect(result.data?.email).toBe("alex@example.com");
  });

  test("Check invalid email fails", () => {
    const result = credentialsSchema.safeParse({
      email: "invalid email@ something",
      password: "validpassword",
    });
    expect(result.success).toBe(false);
  });

  test.each([
    [7, false],
    [8, true],
    [128, true],
    [129, false],
  ])(`Check password of length %s is %s`, (passLength, resultSuccess) => {
    const result = credentialsSchema.safeParse({
      email: "valid@email.com",
      password: "a".repeat(passLength),
    });
    expect(result.success).toBe(resultSuccess);
  });

  test("Check space around password kept", () => {
    const PASSWORD = "  validpasswordithspaces   ";
    const result = credentialsSchema.safeParse({
      email: "  Alex@Example.COM  ",
      password: PASSWORD,
    });
    expect(result.data?.password).toBe(PASSWORD);
  });
});
