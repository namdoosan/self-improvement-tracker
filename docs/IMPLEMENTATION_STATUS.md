# Implementation status

Last updated: 2026-12-07

| Phase | Scope                              | Status      |
| ----- | ---------------------------------- | ----------- |
| 0     | Foundation: tooling, shell, routes | Done        |
| 1     | Database and routine               | Not started |
| 2     | Content and lessons                | Not started |
| 3     | Quizzes and memory                 | Not started |
| 4     | Critical thinking and English      | Not started |
| 5     | Journal, focus, and vault          | Not started |
| 6     | Gamification and analytics         | Not started |
| 7     | PWA, backup, and release quality   | Not started |

## Phase 0 — Foundation

Starting state: the folder contained only `PRD.md` and `CLAUDE_CODE_PROMPT.md`
(no code, no package manager, no git repository), so there was nothing to
preserve or conflict with.

- [x] Vite 8 + React 19 + TypeScript 7 (strict), scaffolded from the official `react-ts` template
- [x] npm as package manager
- [x] Tailwind CSS v4 via `@tailwindcss/vite`; light/dark design tokens (shadcn/ui naming)
- [x] React Router 8 route table with route-level error boundaries and a not-found page
- [x] App shell: desktop sidebar (lg+), collapsible icon rail (md), mobile bottom nav + More screen
- [x] Header with local date, greeting, theme toggle, and an offline indicator (live region)
- [x] Theme: light / dark / match system; persisted; applied before first paint (no flash)
- [x] Every nav item routes to a real page; unbuilt modules show an honest "planned for phase N" state
- [x] Dashboard empty state with no fake statistics
- [x] Accessibility: skip link, `aria-current`, focus moved to the page heading on navigation,
      document titles, visible focus ring, 44px touch targets, reduced-motion support
- [x] Lint (oxlint incl. jsx-a11y), Prettier, Vitest + React Testing Library
- [x] README with setup and scripts

### Verification (2026-12-07)

- `npm run check`: lint clean, formatting clean, 28 tests passing, production build succeeds
- Manual check in Edge against the production build (`vite preview`): screenshots at 1280px,
  900px, and 390px in both themes; keyboard flow (skip link → main, sidebar link → focus on
  new page heading); deep-link reload; no console errors or warnings
- Contrast of theme token pairs computed: all text pairs ≥ 5.8:1 in both themes. Gold fails
  3:1 on light surfaces and is restricted to decoration.

### Decisions and assumptions

- **oxlint instead of ESLint:** it is the current Vite template default; the jsx-a11y and
  React hooks rules are enabled.
- **shadcn/ui:** tokens and `cn()` follow its conventions; the CLI isn't run until a phase
  needs a complex component (dialog, select, etc.), to avoid unused dependencies.
- **System fonts** (serif headings, sans body): no web-font requests, for privacy and offline use.
- **Theme in `localStorage`:** permitted by PRD §13.4 for small, non-critical preferences;
  all user data goes to IndexedDB from Phase 1.
- **Mobile bottom nav:** Today, Routine, Learn, Review, and More, matching PRD §1's three
  daily questions; all other modules and Settings appear on `/more`.
- **Routes are not lazy-loaded yet:** placeholders are tiny. Real feature pages will be
  added with `lazy` in their phases (PRD §14.1).

### Deferred to later phases (not missing)

- Sub-routes `/tech/:lessonId`, `/knowledge/:lessonId` (Phase 2) and `/english/placement`
  (Phase 4). Until then they show the not-found page.
- The global "Resume today / Continue learning" action (PRD §4.3) arrives with Phase 1–2, once
  there is something real to resume; a button now would be dead or misleading.
- Dexie and the PWA plugin are not installed yet (Phases 1 and 7).
- Playwright end-to-end smoke tests (PRD §13.1, optional): to be added once real user flows exist.
