---
title: Quick start
description: Get OpenCTFP running on your own machine with Docker Compose in about ten minutes.
sidebar:
  order: 3
---

This gets OpenCTFP running on one machine so you can try it out. At the end you'll have the platform open in your browser and your [owner](/getting-started/concepts/#owner) account set up.

For a real event (a classroom, a club night, a server other people connect to), read [Self-hosting](/self-hosting/) once you've got this working.

:::note

OpenCTFP is in early alpha. Accounts, guest accounts, roles and the owner admin work today; [events](/getting-started/concepts/#event), [challenges](/getting-started/concepts/#challenge) and [instances](/getting-started/concepts/#instance) are still being built. See [Project status](/getting-started/project-status/) for what's ready.

:::

## What you need

- A 64-bit Linux, macOS or Windows machine (amd64 or arm64; a Raspberry Pi 4 or 5 works)
- [Docker](https://docs.docker.com/get-docker/) with Docker Compose v2 (`docker compose version` should print a version)
- Port **80** free on that machine
- `openssl` for generating secrets (already installed on most Linux and macOS systems)

## 1. Download the files

Make a folder for OpenCTFP and download the compose file and the example config from the latest release:

```bash
mkdir openctfp && cd openctfp
curl -LO https://github.com/Proteus-Systems/OpenCTFP/releases/latest/download/docker-compose.yml
curl -L -o .env https://github.com/Proteus-Systems/OpenCTFP/releases/latest/download/env.example
```

The last command saves the example config as `.env`, which is the file Docker Compose reads.

## 2. Fill in `.env`

Open `.env` in a text editor. For a local test you only need to change a few lines.

**Where the platform lives.** For trying it on your own machine, use `localhost`:

```ini
BASE_URL=http://localhost
BASE_DOMAIN=localhost
```

**The database.** Pick a username and database name, and generate a password:

```ini
POSTGRES_USER=openctfp
POSTGRES_PASSWORD=<paste a generated value>
POSTGRES_DB=openctfp
```

You can leave `DATABASE_URL` as it is. Docker Compose builds the real connection string from the three values above.

**The secrets.** Generate a new value for each of these:

```ini
AUTH_SECRET=<paste a generated value>
INSTANCE_TOKEN_SECRET=<paste a generated value>
```

Generate each value with:

```bash
openssl rand -hex 32
```

Run it once per value, so the database password and both secrets are all different. Each one should be 64 characters of `0–9` and `a–f`.

:::caution

Keep `.env` private. Anyone with `AUTH_SECRET` can log in as any user, so don't commit `.env` to git or share it.

Changing `AUTH_SECRET` later logs everyone out and makes every [guest account](/getting-started/concepts/#guest-account) recovery code stop working, so set it once and leave it.

:::

Everything else in `.env` has sensible defaults, and the comments in the file explain each setting.

## 3. Start it

```bash
docker compose up -d
```

The first start downloads the images, so it can take a minute or two. Compose starts three containers:

| Container  | What it does                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| `postgres` | The database. Its data lives in a Docker volume called `pgdata`, so it survives restarts.                                |
| `platform` | OpenCTFP itself. It applies any database migrations every time it starts.                                                |
| `traefik`  | Sends web traffic on port 80 to the platform (and, later, to players' [instances](/getting-started/concepts/#instance)). |

Check they're all running:

```bash
docker compose ps
```

Wait until `platform` shows as `healthy`. If it keeps restarting, run `docker compose logs platform`: a missing or invalid setting in `.env` is named in the error.

:::danger

The `platform` container mounts the Docker socket, so it can start and stop players' instances. That access is the same as root on the host machine. Only run OpenCTFP on a machine you're happy to give it, and keep the platform up to date.

:::

## 4. Create your owner account

Open `http://localhost` in your browser.

On a fresh install, every page sends you to the **setup** page. Enter your display name, email and password to create the first account. It becomes the [owner](/getting-started/concepts/#owner): a [full account](/getting-started/concepts/#full-account) that can manage the whole platform and its users.

Setup only works once. As soon as an owner exists, the setup page is gone for good, so nobody else can claim it.

:::note

OpenCTFP never sends email. Your email is only a login name, so it doesn't have to be a real inbox, but you'll need to remember it.

:::

## You're in

You now have a running OpenCTFP with you as the owner. From here you can:

- Look around the **admin** pages, where owners manage users and roles
- Read the [Concepts](/getting-started/concepts/) page to learn the terms the rest of the docs use
- Set it up properly for an event in [Self-hosting](/self-hosting/)

## Stopping and starting

```bash
docker compose stop    # stop, keep everything
docker compose start   # start again
docker compose down    # remove the containers (your data stays in the pgdata volume)
```

To wipe everything and start again from the setup page, run `docker compose down -v`.

:::caution

The `-v` deletes the database volume, and with it every account and event, so be sure first.

:::

## Something went wrong?

- **The page won't load:** check something else isn't already using port 80, and that `docker compose ps` shows all three containers running.
- **`platform` keeps restarting:** run `docker compose logs platform`. The error lists any setting in `.env` that's missing or invalid.
- **Still stuck:** ask in `#help` on the [Discord server](https://discord.openctfp.uk) or open an issue on [GitHub](https://github.com/Proteus-Systems/OpenCTFP/issues).
