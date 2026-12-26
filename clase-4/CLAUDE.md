# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Context

Course project (Captech React, session 4). UI text, identifiers and domain names are in **Spanish** (`Tarea`, `crearTarea`, `TareasPage`); keep that convention. Package manager is **pnpm**.

Stack: React 19, React Router 8, Vite 8, TypeScript 7, Ant Design 6 (+ `@ant-design/icons`), zod 4. State management: the `tareas` feature uses React Context + Provider; the `usuarios` feature uses a **zustand** store (see Architecture). Lint with Oxlint (not ESLint), configured in `.oxlintrc.json` (`react/rules-of-hooks` is an error, `react/only-export-components` a warning).

## Commands

```bash
pnpm dev                 # Vite dev server
pnpm build               # tsc -b && vite build (type errors fail the build)
pnpm lint                # oxlint
pnpm test                # Vitest once (jsdom), runs test/unit
pnpm test:watch
pnpm test:coverage       # V8 coverage
pnpm test:e2e            # Playwright: both "chromium" (dev :5180) and "prod" (preview :4173) projects
pnpm test:e2e:prod       # only the production-preview project

# Single test
pnpm vitest run test/unit/file.test.ts
pnpm vitest run -t "nombre del test"
pnpm playwright test test/e2e/file.spec.ts --project=chromium

# Type-check only
npx tsc -p tsconfig.app.json --noEmit
```

## Testing conventions

- Tests live in the root `test/` folder: unit tests in `test/unit/**/*.{test,spec}.{ts,tsx}` (Vitest `include`), e2e tests in `test/e2e/` (Playwright `testDir`). The README's "beside source files in `src`" / "`e2e`" note is outdated; the configs are authoritative. Unit tests import app code via the `@/` alias (e.g. `@/features/usuarios`). `test/unit/` does not exist yet, so `pnpm test` currently finds no files (Vitest exits non-zero). When testing the zustand store, reset it in `beforeEach` with `useUsuariosStore.setState(useUsuariosStore.getInitialState(), true)`.
- E2E example: `test/e2e/usuarios.spec.ts`. It locates form fields via `getByRole('form').getByLabel(...)` (to avoid clashing with table headers) and antd select options via `.ant-select-item-option[title=...]`. State is in memory, so each test starts with a fresh `page.goto`.
- CI (`.github/workflows/sesion-4-tests.yml`) runs unit and e2e as separate matrix jobs, sequentially and stopping at the first failure: `pnpm vitest run --no-file-parallelism --bail=1` and `pnpm exec playwright test --workers=1 --max-failures=1` (Chromium only, pnpm 11, Node 24). The "Pruebas OK" job is the required check.
- `test/setup.ts` registers jest-dom matchers, runs RTL `cleanup`, and stubs `window.matchMedia` (jsdom lacks it and antd needs it). jsdom also lacks `ResizeObserver` (used by antd `Input.TextArea`), which is not stubbed yet. `tsconfig.app.json` includes `test/unit` and `test/setup.ts` and declares `vitest/globals` types, but `globals` is not enabled in `vite.config.ts`, so import `test`/`expect`/`vi` from `vitest` explicitly.
- Playwright starts its own servers (`vite --port 5180` and `build && vite preview --port 4173`).

## Architecture

- `src/main.tsx` → `<Providers>` (`src/app/providers/providers.tsx`: antd `ConfigProvider` with `es_ES` locale + antd `App`) → `src/app/App.tsx`.
- **Routing: React Router** (`react-router`, data router). `src/app/App.tsx` renders `<RouterProvider>` with the router from `src/app/router.tsx` (`createBrowserRouter`). The root route's element is `AppLayout` (`src/shared/components/AppLayout.tsx`), which renders the active page in `<Outlet />`; its sider `Menu` keys are the route paths (`/`, `/tareas`, `/usuarios`, `/configuracion`), it navigates with `useNavigate` and derives the selected item and breadcrumb from `useLocation`. Each section is a page component in `src/page/` (`DashboardPage`, `TareasPage`, `UsuariosPage`, `ConfiguracionPage`, plus `NoEncontradaPage` for the `*` route). `/usuarios` is lazy-loaded via the route's `lazy` (returns `{ Component }`) so the zustand chunk is split out; the other pages are imported eagerly. Adding a section means a new page, a child route in `router.tsx`, and a menu item in `AppLayout`.
- **Feature folders** under `src/features/<feature>/` with `model/` (zod schema + types), `context/` or `store/`, `components/`, and an `index.ts` barrel that is the feature's public API (outside code imports from `@/features/<feature>` only). The `tareas` feature (React Context):
  - `model/tarea.ts` — `tareaSchema` (zod) and `Tarea` / `TareaInput` types.
  - `context/TareasProvider.tsx` — `TareasProvider` (in-memory CRUD with `useState` — no reducers, validates with `tareaSchema.parse`).
  - `context/TareasContext.ts` — the context object, its value type, and the `useTareas()` hook.
  - `components/` — `FormularioTarea`, `ListaTareas`, `TareaItem` (each reads what it needs from `useTareas()`).
  - The hook/context are kept in a separate file from the provider component because Oxlint's `react/only-export-components` warns (Fast Refresh) when a `.tsx` exports non-components. Follow the same split for new contexts.
- The `usuarios` feature (zustand, no Provider):
  - `model/usuario.ts` — `usuarioSchema` (nombre, email, rol ∈ `ROLES`) and `Usuario` / `UsuarioInput` / `Rol` types.
  - `store/usuariosStore.ts` — `useUsuariosStore` (`create` from zustand; CRUD + `editandoId`, validates with `usuarioSchema.parse`, rejects duplicate emails by throwing) and `useUsuarioEnEdicion()`. Components subscribe with one selector per value/action (`useUsuariosStore((s) => s.x)`).
  - `components/` — `FormularioUsuario`, `ListaUsuarios` (antd `Table`).
- `src/shared/utils/reglaZod.ts` — adapts a zod field schema to an antd `FormRule`; shared by both features.
- Path alias `@/*` → `src/*` is configured in both `vite.config.ts` and `tsconfig.app.json`.
- TS is strict-ish: `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly` (no `enum`, no parameter properties, no namespaces), `verbatimModuleSyntax` (use `import type` for type-only imports).
