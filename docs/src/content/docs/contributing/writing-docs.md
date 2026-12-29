---
title: Writing docs
description: Fix or add a page on the OpenCTFP docs site, and check it before opening a pull request.
sidebar:
  order: 6
---

This site is built with [Starlight](https://starlight.astro.build/), and its pages are in Markdown files in the main repo. To set up the project locally, check out [Development setup](/contributing/development-setup/).

:::note

Docs changes don't require a database or `.env` file.

:::

## Fix a small mistake

1. Scroll to the bottom of any page.
2. Click `Edit page`.
3. GitHub walks you through the rest in the browser.

## Add a page

- Pages go in `docs/src/content/docs`.
- The file path becomes the URL.
- Files should be named in lowercase with hyphens separating words, e.g. `writing-docs.md`.
- Any pages with components need to be `.mdx` files, e.g. [`development-setup.mdx`](https://github.com/Proteus-Systems/OpenCTFP/blob/main/docs/src/content/docs/contributing/development-setup.mdx).
- The frontmatter looks like so:

```markdown
---
title: The title of the page
description: A short description of what the page covers, ending with a full stop.
sidebar:
  order: 3
---
```

:::note

`order` sets the page's position in a sidebar group, with lower numbers first.

:::

## Style

- Docs should be written in British English to match the app.
- Guides should be written in short, easy-to-read steps.
- Exact button labels should go in backticks, e.g. `Log in`.
- Link to another page instead of repeating content to ensure that the docs don't fall out of sync.

## Links

- Internal links start and end with `/`, e.g. `/self-hosting/install/`.
- If you are linking to another heading on the same page, just use the `#`, e.g. `#style`.

## Features that aren't released yet

- If you know the version, use the version number, e.g. `:badge[v0.3.0]`.
- If you don't know the version, use `Planned`, e.g. `:badge[Planned]`.
- Badges only work in headings, e.g. `### Event :badge[v0.3.0]`. Otherwise add a note to the line.
- Remove notes and badges once features are released.

## Check your changes

- **`pnpm dev:docs`**: preview the content while you write.
- **`pnpm build:docs`**: try building the page to catch any broken links or errors. Broken links don't show up in `pnpm dev:docs`, so run this before opening a PR.
- **`pnpm check:docs`**: run type checks.
- **`pnpm check:spelling`**: check for typos or American spellings. Add real words it doesn't know to `words` in `docs/cspell.json`, e.g. `popups`.
