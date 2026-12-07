# Claude Code Build Instructions — Clarisca 2.0

You are the senior engineer responsible for implementing **Clarisca 2.0**, a local-first personal growth and learning web app.

## 1. Read before coding

1. Read `PRD.md` completely.
2. Inspect the existing repository, package manager, scripts, and conventions before editing anything.
3. If the repository already contains an application, preserve working code and adapt it carefully. Do not overwrite files blindly.
4. Treat `PRD.md` as the product source of truth. When a detail is not specified, choose the simplest maintainable solution and document the assumption.
5. Do not begin by generating the entire application in one pass. Follow the implementation phases below and keep the project runnable after every phase.

## 2. Product constraints

- This is a **single-user, local-first application**.
- There is **no backend, no authentication, no cloud sync, and no AI API in the MVP**.
- Core content and core learning flows must work offline after the app has been loaded/cached.
- Use IndexedDB through Dexie for core user data. Do not use `localStorage` as the primary database.
- Do not add API keys, secrets, analytics trackers, or third-party data collection.
- Do not invent lesson references, papers, authors, DOIs, dates, or quotations.
- Do not display fake progress metrics or placeholder statistics as real user data.
- Do not claim that the app measures IQ, diagnoses a condition, or prevents dementia.
- Do not use punitive streak mechanics or shame-based copy.
- Do not implement automatic social-media tracking or blocking. Distraction tracking is manual in the MVP.
- Keep user journal entries, mood logs, quiz attempts, and notes on-device.

## 3. Required stack

Use compatible stable releases available at implementation time:

- React + TypeScript
- Vite
- Tailwind CSS v4
- shadcn/ui patterns/components where appropriate
- React Router
- Dexie.js / IndexedDB
- React Context and local component state; add a state library only if clearly justified
- Vitest + React Testing Library
- PWA support through a Vite-compatible service-worker plugin
- Lucide icons

Before installing packages, check compatibility with the existing project. Do not downgrade or replace working dependencies without a reason. Avoid unnecessary dependencies.

## 4. Design direction

Create a calm, premium editorial learning dashboard.

**Light mode:** warm ivory surfaces, deep navy text, muted sage accents, restrained warm-gold details.  
**Dark mode:** deep navy/charcoal surfaces, warm cream text, muted sage accents, restrained amber details.

Design requirements:

- responsive desktop, tablet, and mobile layouts;
- persistent desktop sidebar, collapsible tablet navigation, compact mobile bottom navigation;
- readable typography and clear hierarchy;
- generous whitespace and restrained card decoration;
- subtle transitions and reduced-motion support;
- no infinite scrolling;
- clear loading, empty, error, and offline states;
- accessible labels, focus states, semantic structure, and keyboard interactions.

Do not spend the first phase polishing decorative details. Build the layout system and tokens first, then refine it after the functional modules work.

## 5. Architecture rules

Use the separation described in the PRD:

1. UI/routes/components
2. Feature hooks and feature-level logic
3. Application services
4. Typed repositories
5. Dexie/IndexedDB persistence
6. Bundled versioned content packs

Rules:

- Keep database access out of presentation components.
- Keep scoring, scheduling, XP, analytics, and backup logic in testable services.
- Use stable IDs for lessons, questions, content packs, and achievements.
- Use Dexie schema versions and migrations.
- Seed default routines only once and never overwrite user customisations on later launches.
- Use transactions when updating related progress and XP records.
- Make XP rewards idempotent with a unique event key.
- Keep content packs independent of user progress records.
- Avoid circular imports and oversized components.
- Use explicit TypeScript types; avoid `any` unless there is a documented reason.

## 6. Required modules

Implement the routes and modules listed in `PRD.md`:

- Dashboard
- Daily Routine
- Tech Academy
- Knowledge Academy
- Critical Thinking Lab
- English Lab
- Memory Training
- Journal & Focus
- Knowledge Vault
- Progress & Analytics
- Settings

Do not leave a navigation item pointing to a dead route. If a module is scheduled for a later phase, provide a useful “Coming in the next build phase” state rather than a broken page or fabricated functionality.

## 7. Learning and content rules

Create a typed, versioned content model for:

- lesson metadata and objectives;
- lesson sections and examples;
- case studies and critical-thinking prompts;
- quiz questions and explanations;
- references and glossary terms;
- 90-day curriculum map.

Every complete lesson must include objectives, teaching content, an example/application, key takeaways, and traceable references where the topic requires them.

Use the weekly evening rotation from the PRD:

- Monday: Critical Thinking & Logic
- Tuesday: Neuroscience & Psychology
- Wednesday: History & Civilization
- Thursday: Game Theory & Economics
- Friday: English Communication
- Saturday: Science & Technology Exploration
- Sunday: Weekly Review & Reflection

The full 90-day topic map must exist, but do not fill missing lessons with generic filler. Mark a planned lesson as planned until real content has been written and reviewed. Deliver a complete first seven-day sequence and at least one useful starter lesson per major track before calling the learning content foundation complete.

### No AI in MVP

There is no AI API integration. For open-ended critical-thinking answers, provide a rubric and self-review flow. You may show an editorially written model response after submission, but do not claim the response was automatically evaluated by AI.

