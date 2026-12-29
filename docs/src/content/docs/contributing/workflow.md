---
title: Workflow
description: How to pick an issue, make your changes and open a pull request for OpenCTFP.
sidebar:
  order: 3
---

This page walks you through everything from picking an issue to getting your changes merged. To set up the project, check out [Development setup](/contributing/development-setup/).

:::danger

Vulnerabilities must never go in an issue or PR. Refer to [SECURITY.md](https://github.com/Proteus-Systems/OpenCTFP/blob/main/SECURITY.md) instead.

:::

## Pick something to work on

- Issues labelled `good first issue` are a good place to start if you're new.
- Ask on [Discord](https://discord.openctfp.uk) if you want some help or some pointers on where to start working on your first PR.
- If you're planning a big change, [open an issue](https://github.com/Proteus-Systems/OpenCTFP/issues/new/choose) first, and get a maintainer to review your ideas.

## Create a branch

- Branch from an up-to-date `main`.
- If you're working from a fork, press **Sync fork** on GitHub first, then run `git pull` on `main`.
- Name it `feature/`, `fix/` or `chore/`, followed by `<issue>-<short-description>`, such as `feature/103-contributing-docs`. Leave the number out if there's no issue.

## Commit your changes

- For each step of your work, make sure you commit your changes to leave an easy-to-follow history for whoever reviews your work.
- Your staged files are linted and formatted automatically every commit. If that doesn't happen, run `pnpm run prepare`.

## Check your work

- Before every PR, run `pnpm check`. If you changed the docs, run `pnpm build:docs` as well.
- `pnpm format` fixes formatting for you.

## Open a pull request

- Fill in the template and give it a sensible title.
- `Closes #<issue>` automatically closes the issue on merge, `Part of #<issue>` leaves it open. These go in the PR description.
- Update the README and `.env.example` if setup changed.

## What CI checks

| Job       | What it checks                                                                                  |
| --------- | ----------------------------------------------------------------------------------------------- |
| `changes` | Works out what parts of the repo changed (app or docs or both)                                  |
| `check`   | Runs for app changes. Checks formatting, linting, types and tests, then builds the Docker image |
| `docs`    | Runs for docs changes                                                                           |
| CodeQL    | Runs for all PRs. Scans the code for security problems                                          |

:::note

A skipped check is normal. It just means that part didn't change.

:::

## Merging

- PRs are squashed into one commit, so the PR title becomes the commit message. Use something sensible that covers what the merge changes. Use `feat:`, `docs:`, `fix:` or `chore:`, e.g. `feat: add refresh button to the users table`.
- A maintainer will review your PR and comment with any changes that may need making before it is okay to merge. Push these changes and the PR will update automatically.

:::note

There is no guarantee of how long it will take for a maintainer to review your code. This is a small project so expect it to be a few days at least.

:::

## Security-sensitive changes

Any changes to auth, roles, flags, secrets, Docker or instance access are considered security-sensitive. Fill in the PR template's security review section accordingly.
