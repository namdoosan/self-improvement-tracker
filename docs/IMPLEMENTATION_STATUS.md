# Implementation status

Last updated: 2026-12-11

| Phase | Scope                              | Status |
| ----- | ---------------------------------- | ------ |
| 0     | Foundation: tooling, shell, routes | Done   |
| 1     | Database and routine               | Done   |
| 2     | Content and lessons                | Done   |
| 3     | Quizzes and memory                 | Done   |
| 4     | Critical thinking and English      | Done   |
| 5     | Journal, focus, and vault          | Done   |
| 6     | Gamification and analytics         | Done   |
| 7     | PWA, backup, and release quality   | Done   |

## MVP acceptance criteria (PRD §16)

| Area              | Criterion                                                    | Status | Evidence                                                                |
| ----------------- | ------------------------------------------------------------ | ------ | ----------------------------------------------------------------------- |
| Shell             | All routes load; mouse, touch, keyboard navigation           | Met    | Route tests for every nav item; keyboard flow checked in Edge           |
| Shell             | Responsive desktop, tablet, mobile navigation                | Met    | Screenshots at 1280 / 900 / 390 px                                      |
| Shell             | Light and dark themes persist across reloads                 | Met    | Theme tests; no-flash inline script                                     |
| Shell             | Empty, loading, and error states                             | Met    | Every list/page has them; route error boundaries; database gate         |
| Routine           | Default schedule seeded once                                 | Met    | Seed tests incl. concurrent launches and preserved edits                |
| Routine           | Edit, reorder, enable, disable items                         | Met    | Routine editor tests                                                    |
| Routine           | Full Mode and Minimum Mode                                   | Met    | Per-day mode tests; bonus rules tested                                  |
| Routine           | Completion persists after reload                             | Met    | Unmount/remount tests; real reload in Edge                              |
| Routine           | Habit and workout logs: create, view, edit, delete           | Met    | Habit and workout tests                                                 |
| Learning          | Lessons render all sections and references                   | Met    | Content validation + reader tests                                       |
| Learning          | 90-day map viewable, started from a chosen date              | Met    | Knowledge Academy tests                                                 |
| Learning          | Completed lesson progress persists                           | Met    | Reader tests with remount                                               |
| Learning          | Planned content labelled clearly                             | Met    | Planned day tests; map shows text + icon status                         |
| Learning          | Starter lesson in every major track                          | Met    | Content test over all 8 tracks                                          |
| Learning          | Complete first seven days                                    | Met    | Content test; see the content review note in Phase 2                    |
| Assessment        | Single, multi, true/false score correctly                    | Met    | Scoring unit tests                                                      |
| Assessment        | Explanations and option feedback after submission            | Met    | Component tests; no answers in the page before submission               |
| Assessment        | Daily assessment defaults to 10 questions                    | Met    | Selection and component tests                                           |
| Assessment        | Quiz attempts stored and used in analytics                   | Met    | Repository tests; quiz accuracy on Progress                             |
| Assessment        | Flashcards reviewed and scheduled                            | Met    | Review queue tests                                                      |
| Assessment        | Wrong or low-confidence items return sooner                  | Met    | Scheduling tests                                                        |
| Assessment        | Open-ended reasoning uses a rubric, no AI grading claim      | Met    | Critical Thinking Lab tests and copy                                    |
| English           | Placement completed and estimate stored                      | Met    | Placement tests                                                         |
| English           | CEFR-informed progression visible                            | Met    | English Lab stages                                                      |
| English           | Grammar, vocabulary, reading, speaking, writing model        | Met    | Content types, validation, one activity of each                         |
| English           | Indonesian glossary support                                  | Met    | `lang="id"` notes in lessons, vocabulary, flashcards                    |
| Journal and focus | Journal create, edit, search, delete                         | Met    | Journal tests                                                           |
| Journal and focus | Optional mood check-ins stored locally                       | Met    | Mood tests                                                              |
| Journal and focus | Focus timer start/pause/resume/finish; recovers after reload | Met    | Timer unit tests; remount tests; real reload in Edge                    |
| Journal and focus | Manual distraction logs and weekly trend                     | Met    | Distraction tests                                                       |
| Gamification      | XP only for meaningful activity                              | Met    | XP rules; nothing for opening the app                                   |
| Gamification      | No duplicate XP                                              | Met    | Idempotency tests (double click, repeat, DB unique index)               |
| Gamification      | Achievement unlocks persist                                  | Met    | Progress tests                                                          |
| Gamification      | Dashboard and analytics use stored records                   | Met    | Progress and week-summary tests; empty states                           |
| Gamification      | No metric presented as IQ or clinical assessment             | Met    | Copy on Progress, quizzes, mood, lessons                                |
| Data and offline  | Data persists after closing and reopening                    | Met    | IndexedDB; reload checks in Edge                                        |
| Data and offline  | Export produces a valid versioned JSON backup                | Met    | Export round-trip test                                                  |
| Data and offline  | Import validates and previews before merge/replace           | Met    | Validation tests; Settings tests; rollback test                         |
| Data and offline  | Delete-all-data needs explicit confirmation                  | Met    | Settings test (type DELETE)                                             |
| Data and offline  | Offline launch after a visit                                 | Met    | `scripts/verify_release.py` against the production build                |
| Data and offline  | Starter lessons readable offline                             | Met    | Same script opens a lesson deep link offline                            |
| Data and offline  | No user data sent externally                                 | Met    | No network calls in code; service worker precaches app files only       |
| Quality           | Unit tests: scoring, scheduling, XP, dates, backup           | Met    | All present                                                             |
| Quality           | Component tests for forms and learning interactions          | Met    | 30 test files (unit and component)                                      |
| Quality           | Production build without TypeScript errors                   | Met    | `npm run check`                                                         |
| Quality           | No critical accessibility or runtime errors                  | Met    | axe-core: 0 serious/critical on 25 routes × 2 themes; no console errors |

