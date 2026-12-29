---
title: Recovery codes
description: How guests use a recovery code to get back into their account, and what to do if it's lost.
sidebar:
  order: 5
---

Guests have no email or password, so this 16-character code is how they get back into their accounts. Full accounts don't have a recovery code and when a guest [upgrades their account](/accounts/upgrading-a-guest-account/), their recovery code is deleted.

:::note

Codes are stored hashed, so no one can look them up, including owners.

:::

## When you need it

- To get into your guest account from another device.
- After logging out or clearing browser data.
- After 7 days without visiting the platform, when your session expires.

## Using a code

1. On the login page, click `Recover your account`.
2. Enter the code and click `Recover account`.

:::note

When entering the code, capitals, spaces and hyphens don't matter. The code can be used again, and other devices stay logged in. Attempts are limited to 30 per IP address every 15 minutes and 200 per hour globally.

:::

## Getting a new code

1. When logged in, open the user menu.
2. Click `New recovery code`.
3. Click `Create code`.
4. Save the new code, then click `I've written it down`.

:::note

The old code will stop working and other devices are logged out. You can do this up to 5 times per hour.

:::

## If you lose your code

If you are still logged in, [get a new code](#getting-a-new-code). Otherwise, ask an owner to reset it.

## Resetting a guest's code

1. On the [users page](/accounts/managing-users/), open the guest's action menu and click `Reset recovery code`.
2. Click `Reset recovery code` on the popup.
3. Pass the code on privately, then click `I've passed it on`.

:::note

The old code stops working and the guest is logged out **everywhere**. Banned guests cannot have their code reset, [unban them](/accounts/managing-users/#unbanning-a-user) first.

:::
:::caution

Check who's asking. Display names aren't unique and the code gives full access to that account.

:::

## What stops a code working

- Getting a new one.
- Upgrading to a full account.
- Changing [`AUTH_SECRET`](/reference/environment-variables/#secrets). This breaks **every** guest's code.
