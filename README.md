<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/openctfp-mark-dark.svg">
  <img src="public/brand/openctfp-mark-light.svg" alt="" width="96" height="96">
</picture>

# OpenCTFP

[![Release](https://img.shields.io/github/v/release/Proteus-Systems/OpenCTFP?include_prereleases&label=release)](https://github.com/Proteus-Systems/OpenCTFP/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Discord](https://img.shields.io/badge/Discord-join-5865F2?logo=discord&logoColor=white)](https://discord.openctfp.uk)

Self-hosted CTF platform: per-player Docker instances, signed access, auto flag redemption, live leaderboard and podium reveal.

> ⚠️ **Early alpha.** OpenCTFP is under active development and not ready for real events yet. See the [roadmap](https://github.com/orgs/Proteus-Systems/projects/1) for progress.

## Features

### **Available now**

- 🐳 Runs from a single Docker image (published to GHCR)
- 🧙 First-run setup wizard, with no default admin credentials
- 👥 Accounts with owner / organiser / player roles
- 🛠️ Owner admin: user management, bans, password resets and an audit log
- 🎟️ Guest accounts for quick sign-up at events, with recovery codes and upgrades to a full account

### **In progress (v0.3.0)**

- 🏁 Events and challenges created by organisers, joined with a code

### **Planned**

- 🚩 Per-player signed flags with automatic redemption, hints and scoring
- 📊 Live leaderboard, event timer, pause/resume
- 📽️ Projector host mode, first-blood callouts and a podium reveal
- 📦 Per-player Docker challenge instances with isolated networking
- 🔐 Signed access gating to challenge instances

## Quick start

> Requires Docker (or Podman) with Compose.

1. Download [`docker-compose.yml`](https://github.com/Proteus-Systems/OpenCTFP/releases/latest/download/docker-compose.yml) and [`env.example`](https://github.com/Proteus-Systems/OpenCTFP/releases/latest/download/env.example) from the latest release
2. Copy `env.example` to `.env` and fill it in
3. Start it:

   ```sh
   docker compose up -d
   ```

4. Open the platform in your browser and follow the setup wizard to create the owner account

The docs are at [docs.openctfp.uk](https://docs.openctfp.uk). The self-hosting guide is still being written, so for now follow the steps above.

## Community

Join the [OpenCTFP Discord](https://discord.openctfp.uk) to get help with self-hosting, report bugs, suggest features, share your events and follow development.

- 🐞 Bug reports posted in `#bug-reports` sync straight to GitHub issues
- 🔒 Found a security issue? Please **don't** post it on Discord or in a public issue. Use [private vulnerability reporting](https://github.com/Proteus-Systems/OpenCTFP/security/advisories/new) instead

## Contributing

Contributions are welcome! Check the [`good first issue`](https://github.com/Proteus-Systems/OpenCTFP/labels/good%20first%20issue) label, or ask in the Discord.

- Branches: `feature/`, `fix/` or `chore/` + `<issue>-<short-description>`
- Before opening a PR: `pnpm check`
- Staged files are linted and formatted automatically when you commit. The hook is set up by `pnpm install`; if it doesn't run, use `pnpm run prepare`

## License

[MIT](LICENSE)
