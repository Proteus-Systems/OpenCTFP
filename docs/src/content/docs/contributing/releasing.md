---
title: Releasing
description: How maintainers choose a version number, tag a release and publish it.
sidebar:
  order: 7
---

This page is for maintainers **only**. If you are a contributor, you do not need to read this page.

## Choose a version number

- **Breaking changes**: until v1.0.0, change the middle number. After that, change the first number. Any numbers after it go back to 0. Renaming a setting or moving to a new major PostgreSQL version both count.
- **New features**: change the middle number, e.g. `v0.2.0` -> `v0.3.0`. The last number goes back to 0.
- **Fixes**: change the last number, e.g. `v0.2.0` -> `v0.2.1`.
- **Test versions**: the version you're working towards, plus `-alpha.x`, such as `v0.3.0-alpha.1`. The hyphen marks it as a pre-release, so it doesn't become `latest`.

## Open a release PR

1. Make a branch titled `chore/release-<version>`.
2. Update the project status page. This always goes into `main`, even for a patch, as that's where the docs are built from.
3. Remove badges and notes for anything that's shipping.
4. Update the README's feature list.
5. Check every PR merged since the last release has a `type:` label, as this decides its section in the release notes.
6. Merge the PR **before** pushing the tag.

:::caution

The image goes out when the tag is pushed, not when the release is published, so anyone on `latest` can get it straight away. Everything must be ready before the tag is pushed.

:::

## Push the tag

:::note

For patches to an older version, check out [Patch an older version](#patch-an-older-version).

:::

```bash
git switch main && git pull
git tag v0.3.0
git push origin v0.3.0
```

## What happens next

Once a tag has been pushed, the `release` workflow runs. It builds a Docker image for `amd64` and `arm64`, publishes it to GHCR and creates a **draft** release with `env.example` and `docker-compose.yml` attached. `latest` only moves if the tag is the highest stable version.

## Publish the release

1. Check the `release` workflow has finished and both files are attached to the draft.
2. Give it a title including the version and a short description of what changed, e.g. `v0.2.4: Help links`.
3. Write what's new above the generated list, and mention any new settings or upgrade steps.
4. Check test versions are marked as a pre-release, then publish.

## Patch an older version

This section is for when a release needs a fix but `main` already has unreleased features. If it doesn't, release from `main` as normal.

### Create the release branch

Only do this if a release branch for that minor version doesn't exist yet. It's named `release/<major>.<minor>` and starts from the minor version's **latest** tag, e.g.

```bash
git fetch --tags
git switch -c release/0.2 v0.2.4
git push -u origin release/0.2
```

### Backport the fix

Avoid backporting fixes that need a database migration.

1. Merge the fix branch into `main`, so the bug doesn't come back in the next version.
2. Branch from an up-to-date release branch.
3. Run `git cherry-pick -x <commit-hash>`.
4. Open a PR with the **release branch as the base**.
5. Label it `type: bug` or `type: security`.

:::caution

CodeQL doesn't run on `release/` branch PRs, so review anything that differs from the fix on `main` carefully.

:::

### Release it

Push the tag from the release branch, not `main`. If a newer version is already out, untick `Set as the latest release` when publishing, and check the generated notes start from the right version. Release like so:

```bash
git switch release/0.2 && git pull
git tag v0.2.5
git push origin v0.2.5
```

### When support ends

When a new minor version is released, the previous one stops getting fixes, except for serious security problems. Self-hosters should be informed that support is ending and advised to move to the latest minor version.

## Test the upgrade

Upgrade a local test version by following the [Upgrading](/self-hosting/upgrading/) page to check it runs as expected.

## If something goes wrong

**Never move or reuse a pushed tag.** This can result in self-hosters' instances changing without their knowledge. Make the fixes and release the next number instead.
