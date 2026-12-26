# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

The package manager is pnpm (pinned via `packageManager`).

```bash
pnpm dev                    # dev server on http://localhost:3000
pnpm build
pnpm start                  # serve the production build
pnpm lint                   # ESLint over the whole project; `pnpm lint <path>` for one file
pnpm exec tsc --noEmit      # type check (no script defined)
```

No test runner is configured.

## Context

This is one project in a course repository (`captech-react`); the git root is the parent directory, and each `clase-*` folder is an independent project with its own dependencies. The companion API is `../clase-06-nextjs-backend` (NestJS). The two are not connected yet, and both default to port 3000, so set `PORT` on one of them to run them together.

The app is currently the `create-next-app` starter: App Router under `src/app`, with `@/*` mapped to `src/*`.

## Next.js configuration that affects how you write code

`next.config.ts` enables `cacheComponents` and `partialPrefetching`, which changes the rendering and caching model:

- Data fetching is dynamic by default. Cache explicitly with the `'use cache'` directive plus `cacheLife` / `cacheTag`.
- Uncached data and request-time APIs (`cookies`, `headers`, `params`, `searchParams`) must be read inside a `<Suspense>` boundary so the static shell can prerender.
- Do not use the `dynamic`, `revalidate`, `fetchCache`, `dynamicParams` or `runtime` route segment exports. Replacements are in `node_modules/next/dist/docs/app/guides/migrating-to-cache-components.md`.
- Routes are hidden with React `<Activity>` on navigation rather than unmounted, so component state persists when the user leaves and returns.

## Styling

Tailwind CSS v4 runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts`; there is no PostCSS config or `tailwind.config`. Theme tokens are defined in `@theme inline` in `src/app/globals.css`, and dark mode follows `prefers-color-scheme`.