## Phase 7 — PWA, backup, and release quality

- [x] PWA: web manifest (name, short name, colours, standalone, start URL, scope), real PNG icons
      (192, 512, maskable 512, Apple 180) rendered from the logo
- [x] Service worker (`src/sw.ts`, Workbox `injectManifest`): precaches the app shell, all route
      chunks, and bundled lesson content (42 files, ~880 KiB); SPA routes fall back to the cached
      shell offline; no runtime caching, so no user data or external links are cached
- [x] Update flow: "prompt" mode. A notice offers **Update now** / **Later** and never reloads on
      its own, so a lesson or quiz is not interrupted (quiz drafts are saved anyway). A one-time
      "ready to work offline" notice on first install
- [x] Backup export: every table, with `format`, `formatVersion`, `appVersion`, `schemaVersion`,
      and `exportedAt`; records the export time
- [x] Restore: file size limit, JSON parse, full validation (format, versions, known tables,
      primary keys, duplicates, local-date fields) before anything is written; preview of record
      counts against this device; explicit **Merge** (adds only missing records, never overwrites,
      skips XP already earned) or **Replace** (type `REPLACE`); one transaction, rolled back
      completely on any failure (tested)
- [x] Delete all data: type `DELETE`; clears every table and the theme preference; defaults are
      re-seeded on restart
- [x] Storage: persistent-storage status, request button, and usage estimate, without promising
      that data can never be removed; local-only, not-synced, and not-encrypted explained
- [x] Backup reminder on the dashboard (data present, no export in 14 days, snooze a week)
- [x] Release check script: offline launch plus axe-core scan of 25 routes in both themes

**Verification:** `npm run check` clean. `scripts/verify_release.py` against the production build:
offline launch and offline lesson deep link pass; 0 serious/critical accessibility violations.

**Fixed during verification:** the "Move" and habit "done today" buttons had accessible names that
did not contain their visible text (WCAG 2.5.3); white text on the dark-theme destructive button
was 3.34:1 (now a dark-text token for dark mode); the generated-service-worker mode failed because
the project path contains an apostrophe (switched to `injectManifest`).

