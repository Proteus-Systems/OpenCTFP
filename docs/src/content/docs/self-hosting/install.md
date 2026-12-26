---
title: Install
description: Install OpenCTFP with Docker Compose and understand what runs on your server.
sidebar:
  order: 2
---

This page covers installing OpenCTFP on a server and what each part does. Check the [Requirements](/self-hosting/requirements/) first.

## Download the files

Follow the Quick start guide’s [download step](/getting-started/quick-start/#1-download-the-files) to download the two files you need onto your server.

## What gets installed

### `postgres`

This is the database. It holds user accounts and the audit log. The data lives in the `pgdata` volume.

### `platform`

This is OpenCTFP itself. It runs database migrations every time it starts.

### `traefik`

This is the proxy. It sends web traffic from the domain to the platform.

## Ports

OpenCTFP only opens port 80 on the host. The database and the platform's own port aren't published.

## The Docker socket

Both [`platform`](#platform) and [`traefik`](#traefik) mount the Docker socket. Traefik's mount is read-only, but this does not make it safe, because the Docker API still accepts commands through it. Read more in the [Security](/self-hosting/requirements/#security) section.

## Pin a version

To ensure updates only happen when you want them, pin a version in `docker-compose.yml`. Change `openctfp:latest` to `openctfp:x.x.x` and only change it when you are ready to update.

:::note

Fill in x.x.x with the [latest release](https://github.com/Proteus-Systems/OpenCTFP/releases/latest). The image tag drops the `v` so, for example, release `v1.0.0` becomes `openctfp:1.0.0`.

:::

## Start and check

Fill in `.env` with the required values. [Configuration](/self-hosting/configuration/) explains each one.

To start the platform, run

```bash
docker compose up -d
```

Then run this until `platform` shows as healthy:

```bash
docker compose ps
```

Once it's healthy, open your domain in a browser and create your owner account in the setup wizard. Do this before opening the platform to the public, because until an owner exists, anyone who can reach the site can claim it. See [First run](/self-hosting/first-run/) for the details.
