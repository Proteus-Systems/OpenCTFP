---
title: Backups
description: Back up your OpenCTFP server and restore it if something goes wrong.
sidebar:
  order: 5
---

This page covers backing up your OpenCTFP server and restoring it.

## What to back up

Back up both of these regularly:

- **The database:** all accounts and the audit log.
- **`.env`:** your settings and secrets. Without the same `AUTH_SECRET`, everyone is logged out and recovery codes stop working after a restore.

Keep backups private, because they contain your secrets, users' email addresses and login sessions. Store a copy off the server too, so you don't lose it if the server is damaged.

## Make a backup

To make a backup, run this from the folder with `docker-compose.yml` in it:

```bash
docker compose exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > backup.sql
```

:::note

It is safe to run this command while the platform is in use. Running this command again overwrites the last `backup.sql`.

:::

## Check it

To check a backup has been made successfully, run this from the folder with `docker-compose.yml` in it:

```bash
tail -5 backup.sql
```

You should see `PostgreSQL database dump complete` near the end of the file. If you don't, the backup isn't complete, so [make it again](#make-a-backup).

## Automate it

Save this as `backup.sh`, in the same folder as `docker-compose.yml`:

```bash
#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")"

mkdir -p backups
file="backups/openctfp-$(date +%F-%H%M).sql"
trap 'rm -f "$file.tmp"' EXIT

docker compose exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > "$file.tmp"
mv "$file.tmp" "$file"

find backups -name 'openctfp-*.sql' -mtime +14 -delete
```

It saves a dated backup in the `backups` folder and deletes any that are more than two weeks old. If a backup fails, the script stops before deleting anything.

Make it executable, then run it once to check it works:

```bash
chmod +x backup.sh
./backup.sh
```

To run it every night at 3am, open your cron jobs with `crontab -e` and add this line, using the full path to your folder:

```txt
0 3 * * * /path/to/openctfp/backup.sh >> /path/to/openctfp/backup.log 2>&1
```

The user running it must be able to use Docker without `sudo`.

:::caution

These backups are stored on the server itself, so copy them somewhere else regularly with a tool like `rsync` or `rclone`. The script doesn't back up `.env`, so keep a separate private copy of that too.

:::

To restore one of these, use its path instead of `backup.sql`, e.g. `backups/openctfp-2027-01-31-0300.sql`.

## Restore a backup

:::danger

The first command deletes the current database, including every account. Check that your backup is complete before you run it.

:::

```bash
docker compose down -v
docker compose up -d --wait postgres
docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" "$POSTGRES_DB"' < backup.sql
docker compose up -d --wait
```

Only `postgres` starts at first. If the platform started too, it would create its own tables and the restore would fail.

Use the same version of OpenCTFP that made the backup, or a newer one. Restoring to an older version isn't supported.

## Restore to a different server

Install Docker on the new server, then copy these files into a new folder on it:

- `docker-compose.yml`
- `.env`
- `backup.sql`

If the platform's address is staying the same, point your domain at the new server's IP address. If it's changing, update the settings under [Address](/self-hosting/configuration/#address) in `.env`.

:::caution

Keep `AUTH_SECRET` and `POSTGRES_USER` the same as on the old server. Changing `AUTH_SECRET` logs everyone out and stops recovery codes working, and the restore fails if `POSTGRES_USER` is different.

:::

Then follow the steps in [Restore a backup](#restore-a-backup).

If you're moving servers, run `docker compose stop platform` on the old one before you make the backup, so nothing changes after it's taken.

## Practise it

Try a restore on another machine before you need one for real.
