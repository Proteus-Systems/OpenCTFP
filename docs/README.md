# OpenCTFP docs

The source for [docs.openctfp.uk](https://docs.openctfp.uk), built with [Starlight](https://starlight.astro.build).

## Running the docs locally

Run these from the root of the repo, not from `docs/`:

| Command                      | What it does                                         |
| ---------------------------- | ---------------------------------------------------- |
| `pnpm install`               | Installs everything, including the docs dependencies |
| `pnpm dev:docs`              | Starts the docs at `http://localhost:4321`           |
| `pnpm build:docs`            | Builds the site and checks every internal link       |
| `pnpm --filter docs preview` | Serves the built site                                |
| `pnpm check:docs`            | Runs Astro's type checks                             |

Broken links only show up in `pnpm build:docs`, so run it before opening a PR.

## Adding a page

Pages live in `src/content/docs/`, and the file path becomes the URL. For example, `self-hosting/configuration.md` is served at `/self-hosting/configuration/`.

- Use lower case file names with hyphens.
- Give every page a `title` and a `description`.
- Set `sidebar.order` to choose where a page appears in its section. New pages are added to the sidebar automatically.
- Write in British English.

## Features that aren't released yet

The docs are built from `main`, so they can be ahead of the latest release. Add a badge to the heading of anything that hasn't been released:

```md
### Event :badge[v0.3.0]

### Instance :badge[Planned]
```

Use the version number if you know which release it's coming in, or `Planned` if you don't. Remove the badge once it's released.
