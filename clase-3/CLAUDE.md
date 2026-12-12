# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Course project (captech-react, "clase-3"): a Vite + React 19 + TypeScript + antd v6 app with React practice exercises (course table and form, `useState`/`useEffect` labs, custom hooks). The git root is the parent folder, which holds one independent project per class (`clase-1`, `clase-2`, `clase-3`).

## Commands

Package manager is **pnpm**.

- `pnpm dev` — Vite dev server (devtools enabled only for `serve`)
- `pnpm build` — `tsc -b`, then `vite build`
- `pnpm exec tsc -b` — type-check only
- `pnpm lint` — ESLint; `pnpm exec eslint <path>` for a single file
- `pnpm preview` — serve the production build

There is no test runner configured.

## Architecture

`main.tsx` > `App.tsx` > `pages/` > `features/` and `shared/`.

- `src/main.tsx` sets up antd: `StrictMode` > `ConfigProvider` (locale `es_ES`; theme tokens go here) > antd `App` (imported as `AntdApp`) > `<App />`.
- `src/App.tsx` is the layout shell. Navigation is an antd `Tabs` with one tab per page; there is no router.
- `src/pages/` composes features and shared components and owns page state (e.g. `CursoPage` holds the course list and passes callbacks down to the table and form). State is local, so there is no persistence or cross-page sharing.
- `src/features/<name>/` — one folder per feature (`components/`, `type.ts`, `data.ts` seed data). Features must not import from each other.
- `src/shared/` — code used by more than one feature (`components/`, `hooks/`, `utils/`). `shared/components/` also holds the reusable demo components.
- `src/hooks/` — custom hooks live here, not in `shared/hooks/` (which is empty).

The main files at the root of `src/` (`main.tsx`, `App.tsx`, `App.css`, `index.css`, `assets/`) must not be restructured.

`react-router` and `@tanstack/react-query` (plus its devtools) are installed but not yet imported or configured.

## Conventions

- Import across folders with the `@/` alias, including the file extension (`@/hooks/useToggle.ts`). The alias is declared in both `vite.config.ts` and `tsconfig.app.json`; keep them in sync.
- Named exports only for components and hooks (`App` is the exception).
- UI text and domain identifiers are in Spanish.
- No `any`, `@ts-ignore` or `@ts-expect-error`. `tsconfig.app.json` enables `verbatimModuleSyntax` (use `import type`), `erasableSyntaxOnly` (no enums or parameter properties) and `noUnusedLocals`/`noUnusedParameters`.
- New files use 4-space indentation and double quotes (existing files are mixed).
- Use `App.useApp()` for `message`/`notification`/`modal` so they inherit theme and locale. Do not import antd CSS (CSS-in-JS).
- Layout classes such as `.stack`, `.acciones` (wrapping button row) and `.page-title` are defined in `src/App.css`; spacing uses the CSS variables there.

## Project slash commands

`.claude/commands/` defines `/crear-componente` (reusable component in `src/shared/components/`) and `/crear-hook` (hook in `src/hooks/` plus a component in `src/shared/components/` that uses it). Follow their rules when creating either by hand.