**Not included:** Playwright end-to-end tests in `npm run check` (the release script runs with
Python Playwright and Edge instead); listening activities; audio recording. See the README for all
known limitations.

## Phase 6 — Gamification and analytics

- [x] XP rules from PRD §11.2 (lesson 20, quiz 15, review session 10, routine item 5, reflection
      5, Minimum Mode bonus 15) plus 10 for a self-reviewed reasoning response; shown on the
      Progress page
- [x] Idempotency: every reward has a stable `eventKey` with a unique index; awards are written in
      the same transaction as the progress they reward. Tested with simultaneous double clicks,
      repeated submissions, and a direct duplicate insert
- [x] Undoing or skipping a routine item withdraws its 5 XP, so toggling cannot farm XP; the
      Minimum Mode bonus is granted only while the day is in Minimum Mode with every Minimum item
      done. Missed days never remove anything
- [x] Eight named levels (Getting started → Lifelong learner) with progress to the next level
- [x] 14 achievements based on cumulative activity only (no streaks), unlocked automatically and
      persisted in `achievementUnlocks` (unlock dates never change)
- [x] Progress & Analytics from stored records only: KPI tiles, lessons by track (of authored
      lessons), weekly quiz accuracy, recall counts and due items, routine completion (7/30 days),
      workouts, Minimum Mode days, focus minutes per day, self-reported distraction minutes per
      week and by type, English stage and assessment history, achievements, recent XP. Charts are
      single-hue meter lists rendered as tables with every value printed
- [x] Dashboard "This week" summary (learning days, lessons, recalls, focus, level) from real data,
      with an onboarding message when empty
- [x] All placeholder pages removed: every module is built
- [x] Schema v6: `xpTransactions` (`&eventKey`), `achievementUnlocks`

**Verification:** `npm run check` clean, 176 tests. In Edge: recorded a lesson, two routine items,
and a quiz; the Progress page showed 45 XP (20 + 5 + 5 + 15), the unlocked achievements, and
quiz accuracy matching the submitted quiz.

**Fixed during verification:** (1) finishing a lesson was recorded as a "review", inflating the
recall count; initial scheduling is no longer counted. (2) Routine completion counted days
before the learner started using the app as missed (4% shown on day one); rates now start from
the first recorded routine day.

## Phase 5 — Journal, focus, and vault

- [x] Journal: create, edit, delete; optional title; "Use reflection prompts" template (learned /
      unclear / tomorrow); search across title and text; inclusive date range filter; bounded list
- [x] Mood check-in: optional and skippable; five labels; note; descriptive 30-day counts only,
      with no interpretation or diagnosis
- [x] Focus timer: 25/50-minute presets or 1–180 custom; optional task label; start, pause,
      resume, finish now, cancel (confirmed). State is timestamps in `settings`; remaining time is
      always derived from the clock, so it is correct after refresh, a suspended tab, or closing
      the browser. A session that ran out while the app was closed is recorded with its exact
      end time. Recording uses the timer's ID, so two tabs cannot record it twice. Header chip
      while a session runs
- [x] Distraction tracker: manual entries (type, minutes, note), optional daily intention, today's
      total, 7-day table/bar trend, neutral wording, and a clear statement that a browser app cannot
      measure or block other apps
- [x] Knowledge Vault: seven note types, tags, related lesson, source link restricted to http(s)
      (no `javascript:`/`data:` URLs), search, type and tag filters, edit and delete
- [x] "Save a note to the Vault" inside every lesson, prefilled and linked to the lesson
- [x] Schema v5: `journalEntries`, `moodLogs`, `focusSessions`, `distractionLogs`, `savedNotes`

**Verification:** `npm run check` clean twice in a row, 158 tests (timer pause/resume/refresh/
closed-app completion, URL safety, search and date filters, all CRUD flows). In Edge: the focus
timer continued correctly across a real page reload (24:58 → 24:56); journal, vault, and mobile
distraction views checked; no console errors.