### Quiz requirements

- Support single-select, multi-select, and true/false question types.
- Implement scoring as a pure, unit-tested service.
- Show explanations after submission.
- Daily assessment should target 10 questions when enough eligible questions exist.
- Do not leak correct answers before submission.
- Keep quiz history in IndexedDB.
- Add adaptive review based on previous performance and confidence.

### English requirements

- Implement an initial placement assessment.
- Treat the result as an estimated starting point, not official certification.
- Use CEFR-informed stages A2, B1, B2, and C1.
- Support grammar, vocabulary, reading, speaking prompts, and writing exercises.
- Provide Indonesian glossary notes where bundled content includes them.

## 8. Persistence and backup requirements

Implement Dexie tables described in the PRD, with typed records, appropriate indexes, and schema migrations.

Important behaviours:

- all user progress survives refresh and browser restart;
- timer state is derived from timestamps and recovers after refresh;
- date-based logs use local dates consistently;
- repeated clicks or refreshes cannot duplicate XP for the same event;
- backup export includes a format version, export timestamp, and app version;
- backup import validates the payload before writing;
- show a preview and require an explicit merge/replace choice;
- use a safe transaction for restore;
- add a delete-all-data action with explicit confirmation;
- request persistent storage when supported, but never promise that browser data can never be removed;
- explain that local-only data is not automatically synchronised between devices.

## 9. PWA requirements

- Add a valid web app manifest and required icons/placeholders only when real app icons are available; do not use broken image paths.
- Cache the application shell, static assets, and bundled starter content.
- Do not cache private user data in the service worker.
- Show online/offline state where useful.
- Ensure the app can launch offline after a successful online visit/cache.
- Provide a safe update flow that does not interrupt an active quiz or lesson.
- Test the offline path rather than assuming the plugin configuration works.

## 10. Implementation sequence

Work in this exact order unless the existing codebase requires a documented adjustment.

### Phase 0 — Foundation

- Inspect repository and report its current state.
- Configure or verify React, TypeScript, Vite, Tailwind v4, routing, theme tokens, tests, linting, and formatting.
- Build the app shell and responsive navigation.
- Add route placeholders for all required modules.
- Add a setup README.
- Run typecheck, tests, and production build.

### Phase 1 — Database and routine

- Implement Dexie schema, indexes, migration strategy, repositories, and default seed logic.
- Build routine editor, daily schedule, Full Mode, Minimum Mode, habit logs, and workout logs.
- Add unit tests for local-date handling and routine services.
- Verify data survives refresh.

### Phase 2 — Content and lessons

- Implement content types and validation.
- Add 90-day map and starter lesson packs.
- Build lesson list, lesson reader, lesson progress, glossary, references, and content availability states.
- Author the first seven-day sequence and starter lessons for every major track.
- Verify core lesson reading works offline.

### Phase 3 — Quizzes and memory

- Build question renderer and scoring service.
- Add daily assessment, quiz history, flashcards, review schedule, and due-review queue.
- Unit-test every question type and review scheduling edge case.

### Phase 4 — Critical thinking and English

- Build case exercises, response editor, transparent rubric, and self-review.
- Build English placement, CEFR-informed progression, grammar, vocabulary, reading, speaking prompts, and writing exercises.

### Phase 5 — Journal, focus, and vault

- Build journal, optional mood check-in, timestamp-based focus timer, manual distraction tracker, and Knowledge Vault.
- Add search and date filters.

### Phase 6 — Gamification and analytics

- Build XP transaction service, idempotency, levels, achievements, and real analytics.
- Replace any temporary demo values with actual IndexedDB-derived values.

### Phase 7 — PWA, backup, and release quality

- Add PWA caching and offline state.
- Add export/import and delete-all-data flow.
- Run accessibility checks, production build, unit/component tests, and manual offline tests.
- Update README with known limitations and backup instructions.

## 11. Working method for each phase

For every phase:

1. State the scope and files you expect to create or modify.
2. Inspect existing code before editing.
3. Implement the smallest complete vertical slice.
4. Add or update tests for business logic and important interactions.
5. Run relevant tests, TypeScript checks, lint checks, and production build.
6. Fix errors before moving on.
7. Summarise what works, what is not yet implemented, and any decisions made.
8. Update a short implementation checklist in `docs/IMPLEMENTATION_STATUS.md`.

Do not claim a feature is complete if it is only a visual placeholder. Do not leave TODOs in core flows without documenting them.

## 12. Definition of done

A phase is complete only when:

- its user flow works end-to-end;
- data persists when applicable;
- empty, loading, and error states exist;
- important business logic has tests;
- no TypeScript errors remain;
- the production build succeeds;
- no dead buttons or misleading controls remain;
- accessibility and responsive behaviour have been checked.

The overall MVP is complete only when the acceptance criteria in `PRD.md` are met or remaining deviations are explicitly documented.

## 13. First instruction

Start with **Phase 0 only**. First inspect the repository and report:

- current framework and package manager;
- existing routes and folder structure;
- existing UI libraries and styling setup;
- available test/lint scripts;
- any conflicts with the PRD.

Then propose the exact Phase 0 file changes and implement Phase 0. Do not start Phase 1 until Phase 0 builds and passes its checks.
