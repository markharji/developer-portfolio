# Mark Harji Quine Mating: portfolio

Personal site built with Next.js (App Router), TypeScript, Tailwind CSS v4 and Motion.

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Static export to `out/` |
| `npm run typecheck` | Strict TypeScript check |
| `npm run test:e2e` | Playwright checks at 390px and 1440px against `out/` (build first) |

## Change the content

Everything the site says lives in `src/data/portfolio.ts`.

Links still set to `PLACEHOLDER_URL` are hidden on the site. Replace them in `PROFILE_LINKS`
(LinkedIn, resume PDF) and `PROJECT_LINKS` (live site and repo per project) and they appear.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which type-checks, builds, runs the browser
checks and publishes to GitHub Pages. The deploy only happens if every check passes.
Repository setting needed once: Settings, Pages, Source: GitHub Actions.

### Deploy without GitHub Actions

`npm run deploy` builds the static site on your machine and pushes it to the `gh-pages` branch.
To serve that branch: Settings, Pages, Source: Deploy from a branch, `gh-pages`, `/ (root)`.
