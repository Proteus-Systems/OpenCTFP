---
title: Guest accounts
description: What guest accounts are, how to create one and what they can't do.
sidebar:
  order: 4
---

A guest account is an account with just a display name, no email or password, for joining events quickly. To decide whether to pick a full account or a guest account, check out [which account type to make](/getting-started/concepts/#which-account-should-i-make).

## Creating a guest account

1. Go to `/guest`. This is a temporary page. From v0.3.0 players will be prompted to join events as a guest when joining without an account.
2. Enter a display name (up to 50 characters) and click `Create guest account`.
3. Save the [recovery code](/accounts/recovery-codes/) with `Download .txt file` or by writing it down. This code is only shown once.
4. Click `I've written it down`, which unlocks after 3 seconds. Users are automatically logged in.

## What guests can't do

- Have any role except `player`.
- Log in with an email and password. Use the recovery code to get back in instead.
- Log in or sign up to another account while using a guest account. [Upgrade the guest account](/accounts/upgrading-a-guest-account/) to a full account, or save the recovery code and log out first.
- Appear on the global leaderboard (planned feature).
- Join more than one event (events arrive in v0.3.0).

## Sign-up limits

To prevent users filling up the database with spam guest accounts, there are some limits to how many guests can be made:

- 30 accounts per IP address every 15 minutes
- 200 per hour globally

These limits cannot be changed. As buildings often share one IP address, a group of more than 30 would hit the first limit. The error message tells users how long to wait. You can encourage players to create full accounts. If you are using a Cloudflare Tunnel, set [`CLIENT_IP_HEADER`](/reference/environment-variables/#core), or everyone counts as one IP address.

## Managing guests

- Guests have a `Guest account` badge in place of an email and can only be searched for by name.
- Owners can ban them, delete them or reset their recovery code.
- They stay on the platform until owners delete them.
