# Security Policy

## Supported versions

OpenCTFP is in early development. Only the **latest release** gets security fixes.

| Version        | Supported |
| -------------- | --------- |
| Latest release | ✅        |
| Older releases | ❌        |

## Reporting a vulnerability

**Please don't report security issues in public GitHub issues, Discord or anywhere else public.**

Report them privately through GitHub instead:
**[Report a vulnerability](https://github.com/Proteus-Systems/OpenCTFP/security/advisories/new)**

Please include:

- What the issue is and what an attacker could do with it
- Steps to reproduce, or a proof of concept
- The version (image tag) and how it's deployed
- Any ideas for a fix, if you have them

## What to expect

OpenCTFP is maintained by one person in their spare time, so these are aims, not guarantees:

- **Acknowledgement** within 7 days
- **An initial assessment** within 14 days
- **A fix or plan** agreed with you before anything is made public

You'll be credited in the advisory and release notes, unless you'd rather not be.

## Scope

In scope:

- The OpenCTFP platform and its official Docker image
- Auth, roles, sessions, flag signing and redemption, instance access gating, and anything that lets a player affect other players or the host

Out of scope:

- **Challenges inside an event.** Breaking those is the point of a CTF! Report problems to the event organiser instead
- Issues in your own deployment setup (reverse proxy, firewall, host OS)
- Denial of service through very high traffic

## Known risks for self-hosters

- The platform container mounts the **Docker socket**, which is root-equivalent on the host. Run OpenCTFP on a dedicated machine or VM, not alongside things you care about.