**Decisions:** cancelled focus sessions are not recorded; finishing early records the focused
minutes so far as "ended early". The test timeout is 15 s because full-flow component tests
can take over 5 s on a loaded machine.

## Phase 4 — Critical thinking and English

- [x] Visible five-dimension rubric (PRD §7.5) with 1–4 descriptors
- [x] Four original, clearly fictional case exercises (assumptions, evidence, correlation versus
      causation, argument structure and steelmanning), each with an editorial model response
- [x] Exercise flow: write (draft saved as you type) → self-review on every dimension → the model
      response is revealed only after saving; focus areas from the lowest scores; previous
      responses with delete. The UI states that there is no automated or AI grading
- [x] English placement: 22 items across A2–C1 (grammar, vocabulary, reading passage, practical
      use); estimate = highest stage reached with ≥60% without gaps; presented as provisional and
      not a certificate; per-stage results; retake after 28 days; manual stage change at any time
- [x] CEFR-informed stages visible with the current stage; the stage changes only through
      assessment or the learner's choice, never through elapsed days
- [x] Content model and starter activities for grammar (B1), vocabulary (B1, cards with
      Indonesian notes join the review queue), reading (B1, with glossary), speaking (B1,
      timestamp-based plan/speak timer, self-review checklist), writing (B2 argument linked to the
      AI-literacy theme, word count, checklist)
- [x] English activity questions join the question bank, so they appear in daily assessments
- [x] Schema v4: `reasoningResponses`, `englishAssessments`; current stage in `settings`

**Verification:** `npm run check` clean, 138 tests (placement estimate edge cases, rubric
totals, word count, draft persistence, placement → stage → manual change, checklist, timer).
Browser: lab, self-review, model response, English Lab, timer counting from timestamps, mobile.

**Not included:** listening activities. The PRD allows transcript-based alternatives, but none is
authored yet, so none is shown rather than presenting text as audio. Audio recording for speaking
is out of MVP scope (PRD §8.3).

## Phase 3 — Quizzes and memory

- [x] Pure scoring service: single-select, multi-select (all-or-nothing on the complete correct
      set), true/false; unanswered counts as incorrect
- [x] Question renderer: no correct answers, feedback, or explanations in the page before
      submission (checked in the browser); afterwards correctness is shown as text, icon, and colour
- [x] Daily assessment: up to 10 questions from lessons the learner has opened; due questions first,
      then unseen, then not-yet-due; avoids repeating the previous assessment when enough remain;
      answers are saved as a draft and survive refresh; unanswered questions need confirmation
- [x] Lesson quizzes (`/memory/quiz/:lessonId`) linked from every lesson
- [x] Review schedule (reduced SM-2, documented in `services/spaced-repetition/schedule.ts`):
      Again 1 day, Hard 2 days then ×1.2, Good 3 → 7 → ×ease; ease never below 1.3
- [x] Schema v3: `quizAttempts`, `reviewSchedules`, `reviewEvents`, `flashcards`
- [x] Inputs to the schedule: quiz answers (wrong → Again, right but "not sure" → Hard, right →
      Good), first lesson completion (by confidence), first weekly-review rating per lesson,
      and flashcard self-grades. Attempt, schedules, and draft clean-up share one transaction
- [x] Review queue with a session (max 20) mixing flashcards, questions, and lesson recall
- [x] Flashcards: glossary terms unlock when a lesson is opened; user cards with create, edit,
      delete (delete also removes the schedule)
- [x] Quiz history (bounded, "Show older")
- [x] Dashboard "What should I review?" shows the real due count or next due date

**Verification:** `npm run check` clean, 121 tests, including every question type, scheduling
edge cases (month boundary, ease floor, lapses), selection rules, and that wrong or low-confidence
items return sooner. Browser: lesson quiz, feedback view, review session, mobile assessment;
no console errors. Fixed during verification: a wrong selected option was highlighted in the
"correct" colour after submission.

