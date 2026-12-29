---
title: Concepts
description: A glossary of the terminology used across the documentation.
sidebar:
  order: 2
---

A brief overview of the main concepts used throughout the docs. Many pages will link back here to explain the terms they use.

## People and roles

### Owner

A user who has full control over the platform and its users. They have the [ability](/accounts/managing-users/) to ban, change roles, reset other users’ passwords and delete user accounts. The first one is created during the setup process. There can be more than one owner, but there must always be at least one active owner.

### Organiser :badge[v0.3.0]

A user who can run their own events and only sees their events. The role is granted by an owner. If an organiser is deleted or demoted, their events move to the owner who did it; events are never deleted.

### Player

The default role for every new account. They can join and participate in [events](/getting-started/concepts/#event) and solve [challenges](/getting-started/concepts/#challenge).

### Who can do what?

| Action                             | Player | Organiser | Owner |
| ---------------------------------- | ------ | --------- | ----- |
| Join other people’s events         | ✓      | ✓         | ✓     |
| Create and manage their own events | ✗      | ✓         | ✓     |
| Manage users                       | ✗      | ✗         | ✓     |

:::caution

Owners and organisers can never join an event they own as a player.

:::

## Accounts

### Full account

Accounts with a name, email and password. They keep their event history and appear on the [global leaderboard](/getting-started/concepts/#global-leaderboard).

:::note

The email is only a login name; nothing is ever sent to it. If you forget your password, ask an owner to [reset it](/accounts/resetting-a-password/) for you.

:::

### Guest account

An account with a display name only, no email. These accounts do not show on the [global leaderboard](/getting-started/concepts/#global-leaderboard) and are linked to only one [event](/getting-started/concepts/#event). They can [upgrade to a full account](/accounts/upgrading-a-guest-account/) at any time, keeping their history. Guest accounts can only be [players](/getting-started/concepts/#player).

:::note

Guests are shown a [recovery code](/accounts/recovery-codes/) once when they create their account, which they should download to get back into their account from another device or if they clear their cookies.

:::

### Which account should I make?

| What you want to get out of OpenCTFP                                                                                                                    | Account type to make |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| If you want to join an event quickly and easily and are not bothered about keeping your scores between events.                                          | Guest account        |
| If you want to join for multiple events and don’t want to make multiple accounts                                                                        | Full account         |
| If you want to see your score across multiple events and track your progress on the [global leaderboard](/getting-started/concepts/#global-leaderboard) | Full account         |

## Events and challenges

### Event :badge[v0.3.0]

A CTF with a start, end, join code and a set of [challenges](/getting-started/concepts/#challenge). It has multiple states: draft → scheduled → live ⇄ paused → ended → revealed.

### Challenge :badge[v0.3.0]

One task with points, a category and optional hints. Hints can be free or cost points; the [organiser](/getting-started/concepts/#organiser) chooses per [event](/getting-started/concepts/#event).

### Challenge package :badge[Planned]

A Docker image with a `ctf.yaml` manifest. The organiser enters an image reference and the challenges fill themselves in. Organisers can then edit points and hints of the filled in challenges.

## Instances and flags

### Instance :badge[Planned]

Each player’s own copy of a challenge in its own Docker container so nobody can break each other’s instances. If players break their instance, they can click “Delete & respawn” to get a fresh one.

### Flag :badge[Planned]

Proof that a player solved a [challenge](/getting-started/concepts/#challenge). Each flag is unique to the player and their instance, so copied flags only credit the person they belong to. Flags redeem automatically when found, or can be pasted into the submit box. Flags have a prefix like `openctfp{…}`; each event has its own flag prefix.

### First blood :badge[Planned]

The first solve of a [challenge](/getting-started/concepts/#challenge) in an [event](/getting-started/concepts/#event). It appears on the projector view and is kept in the results.

## Scoring :badge[Planned]

Scores are calculated as points minus hint costs. A tie goes to whoever made their last solve first.

## Global leaderboard :badge[Planned]

A leaderboard showing players’ points across all revealed [events](/getting-started/concepts/#event) with “counts towards global” turned on. Only [full accounts](/getting-started/concepts/#full-account) are shown. Players can choose to hide themselves from the leaderboard.

From here you can [get started](/getting-started/quick-start/) straight away or try [self-hosting](/self-hosting/).
