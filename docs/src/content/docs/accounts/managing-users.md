---
title: Managing users
description: How to manage users and what each action does.
sidebar:
  order: 2
---

Owners manage every user from `/admin/users`. To get there, open your user menu (your initials), click `Admin`, then `Users`. Each action is in the menu at the end of a user's row.

## Finding a user

- Search users by name or email. Guests can only be found by name.
- The table shows 25 users per page.
- Users are listed newest first.
- Guests have a `Guest account` badge instead of an email.
- Banned users have a tick in the `Banned` column.

## Changing a role

To change a user's role, follow the guide on the [Roles](/accounts/roles/#changing-a-role) page.

## Resetting a password or recovery code

Use [`Reset password`](/accounts/resetting-a-password/) or [`Reset recovery code`](/accounts/recovery-codes/#resetting-a-guests-code) in their menu. Full accounts have passwords, guests have recovery codes.

## Banning a user

1. Open the action menu on the targeted user's row.
2. Click `Ban`.
3. Add a reason if you want to (up to 500 characters). The user sees it when they try to log in, so word it with that in mind. If left blank they will see `You have been banned. Please contact an owner.`
4. Click `Ban` on the popup.

Once banned, users are logged out of all devices immediately. Users remain banned until an owner unbans them.

:::note

You cannot reset a banned user's password or recovery code.

:::

## Unbanning a user

`Unban` replaces `Ban` in a banned user's action menu. Once unbanned, a user will once again be able to log in, and the old ban reason will be cleared.

## Deleting a user

:::danger

This action is irreversible and deletes the user's account permanently. If there is any chance you may want to undo this action, [ban them](#banning-a-user) instead.

:::

1. Open the action menu on the targeted user's row.
2. Click `Delete`.
3. Click `Delete` on the popup.

## What you can't do

- **Ban or delete yourself**: the options don't show on your user row.
- **Reset another owner's password**: owners can still ban, delete or demote each other. If you must reset another owner's password, follow [If an owner forgets their password](/accounts/resetting-a-password/#if-an-owner-forgets-their-password).
- **Leave the platform with no active owner**: there must always be at least one, so the last active owner can't be demoted, banned or deleted. See [Roles](/accounts/roles/).