## Phase 2 — Content and lessons

- [x] Typed content model (`src/content/types.ts`): lessons, sections, examples, case studies,
      practical tasks, critical-thinking prompts, references, glossary with Indonesian notes, quiz
      questions (single-select, multi-select, true/false), weekly review activities, curriculum
      days, tech roadmap
- [x] Content validation (`src/content/validate.ts`) run as a test: unique IDs, every lesson has
      objectives, 2+ sections, an example or case, takeaways, 2+ references, a prompt, valid quiz
      references; 90 contiguous curriculum days; authored IDs resolve; https-only source links
- [x] Full 90-day map from PRD §6.4 with stable IDs; planned days use `planned-day-NN` /
      `review-week-NN` and are labelled **Planned**, never shown as lessons
- [x] Authored and self-reviewed content: the complete first week (Days 1–6 lessons and the Day 7
      retrieval review) plus starter lessons for psychology (Day 9) and Tech Academy Week 1;
      every major track has at least one lesson; 46 quiz questions in total
- [x] Safe markdown subset renderer (no raw HTML), with tables and keyboard-scrollable code blocks
- [x] Knowledge Academy: choose/change start date, today's activity, 90-day map grouped by phase
      with dates and status (Available / In progress / Completed / Planned, as text + icon)
- [x] Tech Academy: 12-week roadmap; Week 1 lesson available, later weeks planned (replaced after release, see below)
- [x] Lesson reader: objectives, sections, examples, case study, practical task with hidden
      expected outcome, private prompt response, takeaways, glossary (`lang="id"` notes),
      references, confidence, completion, next activity
- [x] Weekly review: write recall before revealing takeaways, rate recall per lesson, reflection
- [x] Schema v2 adds `lessonProgress`; migration from v1 tested with real data
- [x] Dashboard "What should I learn today?" uses the real start date and progress

**Verification:** `npm run check` clean, 93 tests. All runnable JavaScript examples in the tech
lesson were executed and their output matches the comments. In Edge: started the journey,
completed lesson flow, and opened another lesson with the network disabled (content is bundled
in the route chunk); desktop and mobile checked.

**Content review note:** lessons were written and checked against the cited sources by the
implementing agent (Claude). References were limited to sources whose existence and details are
well established; DOIs were omitted rather than risk an incorrect one. A human subject-matter
review is still recommended before relying on the content.

**Deferred:** quiz rendering and scheduling (Phase 3); offline launch of a closed app (Phase 7
service worker).

## Phase 1 — Database and routine

- [x] Dexie 4 database `clarisca`, schema v1: settings, appMeta, routineTemplates, routineLogs,
      dayModes, habitDefinitions, habitLogs, workoutLogs, indexed by date and foreign IDs
- [x] Typed repositories (`src/database/repositories`); UI reads only through live-query hooks
- [x] One-time seed of the default Full Mode routine (PRD §5), Minimum Mode (PRD §5.2), and
      three habits, guarded by an appMeta key inside a transaction. Later launches never
      overwrite or restore user edits or deletions (tested, including two concurrent launches)
- [x] Database gate: loading state, plain-language errors (private mode, storage full, newer
      version), and notices for a blocked upgrade or an upgrade in another tab
- [x] Today view: done / skip / move to another time that day / undo; Full or Minimum Mode per
      day; progress excludes skipped items from the total, so skipping is never a failure
- [x] Week view (Monday–Sunday) with per-day status and weekly totals
- [x] Routine editor: add, edit, enable/disable, reorder, delete. Deleting asks for confirmation
      and removes that item's history, so disabling is offered as the history-keeping option
- [x] Habits: create, edit, pause, delete; mark today; edit any of the last 7 days (status, note)
- [x] Workouts: create, edit, delete with optional sets, reps, load, duration, notes; bounded
      history with an explicit "Show older workouts" button
- [x] Dashboard "What should I do today?" and the header "Resume today" use real data
- [x] Local-date utilities (DST-safe arithmetic, Monday-based weeks) with tests

