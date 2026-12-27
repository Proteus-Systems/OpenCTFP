---
title: Resetting a password
description: How to reset a user's password
sidebar:
  order: 3
---

OpenCTFP never sends email, so there's no "forgot password" link. An owner resets it and passes on a temporary password.

## Reset someone's password

1. Open the action menu on the targeted user's row.
2. Click `Reset password`.
3. Click `Reset` on the popup.
4. Copy the given temporary password and give it to the user.
5. Click `Close`.

The `Close` button is disabled for 3 seconds to ensure that you have copied and passed on the password. The password is only shown once, but you can reset it again if you forget it. The user is logged out of every device and their old password stops working instantly. Give it to the user privately, if another user gets their password, they can change their password to whatever they want.

## What the user does

1. They should login with their email and temporary password.
2. They must choose a new password before they can do anything else on the platform. It should be between 8 and 128 characters and cannot be the same as the temporary password.

## If the temporary password expires

Temporary passwords expire 1 hour after they are created, users must have _changed_ their password before it expires, logging in is not enough. After the password expires, if they try to log in or change their password, it will show `This password has expired, please request a new one.` An owner will need to reset their password again before they can use their account.

## When you can't reset a password

- **Banned users**: banned accounts are considered disabled. To reset a banned user's password, you must first unban them.
- **Guests**: guest accounts don't have passwords. Reset their recovery code instead.
- **Your own**: you're currently unable to reset your own password.
-
