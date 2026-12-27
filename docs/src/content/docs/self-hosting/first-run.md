---
title: First run
description: Create the owner account and finish setting up your OpenCTFP server.
sidebar:
  order: 4
---

This page covers creating the first owner account and what to do straight after.

## Create the owner account

When you first open your domain on a fresh install, you will be automatically sent to the setup page. Enter a display name, email and password.

:::note

OpenCTFP never sends email, so the email address is only a login name. It doesn't need to be a real inbox, but you do need to remember it.

:::

:::caution[Do this before going public]

Until an owner exists, anyone who can reach the site can make the first owner account. If two people submit the form at the same time, only one becomes owner. The other sees "Setup has already been completed."

:::

## After setup

Once the initial setup has been completed, the setup page is disabled permanently and will show a `404` error. You will now be able to manage users and roles from the admin pages on your new account.

## Add a second owner

Owners' passwords cannot be reset from the admin pages, so if you're the only owner and forget yours, there's no way back in through the site. To add one, have someone you trust sign up, then change their role to owner in the admin pages. Owners have full control, so choose carefully. If you do forget your password, another owner will have to demote you, reset your password and then promote you back to owner once you have reset the temporary password you are given.
