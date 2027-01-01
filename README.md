# projectalexandria.github.io

Source of the Project Alexandria documentation website: an onboarding and self-deployment guide, built with [Astro Starlight](https://starlight.astro.build) and published on GitHub Pages at <https://projectalexandria.github.io>.

## Run it locally

Requires Node.js 22 or newer (see `.nvmrc`).

```sh
npm ci && npm run dev
```

The site is served at <http://localhost:4321>.

## Checks

| Command | What it does |
|---|---|
| `npm run build` | Builds the static site into `dist/` |
| `npm run check:links` | Fails if an internal link or anchor in `dist/` does not resolve |
| `npm run check:a11y` | Runs axe-core on every built page in light and dark mode; fails on serious or critical violations |
| `npm test` | Tests the two checks against deliberately broken fixtures in `tests/fixtures/` |

Run `npm run build` first; both checks read `dist/`. `check:a11y` needs a Chromium: run `npx playwright install chromium` once.

CI runs these on every pull request (`.github/workflows/ci.yml`).

## Layout

- `src/content/docs/`: pages (Markdown/MDX). Path pages carry a `path:` frontmatter block, service pages an optional `card:` block.
- `src/components/`: the few Starlight overrides (`Hero`, `PageTitle`, `Pagination`, `Search`) and the `PathRail` and `CatalogueCard` components.
- `src/styles/`: fonts, design tokens and theme. Fonts are bundled from npm (`@fontsource*`); the site makes no external requests.

Contributions go through pull requests; nothing is pushed to `main` directly.