**Verification:** `npm run check` clean, 66 tests. In Edge against the dev server: recorded
statuses survive a real reload, Escape closes dialogs, no console errors, desktop and mobile
checked in both themes.

**Decisions:**

- One log per item per day (id `date:itemId`), so repeated clicks update rather than duplicate.
- `workoutLogs.localDate` replaces the PRD field name `date`, matching the other date-keyed tables.
- IDs fall back to `crypto.getRandomValues` because `crypto.randomUUID` is missing on plain-http
  LAN addresses (opening the dev server from a phone).
- Routine notes (`routineLogs.note`) exist in the schema but have no UI yet; habit logs have notes.

## Phase 0 — Foundation

Starting state: the folder contained only `PRD.md` and `CLAUDE_CODE_PROMPT.md`
(no code, no package manager, no git repository), so there was nothing to
preserve or conflict with.

- [x] Vite 8 + React 19 + TypeScript 7 (strict), scaffolded from the official `react-ts` template
- [x] npm as package manager
- [x] Tailwind CSS v4 via `@tailwindcss/vite`; light/dark design tokens (shadcn/ui naming)
- [x] React Router 8 route table with route-level error boundaries and a not-found page
- [x] App shell: labelled sidebar grouped as Today / Learn / Reflect (md+), mobile bottom nav + More screen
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
- The PWA plugin is not installed yet (Phase 7).
- Playwright end-to-end smoke tests (PRD §13.1, optional): to be added once real user flows exist.

## After release: Tech Academy as a self-study topic list

At the user's request, Tech Academy no longer has lessons or quizzes. It lists topics
(`src/content/tech/topics.ts`) in eight categories (foundations, front-end, back-end,
cloud & DevOps, AI & data, security, emerging technology, beyond IT), each with a short
summary and search terms. The user finds their own material and gives each topic a
budget of 10 hours.

- Schema v7 adds `techTopicProgress` (status per topic) and `techStudyLogs` (self-reported
  hours per date). Existing data is untouched.
- Logging time starts a topic; "Mark as done" awards 30 XP once (`tech-topic:<id>`) in the
  same transaction and is revoked if the topic is marked not done.
- Removed: the 12-week roadmap, the JavaScript closures lesson and its questions, and the
  `/tech/:lessonId` route.

## Redesign R1 — Design System v1.0 foundation (2026-12-11)

Source of truth: `docs/DESIGN_SYSTEM.md`, `src/styles/design-system.css`, and
`docs/design-reference.png` (handoff package in `clarisca-design-system/`). The redesign
restyles the existing app; no feature or stored data was removed.

| Step | Scope                                                                  | Status |
| ---- | ---------------------------------------------------------------------- | ------ |
| R1   | Tokens, fonts, layout, navigation, base components, mascot, PWA assets | Done   |
| R2   | Today: dashboard, Habit Tracker (water, mood, period, sleep, habits)   | Done   |
| R3   | Learn hub with search/filters/progress; Learn screens restyled         | Done   |
| R4   | Reflect: journal, focus, vault, progress restyled                      | Done   |
| R5   | Settings, install help, offline verification                           | Done   |

R1 changes:

- Lavender tokens (light/dark) from `design-system.css`, Nunito Variable + DM Mono
  self-hosted via Fontsource; Latin `.woff2` subsets are precached for offline use.
- Shadow tokens are named `--app-shadow-*` in `:root`/`.dark` and bridged to Tailwind's
  `shadow-soft|card|card-hover|float`, so the theme mapping is not self-referential. The
  global baseline sits in `@layer base` so utilities still override it.
- Default border colour is `border-subtle` (decorative); inputs and interactive outlines
  use `border-input` / `border-border` (3:1 non-text contrast).
- Sidebar and bottom nav switch at 1024px (`lg`). Mobile bottom nav: Home, Habits, Learn,
  Reflect, More (floating glass pill). New routes: `/habits`, `/learn`, `/reflect`;
  `/routine/habits` redirects to `/habits`. More lists Daily Routine and Settings.
