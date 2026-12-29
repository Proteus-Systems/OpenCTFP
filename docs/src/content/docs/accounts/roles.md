---
title: Roles
description: What each role can do, how to change someone's role and when you can't.
sidebar:
  order: 1
---

There are three roles on OpenCTFP: `owner`, `organiser` and `player`. Every account has exactly one role, and each role can do everything the roles below it can. To read more about what each user can do, check out [Concepts](/getting-started/concepts/#who-can-do-what).

## `owner`

The most privileged role. Owners can change users' roles; reset passwords and recovery codes; and ban or delete users.

## `organiser` :badge[v0.3.0]

Organisers can create and run their own events. This role can be given, but does nothing until v0.3.0.

## `player`

The least privileged role. The default role for new accounts and the only role guest accounts can have.

## Changing a role

To change someone's role, go to the [users page](/accounts/managing-users/) and open the menu on their row. Click `Change Role`, pick one, then click `Save changes`. The change applies straight away and does not log the user out.

:::caution

Changing an owner's role locks them out of the admin pages. If you demote yourself, you will not be able to become an owner again without the help of another owner.

:::

## When you can't change a role

- **They're the last active owner**: OpenCTFP requires at least one active owner to function correctly. If you attempt to demote the last active owner, the platform will refuse. Banned owners do not count as active.
- **They're a guest**: `Change Role` doesn't show in their menu, as guests can only be a player. They need to [upgrade to a full account](/accounts/upgrading-a-guest-account/) first.
