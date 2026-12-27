---
title: Environment variables
description: Every setting OpenCTFP reads from .env, with its default and an example.
sidebar:
  order: 1
---

This page is for looking up settings in `.env`. To learn what they mean and how to change them, see [Configuration](/self-hosting/configuration/).

In the tables, a dash (-) means there's no default. Settings marked :badge[Planned] aren't used yet, so you can leave them as they are in `.env.example` unless the table says they are required.

## Core

| Name                             | Required | Default       | Example                                                                | What it does                                                                                    |
| -------------------------------- | -------- | ------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `BASE_URL`                       | Yes      | -             | `http://ctf.example.com`                                               | The full address of the platform                                                                |
| `BASE_DOMAIN`                    | Yes      | -             | `ctf.example.net`                                                      | The domain used for instance subdomains, and the platform if `PLATFORM_DOMAIN` isn't set        |
| `PLATFORM_DOMAIN` :badge[v0.2.2] | No       | `BASE_DOMAIN` | `ctf.example.com`                                                      | The domain that the platform is hosted on. Must match `BASE_URL`                                |
| `DATABASE_URL`                   | No       | -             | `postgresql://openctfp:password@localhost:5432/openctfp?schema=public` | Only needed for `pnpm dev`, as Docker Compose sets it for you                                   |
| `NODE_ENV`                       | No       | `development` | `production`                                                           | The environment that the platform is being run in. Set automatically, so don't add it to `.env` |

## Local database

| Name                | Required | Default | Example               | What it does                                                                                                      |
| ------------------- | -------- | ------- | --------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `POSTGRES_USER`     | Yes      | -       | `openctfp`            | The username for the local database                                                                               |
| `POSTGRES_PASSWORD` | Yes      | -       | `<64 hex characters>` | The password for the local database. Use a random hex string, as symbols like `@` or `/` can break the connection |
| `POSTGRES_DB`       | Yes      | -       | `openctfp`            | The name of the local database                                                                                    |

:::caution

Set these before starting the platform for the first time, because changing them later stops the platform from connecting. See [Database](/self-hosting/configuration/#database) for more information.

:::

## Routing :badge[Planned]

| Name           | Required | Default     | Example       | What it does                                                     |
| -------------- | -------- | ----------- | ------------- | ---------------------------------------------------------------- |
| `ROUTING_MODE` | No       | `subdomain` | `subdomain`   | The mode used to route instances: `subdomain` or `port`          |
| `PORT_RANGE`   | No       | -           | `20000-21000` | The ports instances can use when `ROUTING_MODE` is set to `port` |

## Secrets

| Name                                    | Required | Default | Example               | What it does                                                                       |
| --------------------------------------- | -------- | ------- | --------------------- | ---------------------------------------------------------------------------------- |
| `AUTH_SECRET`                           | Yes      | -       | `<64 hex characters>` | Used for signing logins and hashing recovery codes                                 |
| `INSTANCE_TOKEN_SECRET` :badge[Planned] | Yes      | -       | `<64 hex characters>` | Will sign instance URLs. Currently unused, but the platform won't start without it |

:::caution

Both values must be at least 64 hex characters. They must stay private and should be different values.

:::

## Resource caps :badge[Planned]

| Name                     | Required | Default | Example | What it does                                                                                                            |
| ------------------------ | -------- | ------- | ------- | ----------------------------------------------------------------------------------------------------------------------- |
| `MAX_INSTANCES`          | No       | `80`    | `100`   | The most player instances that can run at once across the whole platform                                                |
| `LAUNCH_CONCURRENCY`     | No       | `5`     | `7`     | How many instances can start in parallel                                                                                |
| `INSTANCE_MAX_CPU`       | No       | `0.5`   | `1`     | The CPU limit per container (0.5 = half a core)                                                                         |
| `INSTANCE_MAX_MEMORY_MB` | No       | `256`   | `512`   | The RAM limit per container in MB                                                                                       |
| `INSTANCE_MAX_PIDS`      | No       | `256`   | `256`   | The process limit per container                                                                                         |
| `INSTANCE_IDLE_MINUTES`  | No       | `30`    | `60`    | How many minutes an instance stays active with nobody visiting it                                                       |
| `INSTANCE_GRACE_MINUTES` | No       | `10`    | `20`    | How many minutes after an event before all of its instances are deleted. Leaves a window for screenshots and last looks |

:::note

All values must be positive whole numbers, except `INSTANCE_MAX_CPU` which can be a decimal. A blank value like `MAX_INSTANCES=` stops the platform starting, so keep the `#` in front of any you don't use.

:::

## Generating secrets

Generate each setting with the example `<64 hex characters>` by running this command once per setting:

```bash
openssl rand -hex 32
```

If you change one after the first start:

- **`AUTH_SECRET`**: everyone is logged out, and all recovery codes stop working.
- **`INSTANCE_TOKEN_SECRET`**: nothing yet.
- **`POSTGRES_PASSWORD`**: the platform cannot connect to the database.

## Local development

These are the differences when running the platform with `pnpm dev`:

- `BASE_URL` should be `http://localhost:3000`.
- `BASE_DOMAIN` should be `localhost`.
- `DATABASE_URL` is required.
- The `POSTGRES_*` settings are only for the database in `docker-compose.dev.yml`, so a hosted development database doesn't need them.
- If using Neon to host a development database, turn off Connection pooling when copying the URL, remove `&channel_binding=require` and keep `?sslmode=require`.
