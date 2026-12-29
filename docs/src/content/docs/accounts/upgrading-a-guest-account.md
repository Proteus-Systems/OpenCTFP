---
title: Upgrading a guest account
description: How to turn a guest account into a full account and what's kept.
sidebar:
  order: 6
---

When upgrading a guest account, you add an email and password to the existing account, making it a full account. It's still the same account, so none of your data is lost.

:::caution

Upgrading a guest account is a permanent action. It cannot be undone.

:::

## Why upgrade

- Log in with an email and password instead of a recovery code.
- Be given roles other than `player`.
- Appear on the global leaderboard (planned).
- Join more than one event (events arrive in v0.3.0).

## How to upgrade

1. While logged in as a guest account, open the user menu and click `Upgrade account`.
2. Enter an email and password (between 8 and 128 characters), then repeat the password.
3. Click `Upgrade account`.

:::note

OpenCTFP never sends email, so the email address is only a login name. It doesn't need to be a real inbox, but you do need to remember it. It must look like an email address, or the platform will refuse the upgrade.

:::

## What changes

- Your display name is kept and you remain logged in.
- Your recovery code stops working straight away and all other devices are logged out.
- If you forget your password, an owner has to [reset it](/accounts/resetting-a-password/).

## If you can't upgrade

- **`That email is already in use`**: use a different one. Two accounts can't be merged.
- **Too many tries**: upgrade attempts are limited to 10 per user every hour. The error message will say how long to wait before trying again.
- **Logged out**: get back in with your [recovery code](/accounts/recovery-codes/) first.
- **Owners can't do it for you**: guests have to upgrade their own accounts.
