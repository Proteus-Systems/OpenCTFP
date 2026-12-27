---
title: Upgrading
description: Upgrade your OpenCTFP server to a new version, and go back if something goes wrong.
sidebar:
  order: 6
---

This page covers upgrading OpenCTFP and going back to an older version.

## Before you upgrade

1. **Read the notes** for every version between yours and the new one on the [releases page](https://github.com/Proteus-Systems/OpenCTFP/releases).
2. [**Make a backup**](/self-hosting/backups/#make-a-backup) and [check it](/self-hosting/backups/#check-it).
3. **Pick a quiet time**, because the platform is down briefly while it restarts.

## Check for new settings

Compare the new release's `docker-compose.yml` and `env.example` with yours, and add anything that's missing. You can do this easily by running:

```bash
curl -fL -o docker-compose.new.yml https://github.com/Proteus-Systems/OpenCTFP/releases/latest/download/docker-compose.yml
curl -fL -o env.new https://github.com/Proteus-Systems/OpenCTFP/releases/latest/download/env.example
diff docker-compose.yml docker-compose.new.yml
diff .env env.new
```

Lines starting with `>` are only in the new version, and lines starting with `<` are only in yours. Your own secrets, address and pinned version will always show up as differences, so leave those as they are.

Add any new settings to your files, then delete the two downloaded files:

```bash
rm docker-compose.new.yml env.new
```

:::caution

The second `diff` prints the secrets from your `.env`. Remove them before sharing its output when asking for help.

:::

## Upgrade

Change the pinned version in `docker-compose.yml` to the version number you are upgrading to, e.g. `openctfp:1.0.0` to `openctfp:1.1.1`. If your `docker-compose.yml` still says `openctfp:latest`, [Pin a version](/self-hosting/install/#pin-a-version).

Then run:

```bash
docker compose pull
docker compose up -d --wait
```

:::note

Database migrations run themselves when the platform starts, so there's nothing else to do.

:::

## Check it worked

- Check `docker compose ps` shows `platform` as healthy.
- Check the footer shows the new version.

:::note

If `platform` isn't healthy, `docker compose logs platform` shows why.

:::

## Go back to an older version

Changing the version number back isn't enough, because database migrations don't undo themselves. You also need the backup you made before upgrading.

:::caution

Anything that changed after that backup is lost, including new accounts.

:::

1. Change the version in `docker-compose.yml` back to the old one.
2. Follow the steps in [Restore a backup](/self-hosting/backups/#restore-a-backup).

## Postgres

Don't change the major version of the `postgres` image in `docker-compose.yml`, e.g. from 17 to 18. The new version can't read the old version's data, so the database won't start. If a release needs a newer version, its release notes will explain how to upgrade.
