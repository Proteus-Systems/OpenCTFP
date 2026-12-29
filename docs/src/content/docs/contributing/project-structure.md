---
title: Project structure
description: Find your way around the OpenCTFP codebase and see how a feature fits together.
sidebar:
  order: 2
---

This page covers where things live, so contributors can find the right file quickly. To get the project up and running, check out [Development setup](/contributing/development-setup/).

## Main folders

| Folder name            | Purpose                                                                                                                                                               |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app`              | Pages and routes. Names in brackets, like `(auth)`, don't appear in the URL. A page's server actions go beside it in `actions.ts`                                     |
| `src/components`       | The components that make up the pages. Components are grouped by areas (`account`, `admin`, `auth`), with shared ones at the top level. `ui/` holds shadcn components |
| `src/lib`              | Files containing the logic of the platform, also grouped by area. Tests are in `src/lib/tests`                                                                        |
| `src/hooks`            | Shared custom React hooks                                                                                                                                             |
| `src/generated/prisma` | The generated Prisma client. This isn't in Git and shouldn't be edited by hand                                                                                        |
| `prisma`               | Database schema and migrations                                                                                                                                        |
| `docs`                 | The content of this site                                                                                                                                              |
| `.github`              | CI, releases, issue templates and the Discord sync                                                                                                                    |

## Files in the root

| File name                               | Purpose                                                                            |
| --------------------------------------- | ---------------------------------------------------------------------------------- |
| `.env.example`                          | Every setting. New ones used on the platform also go in `src/lib/config-schema.ts` |
| `docker-compose.dev.yml`                | The local development database                                                     |
| `docker-compose.yml`                    | What self-hosters run to get the platform up and running                           |
| `Dockerfile` and `docker-entrypoint.sh` | Build the Docker image and run migrations on start                                 |
| `prisma.config.ts`                      | Tells Prisma where the schema and migrations are                                   |
| `package.json`                          | The `pnpm` commands                                                                |

## How a feature fits together

This example follows what happens when an owner resets a user's password.

1. **`src/app/admin/users/page.tsx`**: this is the page itself, shown at `/admin/users`.
2. **`src/components/admin/user-actions.tsx`**: the component with the button and popup for resetting a user's password.
3. **`src/app/admin/users/actions.ts`**: the server action, this is triggered by the button in the component and validates the input with a Zod schema.
4. **`src/lib/admin/reset-password.ts`**: a server-only function which takes the validated input, checks permissions and does the work.

:::caution

Permission checks must always be done in a server-only function. Hiding a button doesn't protect anything and `import "server-only"` prevents you from accidentally importing a sensitive function into a client component.

:::

## Where to look first

- **`src/lib/authz.ts`**: checks who's allowed to do what.
- **`src/lib/auth.ts`**: login and session setup.
- **`src/lib/config-schema.ts`**: the settings and their rules.
- **`src/proxy.ts`**: sends everyone to `/setup` until the first owner is created on the platform.
