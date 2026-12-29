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
2. Update the project status page.
3. Remove badges and notes for anything that's shipping.
4. Update the README's feature list.
5. Check every PR merged since the last release has a `type:` label, as this decides its section in the release notes.
6. Merge the PR **before** pushing the tag.

:::caution

The image goes out when the tag is pushed, not when the release is published, so anyone on `latest` can get it straight away. Everything must be ready before the tag is pushed.

:::

## Push the tag

```bash
git switch main && git pull
git tag v0.3.0
git push origin v0.3.0
```

## What happens next

Once a tag has been pushed, the `release` workflow runs. It builds a Docker image for `amd64` and `arm64`, publishes it to GHCR and creates a **draft** release with `env.example` and `docker-compose.yml` attached.

## Publish the release

1. Check the `release` workflow has finished and both files are attached to the draft.
2. Give it a title including the version and a short description of what changed, e.g. `v0.2.4: Help links`.
3. Write what's new above the generated list, and mention any new settings or upgrade steps.
4. Check test versions are marked as a pre-release, then publish.

## Test the upgrade

Upgrade a local test version by following the [Upgrading](/self-hosting/upgrading/) page to check it runs as expected.

## If something goes wrong

**Never move or reuse a pushed tag.** This can result in self-hosters' instances changing without their knowledge. Make the fixes and release the next number instead.
