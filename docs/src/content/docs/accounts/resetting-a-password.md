---
title: Resetting a password
description: How to reset a user's password.
sidebar:
  order: 3
---

OpenCTFP never sends email, so there's no "forgot password" link. An owner resets it from the [users page](/accounts/managing-users/) and passes on a temporary password.

## Reset someone's password

1. Open the action menu on the targeted user's row.
2. Click `Reset password`.
3. Click `Reset` on the popup.
4. Copy the given temporary password and give it to the user.
5. Click `Close`.

The `Close` button is disabled for 3 seconds to give you time to copy and pass on the password. The password is only shown once, but you can reset it again if you forget it. The user is logged out of every device and their old password stops working instantly.

:::caution

Give the temporary password to the user privately. Anyone who gets this password can use it to sign in to that user's account.

:::

## What the user does

1. They should log in with their email and temporary password.
2. They must choose a new password before they can do anything else on the platform. It should be between 8 and 128 characters and cannot be the same as the temporary password.

## If the temporary password expires

Temporary passwords expire 1 hour after they are created. Users must have _changed_ their password before it expires. Logging in is not enough. After the password expires, if they try to log in or change their password, it will tell the user their password has expired. An owner will need to reset their password again before they can use their account.

## When you can't reset a password

- **Banned users**: banned accounts are considered disabled. To reset a banned user's password, you must first unban them.
- **Guests**: guest accounts don't have passwords. [Reset their recovery code](/accounts/recovery-codes/#resetting-a-guests-code) instead.
- **Your own**: you cannot reset your own password from the admin page. Use your account settings instead. You will need your current password.
- **Other owners**: you cannot reset another owner's password. They should instead change their own password. If they have forgotten their password, follow [If an owner forgets their password](#if-an-owner-forgets-their-password).

## If an owner forgets their password

There is no way to reset another owner's password directly so nobody can take over another owner's account in one click. If you have to reset another owner's password, there is a workaround:

1. Change their role to `player` or `organiser`.
2. Reset their password.
3. The person logs in and chooses a new password.
4. Change their role back to `owner`.

:::note

Changing their role back goes last as an expired or lost temporary password cannot be reset while an account is an owner.

:::

:::caution

If you are the only owner and forget your password, there is no way back in through the site. To avoid this, add a [second owner](/self-hosting/first-run/#add-a-second-owner) on the platform. A way to fix this from the server is planned for v1.0.0.

:::
