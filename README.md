# Clarisca 2.0

A local-first personal growth and learning web app: daily routine, structured
learning tracks, critical thinking, English practice, and spaced review.

> Learn something. Think about something. Remember something. Every day.

- **Product spec:** [`PRD.md`](./PRD.md) (source of truth)
- **Build instructions:** [`CLAUDE_CODE_PROMPT.md`](./CLAUDE_CODE_PROMPT.md)
- **Build progress:** [`docs/IMPLEMENTATION_STATUS.md`](./docs/IMPLEMENTATION_STATUS.md)

Unbuilt modules are labelled with the build phase that delivers them; see the
status document for what works today.

## Privacy

Single-user and local-first. No account, no backend, no analytics, no AI API.
Everything you record stays in this browser's IndexedDB storage and is not
synced between devices.

## Requirements

- Node.js 22 or newer (developed on Node 22.23)
- npm 10 or newer

## Setup

```bash
npm install
npm run dev        # http://localhost:5173
```

## Scripts

| Script                 | What it does                                            |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Start the Vite dev server                               |
| `npm run build`        | Typecheck, then build for production into `dist/`       |
| `npm run preview`      | Serve the production build locally                      |
| `npm run typecheck`    | TypeScript project check (`tsc -b`)                     |
| `npm run lint`         | Lint with oxlint (React, hooks, TypeScript, jsx-a11y)   |
| `npm run format`       | Format with Prettier                                    |
| `npm run format:check` | Verify formatting                                       |
| `npm test`             | Run unit and component tests once (Vitest + RTL)        |
| `npm run test:watch`   | Run tests in watch mode                                 |
| `npm run check`        | Lint + format check + tests + production build (all CI) |

## Stack

React 19 · TypeScript 7 · Vite 8 · Tailwind CSS v4 · React Router 8 ·
Lucide icons · Vitest + React Testing Library · oxlint · Prettier.

Dexie stores user data in IndexedDB. A Vite PWA plugin arrives in Phase 7.

## Project structure

```text
src/
  app/
    layouts/      App shell: sidebar, bottom nav, header
    pages/        Shell-level pages (More, Not found)
    providers/    Theme provider and context
    router/       Route table
    navigation.ts Single source for nav items, labels, and planned scope
  components/
    shared/       App-specific building blocks (PageHeader, placeholders, errors)
    ui/           Generic primitives following shadcn/ui conventions
  database/       Dexie schema, seed, and typed repositories (the only IndexedDB access)
  features/       One folder per module: pages and feature hooks
  hooks/          Reusable React hooks
  lib/            Pure utilities (theme, local dates, ids, class names)
  services/       Pure business logic (scheduling, summaries, validation), unit-tested
  test/           Test setup and render helpers
```

Schema changes add a new Dexie version in `src/database/db.ts`. Released
versions are never edited, so existing user data migrates forward.

## Conventions

- Import from `src` with the `@/` alias.
- Design tokens live in `src/index.css` and use shadcn/ui variable names
  (`--background`, `--primary`, ...), plus `--sage` and `--gold`.
  `--gold` is decorative only and must not carry text or meaning.
- Date keys use the device's local date (`toLocalDateKey`), never `toISOString()`.
- Every route needs a page `<h1>` rendered through `PageHeader`; the layout
  focuses it after navigation and it sets the document title.
