---
title: Configuration
description: What each setting in your .env file does, and how to change them safely.
sidebar:
  order: 3
---

This page explains the settings in `.env` and how to change them. For a quick list of every setting, read the reference on [environment variables](/reference/environment-variables/).

## How it works

All settings live in `.env`, next to `docker-compose.yml`. They’re checked when the platform starts. If a setting is missing or invalid, the platform won't start. To see which one caused it, run:

```bash
docker compose logs platform
```

To apply a change run

```bash
docker compose up -d
```

Running `docker compose restart` does not re-read `.env`.

## Address

`BASE_URL` must use the same domain as `PLATFORM_DOMAIN`, or `BASE_DOMAIN` if `PLATFORM_DOMAIN` isn't set. Players must use the exact name. Any other address, including the server’s IP address, gets a 404 from Traefik.

### `BASE_URL`

The full address of the platform, e.g. `http://ctf.example.com`.

### `PLATFORM_DOMAIN` :badge[v0.2.2]

The domain name of the platform, with no `http://`, port or path. This is optional, and only needed when instances use a different domain, e.g.

```ini
BASE_URL=http://events.example.com
PLATFORM_DOMAIN=events.example.com
BASE_DOMAIN=example.net
```

:::note

You can change the address later by updating these values and running:

```bash
docker compose up -d
```

Accounts and recovery codes will still work, but everyone will have to log in again.

:::

### `BASE_DOMAIN`

The domain name used for instances. It's also used for the platform if `PLATFORM_DOMAIN` isn't set, e.g. `ctf.example.com`.

## Database

:::caution

Set these values before the first start. Changing them later doesn't update the existing database, so the platform won't be able to connect to it. If you see `Authentication failed against database server` in the logs, this is usually why. Put the old password back or, on a new install with nothing to keep, run `docker compose down -v` and start again.

:::

### `POSTGRES_USER`

The username for the PostgreSQL database. Choose a username, e.g. `openctfp`.

### `POSTGRES_PASSWORD`

The password for the PostgreSQL database. Generate it with

```bash
openssl rand -hex 32
```

It is important that this password is difficult to guess and does not contain symbols like `@` or `/` as they can break the database connection.

### `POSTGRES_DB`

The name of the database that will store the platform data. Choose a database name, e.g. `openctfp`.

### `DATABASE_URL`

Leave this option as it is in `.env`, Docker Compose builds the real one from the three values above.

## Secrets

Both of these settings are required. Both values should be different, generate each with

```bash
openssl rand -hex 32
```

:::caution

Do not share your `.env` file. Keep it private and do not commit it to Git. With this file, users will be able to log in as anyone and forge instance URLs.

:::

### `AUTH_SECRET`

This value protects login sessions. Anyone who has this secret can log in as any user. If you change it, all users will be logged out and all recovery codes will stop working. Users with a password will still be able to log in.

### `INSTANCE_TOKEN_SECRET`

This will sign the links users use to open their instances. It is not currently used, but the platform does not start without it.

## Routing :badge[Planned]

:::note

Nothing on OpenCTFP uses these values yet, so they can be left as default.

:::

### `ROUTING_MODE`

The method used to route instances.

#### `subdomain`

The default value. Gives each instance its own subdomain derived from the [`BASE_DOMAIN`](#base_domain).

#### `port`

Gives each instance its own port on the host. Use this mode if you cannot have a wildcard subdomain.

### `PORT_RANGE`

The ports that instances can use when [`ROUTING_MODE`](#routing_mode) is set to [`port`](#port), e.g. `20000-21000`.

## Resource caps :badge[Planned]

:::note

None of these settings are used yet.

:::

These settings are all optional. To change one, remove the `#` in front of its line in `.env`.

| Setting                  | Default | Limits                                         |
| ------------------------ | ------- | ---------------------------------------------- |
| `MAX_INSTANCES`          | 80      | Instances running at once                      |
| `LAUNCH_CONCURRENCY`     | 5       | Instances starting at once                     |
| `INSTANCE_MAX_CPU`       | 0.5     | CPU cores per container                        |
| `INSTANCE_MAX_MEMORY_MB` | 256     | RAM per container, in MB                       |
| `INSTANCE_MAX_PIDS`      | 256     | Processes per container                        |
| `INSTANCE_IDLE_MINUTES`  | 30      | Minutes unused before an instance stops        |
| `INSTANCE_GRACE_MINUTES` | 10      | Minutes instances are kept after an event ends |
