# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Course project (captech-react, "clase-2"): a Vite + React 19 + TypeScript app. `src/App.tsx` is still the stock Vite demo page.

## Architecture

The main files stay at the root of `src/` (`main.tsx`, `App.tsx`, `App.css`, `index.css`, `assets/`) and must not be restructured. New code goes in feature-based folders:

- `features/<name>/` — one folder per feature, with its own components, CSS and assets. Features must not import from each other.
- `shared/` — code used by more than one feature (`components/`, `hooks/`, `utils/`).

The folders are currently empty (kept with `.gitkeep`).

`src/main.tsx` is the entry point and configures antd v6: `StrictMode` > `ConfigProvider` (Spanish locale `antd/locale/es_ES`; put theme tokens here) > antd `App` (imported as `AntdApp` to avoid clashing with the local `App`) > `<App />`.

- Because of the antd `App` wrapper, use `App.useApp()` for `message`/`notification`/`modal` so they inherit the theme and locale.
- antd v6 uses CSS-in-JS: do not import any antd CSS file. No React 19 compatibility patch is needed.

## Commands

Package manager is **pnpm** (`pnpm-lock.yaml`).

- `pnpm dev` — start the Vite dev server (devtools plugin is enabled only for `serve`, see `vite.config.ts`)
- `pnpm build` — type-check with `tsc -b` (project references: `tsconfig.app.json`, `tsconfig.node.json`), then `vite build`
- `pnpm lint` — ESLint (flat config in `eslint.config.js`, with react-hooks and react-refresh plugins)
- `pnpm preview` — serve the production build

There is no test runner configured.

## Notes

- Uses `@vitejs/plugin-react` (Oxc-based, not Babel/SWC); React Compiler is not enabled.
- Static SVG sprites referenced in `App.tsx` (`/icons.svg#...`) live in `public/`.
