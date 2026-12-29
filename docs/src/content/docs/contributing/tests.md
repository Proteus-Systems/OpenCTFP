---
title: Tests
description: Run the OpenCTFP tests and learn what to test, where tests go and how to write a good one.
sidebar:
  order: 4
---

OpenCTFP uses [Vitest](https://vitest.dev/) for all of its tests. `pnpm check` and CI both run them.

## Run the tests

- `pnpm test` runs the test suite once.
- `pnpm test:watch` re-runs tests as you make edits to files.

:::note

You do not need a database or `.env` file to run tests.

:::

## Where tests go

Tests go in `src/lib/tests`. Name the file `<name>.test.ts`, where `<name>` is the function or file you're testing. If a file has several functions, like `utils.ts`, give each one its own test file.

## What to test

All plain functions should be tested thoroughly with normal values, edge cases and invalid inputs. Examples of these are password expiry, roles and rate limits. Pages and server actions are tested by hand in the browser.

:::tip

Any files that import `"server-only"` cannot be tested by Vitest directly. Move any logic to its own plain file and import it from there.

:::

## Write a test

This example follows [`is-password-expired.test.ts`](https://github.com/Proteus-Systems/OpenCTFP/blob/main/src/lib/tests/is-password-expired.test.ts).

```typescript title="src/lib/tests/is-password-expired.test.ts"
describe("Test isPasswordExpired", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-07T12:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test.each([null, undefined])("Check %s returns true", (input) => {
    expect(isPasswordExpired(input)).toBe(true);
  });

  test("Check current time returns true", () => {
    expect(isPasswordExpired(new Date("2026-12-07T12:00:00.000Z"))).toBe(true);
  });
  // ...
});
```

1. The test's `describe` says the name of the function it is testing.
2. Test names say what **should happen**, such as `Check current time returns true`.
3. Use `test.each` for multiple inputs on the same test. Put `%s` in the test name to show which input is being tested.
4. It tests either side of the limit. Here: 1ms before, exactly on it, and 1ms after (the full file has all three).
5. Test using fake timers when the code depends on the current time, and switch back to real ones afterwards.

## Prove it can fail

1. Break the code on purpose.
2. Check the right test fails.
3. Put it back **before** committing your work.

## Adding an environment variable

Any new setting in `src/lib/config-schema.ts` will cause tests to fail until added to the [environment variables reference](/reference/environment-variables/). This test exists to stop the documentation from falling behind the codebase.
