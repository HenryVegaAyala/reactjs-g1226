# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Context

Course project (Captech React, session 4). UI text, identifiers and domain names are in **Spanish** (`Tarea`, `crearTarea`, `TareasPage`); keep that convention. Package manager is **pnpm**.

Stack: React 19, Vite 8, TypeScript 7, Ant Design 6 (+ `@ant-design/icons`), zod 4. `zustand` is still in `package.json` but is not used and should not be: shared state goes through React Context + Provider only (see Architecture). Lint with Oxlint (not ESLint), configured in `.oxlintrc.json` (`react/rules-of-hooks` is an error, `react/only-export-components` a warning).

## Commands

```bash
pnpm dev                 # Vite dev server
pnpm build               # tsc -b && vite build (type errors fail the build)
pnpm lint                # oxlint
pnpm test                # Vitest once (jsdom); exits 1 with "No test files found" while there are none
pnpm test:watch
pnpm test:coverage       # V8 coverage
pnpm test:e2e            # Playwright: both "chromium" (dev :5180) and "prod" (preview :4173) projects
pnpm test:e2e:prod       # only the production-preview project

# Single test
pnpm vitest run src/path/to/file.test.tsx
pnpm vitest run -t "nombre del test"
pnpm playwright test e2e/file.spec.ts --project=chromium

# Type-check only
npx tsc -p tsconfig.app.json --noEmit
```

## Testing conventions

- Unit tests live next to sources as `src/**/*.{test,spec}.{ts,tsx}`; e2e tests in `e2e/`. Currently there are no unit tests and the `e2e/` folder does not exist yet.
- `src/test/setup.ts` registers jest-dom matchers, runs RTL `cleanup`, and stubs `window.matchMedia` (jsdom lacks it and antd needs it). jsdom also lacks `ResizeObserver` (used by antd `Input.TextArea`), which is not stubbed yet. `tsconfig.app.json` declares `vitest/globals` types, but `globals` is not enabled in `vite.config.ts`, so import `test`/`expect`/`vi` from `vitest` explicitly.
- Playwright starts its own servers (`vite --port 5180` and `build && vite preview --port 4173`).

## Architecture

- `src/main.tsx` → `<Providers>` (`src/app/providers/providers.tsx`: antd `ConfigProvider` with `es_ES` locale + antd `App`) → `src/app/App.tsx`.
- **No router.** `App.tsx` holds the current page key in `useState` and passes it to `AppLayout` (`src/shared/components/AppLayout.tsx`), whose sider `Menu` calls `onNavigate(key)`. Menu keys (`dashboard`, `tasks`, `users`, `settings`) are defined in `AppLayout`; `App` renders the matching page (`tasks` → `src/page/TareasPage.tsx`). Adding a section means updating both the menu items and the switch in `App`.
- **Feature folders** under `src/features/<feature>/` with `model/` (zod schema + types), `context/`, `components/`, `utils/`, and an `index.ts` barrel that is the feature's public API (outside code imports from `@/features/<feature>` only). State is shared via React Context only — no zustand stores or selector functions. The `tareas` feature:
  - `model/tarea.ts` — `tareaSchema` (zod) and `Tarea` / `TareaInput` types.
  - `context/TareasProvider.tsx` — `TareasProvider` (in-memory CRUD with `useState` — no reducers, validates with `tareaSchema.parse`).
  - `context/TareasContext.ts` — the context object, its value type, and the `useTareas()` hook.
  - `components/` — `FormularioTarea`, `ListaTareas`, `TareaItem` (each reads what it needs from `useTareas()`).
  - `utils/reglaZod.ts` — adapts a zod field schema to an antd `FormRule`.
  - The hook/context are kept in a separate file from the provider component because Oxlint's `react/only-export-components` warns (Fast Refresh) when a `.tsx` exports non-components. Follow the same split for new contexts.
- Path alias `@/*` → `src/*` is configured in both `vite.config.ts` and `tsconfig.app.json`.
- TS is strict-ish: `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly` (no `enum`, no parameter properties, no namespaces), `verbatimModuleSyntax` (use `import type` for type-only imports).