- Buttons 48px (44px small), pill radius, `secondary` and `destructive` variants. Inputs
  48px. Segmented controls and section tabs are pills with a primary selected item.
  Dialogs are bottom sheets below 1024px.
- Clo, the original mascot (`src/components/shared/Mascot.tsx`), with six poses as inline
  SVG; used in the header, sidebar, page headers, and empty states. Favicon and PWA icons
  redrawn from it.

R2 changes (2026-12-11):

- Schema v8 adds `waterLogs` (per day, goal snapshot), `sleepLogs` (per wake-up date,
  duration derived across midnight), and `periodLogs` (start, optional end, flow,
  symptoms). Adds tables only; existing data is untouched (migration test v7 → v8).
- Mood: eight check-in moods; one check-in per day, edited in place
  (`saveDailyMood`). Older values (`great`, `good`, `neutral`, `low-energy`) stay valid and
  still display. Mood moved from Journal to `/habits/mood`; `/journal/mood` redirects.
- My Habit Tracker (`/habits`): today's x / y (water goal reached, mood, sleep, each active
  habit), "showing up" streak (days with at least one item; an empty today does not break
  it), week calendar with day details, tracker rows, custom habit check-offs, weekly
  totals. Detail screens: water (+1 with double-tap guard, undo, goal, 7-day chart), mood,
  sleep, period (month calendar, legend, estimates with an explicit not-medical /
  not-contraception note, overlap validation), manage habits (`/habits/manage`;
  `/routine/habits` redirects).
- Cycle estimates (`src/services/habits/cycle.ts`): average of up to six recent cycles
  (gaps outside 15–60 days ignored as missed logs), default 28/5 days; fertile window =
  ovulation (next start − 14) − 5 … + 1. Estimates are never shown for past days.
- Home: greeting with Clo, Today's progress hero (tracker x / y, XP earned today), routine
  preview, lesson, review, this week, backup reminder.
- Workout log: optional intensity (easy / moderate / hard); no schema change.
- Not built: water reminders (a web page cannot reliably notify while closed), toasts
  (inline live-region messages are used instead).

R3 changes (2026-12-11):

- Learn hub (`/learn`, in the learning chunk): learning streak (consecutive learning days;
  Tech Academy study logs now count as learning days too), search, category filter (All,
  Tech, Knowledge, Skills), and per-module progress from stored data (topics done, curriculum
  day and completions, exercises answered, English stage and activities, items due).
- Reviews: new Easy grade (4 days, then 10, then ease × 1.3; ease +0.15, max 3.0), shown for
  flashcards; questions and lesson recalls keep three grades. Sessions show a progress bar
  and a per-grade summary at the end.
- Learn module pages have Clo in the header and a back link to Learn; detail pages link
  back to their module.

R4 changes (2026-12-11):

- Progress & Analytics: Level and XP hero card; new Habit consistency section with a
  7D / 30D / 3M / 1Y range: days each tracker item was done and a trend chart (daily for a
  week, weekly up to 3 months, monthly for a year), counted from the first tracked day,
  with text summaries and data tables.
- Journal entries show the mood checked in that day as a tag, and search matches it. No
  schema change: the tag is read from mood logs.
- Reflect pages have Clo in the header and a back link to Reflect.

R5 changes (2026-12-11):

- Settings: Install Clarisca card (the browser's real install prompt where offered,
  captured at startup in `src/app/pwa/install.ts`; manual steps for iPhone, Android and
  desktop; offline-ready status from the service worker), About card (version, tagline,
  privacy and period-estimate notes); delete text lists habit tracker data.
- Offline verified on a production build in Edge: after the service worker took control,
  /habits/water, /learn, a lesson, and /settings opened with the network off.
- `netlify.toml`: build, publish `dist`, SPA redirect, no-cache for the service worker,
  manifest and page, immutable hashed assets. README explains both deploy routes.
- Not done: a language setting. The app is English only; translating every screen is a
  separate project.
