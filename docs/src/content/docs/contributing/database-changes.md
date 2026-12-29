---
title: Database changes
description: Change the OpenCTFP database schema safely with Prisma migrations.
sidebar:
  order: 5
---

OpenCTFP uses [Prisma](https://www.prisma.io/docs) with PostgreSQL, and every schema change needs a migration. To get a development database running, check out [Development setup](/contributing/development-setup/).

## Make a change

1. **Edit `prisma/schema.prisma`**: make the changes to the schema of the database.
2. **Run `pnpm db:format`**: format the newly edited schema to ensure it fits Prisma's expected formatting.
3. **Run `pnpm db:migrate --name <what-changed>`**: create the new migration and apply it.
4. **Run `pnpm db:generate`**: update Prisma's generated client. Prisma doesn't do this after a migration, so if types look out of date, run it and restart `pnpm dev`.
5. **Commit the schema and migration together**.

## Check the migration

Read the generated SQL in `prisma/migrations` before committing. Look for anything that drops or rewrites data.

## Rules

- **Never edit a migration that's been merged.** Create a new one instead.
- **New columns need a default or must be nullable.** Existing rows won't have a value.
- **Dates use `@db.Timestamptz(3)`.** This way, they always mean the same moment, whatever time zone the server is in.

:::caution

Migrations run by themselves when a self-hoster updates OpenCTFP, so they have to work on a database with real data in it.

:::

## Useful commands

- **`pnpm db:studio`**: open Prisma Studio to browse and edit the data.
- **`pnpm db:reset`**: delete everything in the database and start from scratch.
