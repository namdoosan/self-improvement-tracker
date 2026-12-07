# CLARISCA 2.0 — Product Requirements Document

**Document status:** Product and architecture baseline  
**Version:** 1.0  
**Product:** Clarisca 2.0  
**Product type:** Personal growth, learning, and cognitive-skills web application  
**Initial journey:** 90 days  
**Primary language:** English, with Indonesian glossary/support  
**Architecture:** Local-first modular single-page application (SPA)

---

## 1. Product overview

Clarisca 2.0 is a personal growth system designed to help one person build sustainable routines, improve as a front-end developer, develop broader knowledge, practise critical thinking, improve English, and revisit information through active recall and spaced repetition.

It is not intended to be a generic to-do list or a social feed. The product should help the user answer three questions whenever the app is opened:

1. **What should I do today?**
2. **What should I learn today?**
3. **What should I review or practise from memory?**

The first release is a local-first web app. Core content and features must work without an AI service, account, backend, or paid API. Progress is stored in the browser using IndexedDB. The app should be installable as a Progressive Web App (PWA) and should support offline use after its application shell and content are cached.

### 1.1 Product promise

> Learn something. Think about something. Remember something. Every day.

### 1.2 Product principles

- **Consistency over intensity:** provide both Full Mode and Minimum Mode. Missing a day must not shame the user or erase their progress.
- **Learning over content consumption:** lessons should lead to recall, reasoning, application, or reflection.
- **Evidence-aware content:** scientific and historical claims must have traceable references and must distinguish established findings from uncertainty or debate.
- **Local-first privacy:** personal notes, reflections, and progress stay in the browser unless the user explicitly exports them.
- **No infinite feed:** navigation is intentional and task-oriented.
- **No fake intelligence metrics:** XP, streaks, quiz accuracy, and skill progress must not be described as IQ or objective intelligence measurements.
- **Progressive complexity:** concepts and English tasks should become more demanding as the learner progresses.
- **Maintainable engineering:** feature modules, content, persistence, and UI must be separated.

---

## 2. Goals and non-goals

### 2.1 Goals

1. Provide a practical daily schedule based on the user's chosen routine.
2. Help the user maintain small, measurable habits, including short morning strength workouts.
3. Provide structured front-end development learning paths suitable for a junior developer using React and Tailwind CSS.
4. Provide a 90-day evening curriculum across critical thinking, neuroscience and psychology, history, game theory and economics, English, science, and technology.
5. Provide lessons with clear objectives, explanations, examples, case studies, questions, takeaways, and references.
6. Support daily quizzes and adaptive review based on previous results.
7. Support flashcards and scheduled retrieval practice.
8. Provide English learning that progresses through CEFR-aligned levels, starting with a placement assessment rather than assuming a level.
9. Provide a structured critical-thinking lab with reasoning prompts and transparent rubrics.
10. Provide journaling, mood check-ins, a focus timer, and manual distraction tracking.
11. Provide useful progress analytics, XP, levels, and achievements without punitive mechanics.
12. Preserve user data through export/import and clear backup guidance.
13. Work responsively on desktop and mobile, including offline access to cached app features and bundled content.

### 2.2 Non-goals for the MVP

- No user accounts, authentication, backend, cloud database, or multi-device sync.
- No AI API, AI tutor, automatic AI lesson generation, or AI essay grading.
- No automatic monitoring or blocking of social-media apps or websites.
- No medical, psychological, or cognitive diagnosis.
- No claim that brain games prevent dementia, guarantee memory improvement, or increase IQ.
- No public profiles, social network, leaderboards, comments, or competitive ranking.
- No paid subscriptions or payment processing.
- No native mobile application.
- No requirement to provide 90 fully written long-form lessons in the first coding pass. The app must support the full 90-day curriculum map, while content packs are authored and quality-reviewed in manageable batches. The first content release should prioritise a complete, high-quality first week and a usable starter pack for each major track.

---

## 3. Users and primary use case

### 3.1 Primary user

A single user who:

- is a junior front-end developer with approximately 1.5 years of experience;
- works roughly 09:00–17:00;
- uses React, Tailwind CSS, and related front-end tools;
- wants to devote up to two flexible hours within the workday to professional learning when workload allows;
- wants to build a short morning strength-training habit;
- wants structured learning from 19:00 to 21:00;
- prefers English learning content, with Indonesian support for difficult terminology;
- wants to reduce unintentional social-media scrolling;
- needs a low-friction system that remains useful on busy or low-energy days.

### 3.2 Primary user story

“As a busy junior front-end developer, I want the app to recommend a realistic schedule, deliver one structured learning activity, challenge me to explain or apply what I learned, and remind me to review earlier concepts, so I can make steady progress without having to plan every session from scratch.”

### 3.3 Secondary user stories

- As a user with low energy, I want a Minimum Mode so I can complete a small amount of meaningful learning without feeling that the whole day is lost.
- As a learner, I want to see why an answer is correct or incorrect so I can understand the concept rather than merely see a score.
- As a user, I want to save personal notes and interesting facts so I can build my own knowledge library.
- As a privacy-conscious user, I want my data to stay on my device and be exportable so I remain in control of it.

---

## 4. Product scope and navigation

### 4.1 Primary navigation

1. Dashboard
2. Daily Routine
3. Tech Academy
4. Knowledge Academy
5. Critical Thinking Lab
6. English Lab
7. Memory Training
8. Journal & Focus
9. Knowledge Vault
10. Progress & Analytics
11. Settings (supporting area)

### 4.2 Responsive navigation

- **Desktop:** persistent left sidebar with product mark, primary navigation, and settings at the bottom.
- **Tablet:** collapsible sidebar.
- **Mobile:** compact bottom navigation for the most-used destinations; remaining modules are accessible from a More screen or menu.
- Current route must be visually clear, keyboard accessible, and announced meaningfully to assistive technology.

### 4.3 Global application shell

The global shell includes:

- app navigation;
- current date and optional greeting;
- theme preference control;
- a clear offline/online state when relevant;
- a global “Resume today” or “Continue learning” action;
- a safe empty state when there is no progress yet.

---

## 5. Daily schedule and routine engine

The schedule is editable by the user. The following is the default template, not a rigid requirement.

| Time | Activity | Notes |
|---|---|---|
| 07:00–07:15 | Morning Workout | Short strength session using barbell/dumbbells; routine may be edited. |
| 07:15–08:00 | Morning Preparation | Shower, breakfast, preparation, optional light reading or podcast. |
| 09:00–17:00 | Work & Tech Learning | Work is the priority. Up to two hours of professional learning may be split into flexible sessions when workload permits. |
| 19:00–19:30 | Knowledge Session | One structured topic or lesson. |
| 19:30–20:00 | Critical Thinking Lab | Case analysis, logic, reasoning, or argument practice. |
| 20:00–20:15 | Break | Intentional break without an infinite social feed. |
| 20:15–20:45 | Brain Training | Quiz, active recall, flashcards, or review. |
| 20:45–21:00 | Daily Reflection | Record learning, uncertainty, and one action for tomorrow. |

### 5.1 Routine requirements

- Users can create, edit, disable, reorder, and delete routine items.
- Each item supports title, description, start time, end time, category, weekdays, enabled state, and optional target duration.
- The schedule supports a daily view and a weekly view.
- Users can mark an item complete, skipped, or rescheduled. Skipped must not be treated as a failure.
- Routine completion is stored by local date and routine item ID.
- Time handling must use the device's local timezone and avoid duplicate logs when the date changes.
- Work and Tech Learning is one schedule block with optional internal learning sessions. The app must not imply that learning time is mandatory when the user has work obligations.

### 5.2 Full Mode and Minimum Mode

**Full Mode** shows all scheduled activities and their normal target durations.

**Minimum Mode** is a short fallback for busy or low-energy days. Default suggestion:

- 5–10 minutes of gentle movement or a short workout, where appropriate;
- one 10-minute mini lesson or lesson recap;
- five recall questions or flashcards;
- one short reflection.

The user can edit the Minimum Mode activities. The app must label it as an alternative routine, not a lower grade of achievement. Minimum Mode can award a smaller amount of XP, but it must preserve continuity without punishing the user.

### 5.3 Habit tracking

- Support user-defined habits, including workout, reading, learning, and other routines.
- Record a simple completion state and optional note.
- Show daily and weekly completion trends.
- Do not use streak resets as a punishment. Display active days and completion rate as descriptive metrics.

### 5.4 Workout logging

- Support date, exercise name, sets, reps, load (optional), duration (optional), and notes.
- Provide a simple workout history.
- Do not prescribe medical or rehabilitation programmes. Exercises are user-entered or generic habit reminders.

---

## 6. Learning architecture and curriculum

### 6.1 Learning tracks

**Tech Academy**

A career-oriented path for a junior front-end developer. Initial roadmap:

1. Advanced JavaScript fundamentals and execution model.
2. TypeScript, typing strategy, generics, and narrowing.
3. React rendering, hooks, state, and component design.
4. Data fetching, caching, TanStack Query concepts, and API handling.
5. Front-end architecture, modularity, and design patterns.
6. Debugging, browser devtools, and error handling.
7. Testing fundamentals and practical component tests.
8. Performance, rendering optimisation, and Core Web Vitals concepts.
9. Accessibility and semantic HTML.
10. Browser APIs, web security basics, and HTTP fundamentals.
11. System design for front-end applications.
12. AI-assisted development and responsible evaluation of AI-generated code (conceptual learning only; no AI runtime integration in the MVP).

Each tech lesson should include a concept explanation, code example where relevant, practical task, expected outcome, and official documentation or high-quality technical references. Code examples must be runnable or clearly labelled as pseudocode.

**Knowledge Academy**

Rotating broad-knowledge topics including neuroscience, psychology, evolutionary psychology, history of civilizations, science, economics, decision-making, and technology.

**Critical Thinking Lab**

Exercises in logical reasoning, cognitive biases, correlation versus causation, inductive and deductive reasoning, Bayesian thinking, evidence evaluation, argument structure, counterarguments, and lateral thinking.

**English Lab**

Progressive English practice across grammar, vocabulary, reading, listening prompts, writing, speaking prompts, and argumentation. The initial level must be determined by a placement assessment. Use CEFR as a curriculum reference (A2, B1, B2, C1); do not label the user with a level until they complete the assessment.

**Memory Training**

Active recall, flashcards, concept reconstruction, retrieval practice, and scheduled review. The app must describe these as learning and recall practices, not as a medical intervention or dementia prevention method.

### 6.2 Weekly evening rotation

| Day | Theme |
|---|---|
| Monday | Critical Thinking & Logic |
| Tuesday | Neuroscience & Psychology |
| Wednesday | History & Civilization |
| Thursday | Game Theory & Economics |
| Friday | English Communication |
| Saturday | Science & Technology Exploration |
| Sunday | Weekly Review & Reflection |

The rotation is a default recommendation. The user may reschedule a lesson without losing the lesson or progress.

### 6.3 90-day journey structure

- **Days 1–30 — Foundation:** establish the routine, practise fundamental reasoning, learn introductory concepts, refresh JavaScript/TypeScript foundations, and complete English placement.
- **Days 31–60 — Expansion:** explore more complex technical and intellectual concepts, practise comparing viewpoints, and build longer English explanations.
- **Days 61–90 — Application:** apply concepts to novel cases, write structured arguments, solve practical developer problems, and complete a cumulative review.

The app must store a 90-day curriculum map with day number, phase, track, lesson ID, optional critical-thinking activity ID, and suggested review activity. The start date is user-configurable. Day 1 is relative to the selected start date, not hard-coded to a calendar date.

### 6.4 Initial 90-day evening topic map

The table below is the initial editorial map for the first 90 days. Day 1 is relative to the start date selected by the user. The weekday rotation is the default weekly structure; if the user starts on a different weekday, the app should keep the sequence intact rather than skipping or reordering topics. Sunday review sessions consolidate the preceding six days.

| Day | Theme | Topic / learning activity |
|---:|---|---|
| 1 | Critical Thinking | Facts, interpretations, assumptions, and inferences |
| 2 | Neuroscience & Psychology | A beginner's map of the brain, neurons, and learning (without oversimplified claims) |
| 3 | History & Civilization | Mesopotamia and the development of early cities and writing |
| 4 | Game Theory & Economics | Prisoner's Dilemma: incentives, choices, and outcomes |
| 5 | English Communication | English placement assessment and a baseline self-introduction |
| 6 | Science & Technology | The scientific method: questions, hypotheses, evidence, and revision |
| 7 | Weekly Review | Retrieval practice for Days 1–6 and a short reflection |
| 8 | Critical Thinking | Building an argument: claim, reasons, evidence, and conclusion |
| 9 | Neuroscience & Psychology | Memory: encoding, retrieval, and why rereading can feel easier than recall |
| 10 | History & Civilization | Ancient Egypt: geography, administration, writing, and social organisation |
| 11 | Game Theory & Economics | Payoff matrices and how to read strategic outcomes |
| 12 | English Communication | Sentence structure, subject–verb agreement, and common sentence errors |
| 13 | Science & Technology | How the web works: browser, server, DNS, and HTTP at a high level |
| 14 | Weekly Review | Retrieval practice for Days 8–13 and a short reflection |
| 15 | Critical Thinking | Deductive reasoning: validity, soundness, and counterexamples |
| 16 | Neuroscience & Psychology | Attention and cognitive load: limits, context, and practical study implications |
| 17 | History & Civilization | Ancient Greek city-states and the development of philosophical inquiry |
| 18 | Game Theory & Economics | Dominant strategies and when a strategy is dominant |
| 19 | English Communication | Present simple versus present continuous in real contexts |
| 20 | Science & Technology | How to distinguish an observation, a hypothesis, and an experiment |
| 21 | Weekly Review | Retrieval practice for Days 15–20 and a short reflection |
| 22 | Critical Thinking | Inductive reasoning: patterns, generalisations, and uncertainty |
| 23 | Neuroscience & Psychology | Sleep and memory: what research supports and what it does not establish |
| 24 | History & Civilization | Roman Republic to Empire: institutions, expansion, and historical interpretation |
| 25 | Game Theory & Economics | Nash equilibrium: the concept and simple worked examples |
| 26 | English Communication | Past simple and present perfect: form, meaning, and context |
| 27 | Science & Technology | HTTP requests, responses, methods, status codes, and headers |
| 28 | Weekly Review | Retrieval practice for Days 22–27 and a short reflection |
| 29 | Critical Thinking | Common reasoning errors: straw man, false dilemma, and ad hominem |
| 30 | Neuroscience & Psychology | Confirmation bias and availability bias: examples and limitations |
| 31 | History & Civilization | The Silk Roads: trade, ideas, technology, and cultural exchange |
| 32 | Game Theory & Economics | Coordination games and how shared expectations matter |
| 33 | English Communication | Future forms and modal verbs for plans, possibility, and obligation |
| 34 | Science & Technology | Web privacy and security basics: passwords, sessions, and HTTPS |
| 35 | Weekly Review | Foundation phase review: retrieve key concepts and identify gaps |
| 36 | Critical Thinking | Correlation versus causation and how confounding variables mislead |
| 37 | Neuroscience & Psychology | Stress and cognition: distinguish short-term responses from broad claims |
| 38 | History & Civilization | The Islamic Golden Age: scholarship, translation, and knowledge networks |
| 39 | Game Theory & Economics | Zero-sum and positive-sum interactions: when the distinction is useful |
| 40 | English Communication | Articles and prepositions in common academic and workplace contexts |
| 41 | Science & Technology | REST-style APIs, resources, requests, and response design |
| 42 | Weekly Review | Retrieval practice for Days 36–41 and a short reflection |
| 43 | Critical Thinking | Base rates and why context changes how evidence should be interpreted |
| 44 | Neuroscience & Psychology | Habit formation: cues, routines, rewards, and limits of simple models |
| 45 | History & Civilization | The Maurya Empire and Ashoka: governance and the interpretation of sources |
| 46 | Game Theory & Economics | Bargaining, negotiation, and reservation points |
| 47 | English Communication | Relative clauses and combining ideas clearly |
| 48 | Science & Technology | Web accessibility: semantic HTML, keyboard access, and inclusive design |
| 49 | Weekly Review | Retrieval practice for Days 43–48 and a short reflection |
| 50 | Critical Thinking | Bayesian thinking: updating confidence when new evidence appears |
| 51 | Neuroscience & Psychology | Neuroplasticity: what changes with learning and what the term does not mean |
| 52 | History & Civilization | The Mali Empire and trans-Saharan trade networks |
| 53 | Game Theory & Economics | Repeated games, trust, cooperation, and the possibility of retaliation |
| 54 | English Communication | Conditionals for possibilities, hypotheses, and consequences |
| 55 | Science & Technology | Front-end performance: loading, rendering, and user-perceived speed |
| 56 | Weekly Review | Retrieval practice for Days 50–55 and a short reflection |
| 57 | Critical Thinking | Steelmanning: representing an opposing argument fairly before responding |
| 58 | Neuroscience & Psychology | Evolutionary psychology: hypotheses, evidence, and common overclaims |
| 59 | History & Civilization | Medieval cities and trade networks across regions |
| 60 | Game Theory & Economics | Signalling and information asymmetry in everyday decisions |
| 61 | English Communication | Hedging and qualifying claims without making writing vague |
| 62 | Science & Technology | Testing front-end applications: unit, integration, and end-to-end perspectives |
| 63 | Weekly Review | Expansion phase review: compare concepts and explain them in your own words |
| 64 | Critical Thinking | Evaluating sources: expertise, evidence, methods, incentives, and corroboration |
| 65 | Neuroscience & Psychology | Emotion and decision-making: interaction without simplistic brain stories |
| 66 | History & Civilization | Renaissance, printing, and the circulation of knowledge |
| 67 | Game Theory & Economics | Auction basics: bids, value, incentives, and common formats |
| 68 | English Communication | Reported speech and accurate paraphrasing |
| 69 | Science & Technology | Front-end architecture: boundaries, modules, and dependency direction |
| 70 | Weekly Review | Retrieval practice for Days 64–69 and a short reflection |
| 71 | Critical Thinking | Systems thinking: feedback loops, unintended effects, and boundaries |
| 72 | Neuroscience & Psychology | Reward learning and prediction error: an introductory, evidence-aware overview |
| 73 | History & Civilization | The Industrial Revolution: energy, production, urbanisation, and social change |
| 74 | Game Theory & Economics | Common knowledge and coordination in group decisions |
| 75 | English Communication | Structuring a persuasive presentation with a clear line of reasoning |
| 76 | Science & Technology | Browser storage, IndexedDB, and practical client-side data considerations |
| 77 | Weekly Review | Retrieval practice for Days 71–76 and a short reflection |
| 78 | Critical Thinking | Decision matrices, opportunity cost, and making assumptions explicit |
| 79 | Neuroscience & Psychology | Cognitive offloading: notes, reminders, and tools as supports for memory |
| 80 | History & Civilization | A comparative case study of industrialisation and global exchange |
| 81 | Game Theory & Economics | Cooperation, collective action, and incentive design |
| 82 | English Communication | Academic discussion: introducing a claim, evidence, and counterargument |
| 83 | Science & Technology | AI literacy: model capabilities, failure modes, verification, and responsible use |
| 84 | Weekly Review | Application phase review: retrieve, compare, and apply concepts from Days 78–83 |
| 85 | Critical Thinking | Analyse an unfamiliar claim using a structured evidence-and-assumption framework |
| 86 | Neuroscience & Psychology | Reconstruct and compare key ideas about memory, attention, and learning |
| 87 | History & Civilization | Compare two civilisations using geography, institutions, trade, and available evidence |
| 88 | Game Theory & Economics | Apply strategic reasoning to a realistic workplace or everyday scenario |
| 89 | English Communication | Deliver a short structured argument and review clarity, fluency, and evidence |
| 90 | Capstone & Reflection | Complete a cross-track knowledge assessment and create a personal 90-day learning review |

The 90-day map is a sequence of learning intentions, not a claim that every lesson is already authored. A day must be marked **Available**, **In progress**, **Completed**, or **Planned**. Never present a planned topic as a finished lesson.

### 6.5 Tech Academy weekly roadmap

The Tech Academy is a separate workday learning path. The user may study it for up to two flexible hours during the 09:00–17:00 work block when workload allows. The weekly themes below provide a practical sequence; each week should contain short lessons, code exercises, and one tangible output.

| Week | Focus | Suggested practical output |
|---:|---|---|
| 1 | JavaScript execution, scope, closures, and runtime fundamentals | Explain and demonstrate scope and closure behaviour with small examples |
| 2 | Async JavaScript, promises, fetch, error handling, and cancellation concepts | Build a small data-fetching flow with loading, error, and empty states |
| 3 | TypeScript types, narrowing, generics, utility types, and safe boundaries | Type a small API response and reusable utility function |
| 4 | React rendering, state, effects, and component lifecycle concepts | Refactor a component to make state and effects predictable |
| 5 | Hooks, custom hooks, forms, and component composition | Build a reusable form interaction with validation |
| 6 | Server state, caching, mutations, and query invalidation | Implement a small CRUD data flow using a query library conceptually or in a sandbox |
| 7 | Front-end architecture, module boundaries, and design patterns | Draw and implement a feature-oriented folder structure |
| 8 | Routing, state ownership, and application-level data flow | Build a small multi-route feature with clear state ownership |
| 9 | Testing strategy and debugging workflow | Write unit and component tests for a small feature |
| 10 | Performance, accessibility, and browser rendering | Audit and improve one page using measurable checks |
| 11 | Browser APIs, HTTP, client-side storage, and security basics | Build a small browser-storage feature and document its constraints |
| 12 | Front-end system design and technical trade-offs | Design and present a small front-end system with decisions and trade-offs |

Days 85–90 may be used for a small technical capstone: choose one practical feature, design it, implement a thin vertical slice, test it, and document the decisions. The app must not assume the user has completed every optional workday learning session.

### 6.6 Lesson content requirements

Each full lesson should contain:

- unique stable ID and version;
- title, summary, track, level, estimated duration, and tags;
- learning objectives;
- prerequisite lesson IDs (optional);
- introduction and context;
- one or more clearly titled teaching sections;
- examples or worked examples;
- real-world case study or practical application;
- critical-thinking prompt;
- key takeaways;
- quiz question IDs;
- source references;
- optional glossary terms and Indonesian explanations.

**Evidence and source quality rules:**

- Prefer original research, systematic reviews, recognised academic books, official technical documentation, primary historical sources, and reputable reference works as appropriate to the subject.
- Record author/organisation, title, publication year (when known), source type, and a URL or stable identifier when available.
- Do not fabricate citations, journal names, authors, DOIs, or quotations.
- Distinguish evidence strength and uncertainty. Avoid presenting contested theories as settled fact.
- Avoid unsupported neuroscience claims, simplistic “dopamine detox” claims, and claims that one brain exercise guarantees broad intelligence gains.
- Any quotation must be short, properly attributed, and used only when necessary. Prefer paraphrase with citation.
- Lessons intended for offline use must not depend on opening an external website to understand the core concept.

### 6.7 Content completeness strategy

The MVP must:

1. Include the complete 90-day topic map and IDs for planned lessons.
2. Include at least one usable starter lesson in every major learning track.
3. Include a fully authored and quality-reviewed first seven-day learning sequence.
4. Include enough quiz questions and flashcards to exercise the full learning flow.
5. Clearly mark planned or unavailable lessons instead of displaying blank content or placeholder prose as completed material.
6. Support adding new content packs without changing database schema or core UI.

---

## 7. Lesson, quiz, and assessment experience

### 7.1 Lesson flow

1. User opens a recommended lesson.
2. App shows objectives, expected duration, and prior knowledge (if any).
3. User reads lesson sections and examples.
4. User answers a critical-thinking or application prompt.
5. User completes the lesson quiz or chooses to save it for later.
6. App shows feedback, explanations, references, and key takeaways.
7. User records confidence and optionally saves a note.
8. App updates lesson progress and schedules future review.

### 7.2 Quiz types

- **Single-select:** exactly one correct option.
- **Multi-select:** more than one correct option; user must select the complete correct set according to the question instructions.
- **True/false:** one objectively verifiable statement.
- **Short response / reasoning prompt:** open response evaluated by a transparent rubric and self-review in the MVP. No automatic AI grading.

### 7.3 Daily assessment

- Default target: 10 questions per daily assessment.
- Mix objective question types where appropriate.
- Show one question at a time or a clearly readable question list.
- Preserve answers while the assessment is in progress.
- Show score, explanations, correct answers, and concepts to revisit after submission.
- Do not expose correct answers before the user submits.
- Avoid repeating the exact same questions in successive assessments when enough content exists.

### 7.4 Adaptive review

- Use previous answers, lesson confidence, and review history to prioritise concepts.
- Incorrect or low-confidence items should return sooner.
- Correct and confident items should receive a longer review interval.
- A simple, explainable scheduling algorithm is preferred over a complicated opaque algorithm.
- Store the next due date and enough history to recalculate it.
- User must be able to review due items from the Memory Training page and dashboard.

### 7.5 Critical-thinking rubric

For open-ended answers, use a visible rubric. Suggested dimensions:

1. Logical consistency.
2. Use and relevance of evidence.
3. Recognition of assumptions.
4. Consideration of alternative explanations or counterarguments.
5. Clarity and structure.

Each dimension can use a simple 1–4 scale with descriptors. The app should provide a model response or guidance after the user's answer is submitted, where editorially appropriate. Scores are learning feedback, not a measure of the user's intelligence or worth.

---

## 8. Progressive English system

### 8.1 Placement assessment

- Provide a short initial assessment covering grammar, vocabulary, reading comprehension, and practical language use.
- A placement result is provisional and should be presented as an estimated learning starting point, not an official certification.
- User may retake the assessment after a meaningful period or choose a lower/higher starting point manually.

### 8.2 Level progression

Use CEFR-informed stages:

- A2: everyday expressions, common grammar, short descriptions.
- B1: connected explanations, experiences, opinions, and familiar abstract topics.
- B2: extended explanations, debate, nuanced opinions, and complex texts.
- C1: precise academic or professional communication, complex arguments, and register awareness.

Progression depends on lesson completion and assessment evidence. Do not automatically advance a user merely because a certain number of days has passed.

### 8.3 English practice types

- grammar explanations and exercises;
- vocabulary and spaced-repetition flashcards;
- reading passages with comprehension questions;
- listening activities using bundled audio where provided, otherwise clearly labelled transcript-based listening alternatives must not pretend to be audio;
- speaking prompts with suggested planning time and target speaking duration;
- writing prompts with a self-review checklist;
- argumentation prompts related to the weekly knowledge topics.

MVP speaking practice can use a prompt, timer, optional local notes, and self-assessment. Audio recording may be considered later and is not required for the first release.

---

## 9. Journal, mood, focus, and anti-doomscrolling

### 9.1 Journal

- Daily reflection supports prompts such as “What did I learn?”, “What is still unclear?”, and “What will I try tomorrow?”.
- User can create, edit, and delete entries.
- Entries are private local data and are not sent to any external service.
- Search and date filtering should be supported.

### 9.2 Mood check-in

- Simple optional check-in with labels such as Great, Good, Neutral, Tired, and Low Energy.
- Allow an optional note.
- Show only descriptive trends; do not infer or diagnose a mental-health condition.
- Mood check-in must be skippable.

### 9.3 Focus timer

- Provide configurable focus sessions (suggested presets: 25 and 50 minutes) and custom duration.
- Use timestamps to calculate remaining time so the timer can recover from tab suspension or refresh.
- Provide start, pause, resume, finish, and cancel actions.
- Record completed sessions with start/end timestamps and optional task label.
- Do not rely on a continuously running interval as the source of truth.

### 9.4 Anti-doomscrolling tracker

- Support self-reported social-media usage or distraction events.
- Support a daily intention/limit selected by the user.
- Record focus sessions and optional distraction notes.
- Show weekly trends without moralising language.
- Be transparent that a browser app cannot automatically measure all app usage or block other apps in the MVP.

---

## 10. Knowledge Vault

Users can save:

- lesson notes;
- important concepts;
- facts to verify;
- vocabulary;
- unanswered questions;
- personal insights;
- external reference links.

Requirements:

- create, edit, delete, search, and filter notes;
- optional relation to a lesson, topic, or source;
- tags and created/updated timestamps;
- safe handling of empty states;
- all notes stored locally.

---

## 11. Gamification and progress analytics

### 11.1 Gamification

Use subtle, optional-feeling gamification:

- XP transactions;
- levels with descriptive names;
- achievements;
- learning-day count;
- skill-area progress.

Award XP for meaningful completed activity, such as finishing a lesson, submitting a quiz, completing a review, finishing a routine item, or completing a reflection. Do not award XP merely for opening the app or repeatedly clicking a control.

XP events must be idempotent so refreshing a page or double-clicking cannot award XP more than once for the same completion event.

### 11.2 Example XP rules (configurable)

| Activity | Suggested XP |
|---|---:|
| Complete a lesson | 20 |
| Complete a daily quiz | 15 |
| Complete a due review session | 10 |
| Complete a routine item | 5 |
| Complete a daily reflection | 5 |
| Complete Minimum Mode | 15 bonus XP total, once per local day |

Do not stack duplicate rewards for the same event. Full Mode and Minimum Mode must use clear, consistent rules.

### 11.3 Analytics

Show:

- lessons completed by track;
- quiz accuracy over time;
- number of review items completed and due;
- routine completion rate;
- workouts logged;
- focus minutes;
- self-reported distraction trend;
- English level and assessment history;
- saved notes count;
- active learning days.

Analytics must be based on actual stored data. Empty data must display a useful onboarding/empty state, not fake statistics. Clearly label estimates and self-reported metrics.

---

## 12. Visual design and accessibility

### 12.1 Visual direction

A blend of editorial learning platform and calm productivity dashboard.

**Light mode**
- warm ivory background;
- white/cream surfaces;
- deep navy typography;
- muted sage accents;
- restrained warm-gold details.

**Dark mode**
- deep navy/charcoal background;
- slightly lighter navy surfaces;
- warm cream text;
- muted sage accents;
- restrained amber details.

### 12.2 Visual rules

- Calm hierarchy, generous whitespace, readable cards, and clear typography.
- Avoid excessive gradients, oversized statistics, noisy backgrounds, and decorative badges on every item.
- Use consistent spacing, radius, border, and typography tokens.
- Use subtle transitions; respect reduced-motion preferences.
- Do not use colour alone to communicate status.
- Charts should have labels and accessible alternatives.

### 12.3 Accessibility

- Semantic HTML and correct heading hierarchy.
- Full keyboard navigation and visible focus states.
- Labels for all inputs and controls.
- Sufficient contrast in both themes.
- Accessible validation and error messages.
- Screen-reader labels for icon-only controls.
- Respect `prefers-reduced-motion`.
- Touch targets sized appropriately for mobile.

---

## 13. Technical architecture

### 13.1 Stack

Use compatible stable releases at implementation time. Do not pin outdated versions from this document. Check package compatibility before installing.

- React + TypeScript
- Vite
- Tailwind CSS v4
- shadcn/ui patterns/components where appropriate
- React Router
- Dexie.js for IndexedDB
- React Context and local component state for app state; add a state library only if a concrete need emerges
- Vitest + React Testing Library
- Playwright for a small set of end-to-end smoke tests if the project environment supports it
- PWA integration using a Vite-compatible service-worker plugin
- Lucide icons

Avoid adding libraries without a clear need. Use simple CSS or existing project tools before introducing a dependency.

### 13.2 Architecture pattern

Use a **local-first modular SPA** with clear boundaries:

1. **UI layer:** routes, pages, components, forms, and presentation.
2. **Feature layer:** feature-specific actions, hooks, and view models.
3. **Application services:** learning progression, quiz scoring, review scheduling, achievements, analytics, and backup.
4. **Repository layer:** typed data access abstractions.
5. **Persistence layer:** Dexie/IndexedDB.
6. **Content layer:** bundled versioned content packs, independent of user-progress records.

UI components must not contain large database queries or business rules. Avoid circular dependencies between features.

### 13.3 Suggested project structure

```text
clarisca-2.0/
├── public/
│   ├── icons/
│   └── images/
├── src/
│   ├── app/
│   │   ├── layouts/
│   │   ├── providers/
│   │   └── router/
│   ├── components/
│   │   ├── shared/
│   │   └── ui/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── routine/
│   │   ├── tech-academy/
│   │   ├── knowledge-academy/
│   │   ├── critical-thinking/
│   │   ├── english-lab/
│   │   ├── memory-training/
│   │   ├── journal-focus/
│   │   ├── knowledge-vault/
│   │   ├── progress/
│   │   └── settings/
│   ├── content/
│   │   ├── curriculum/
│   │   ├── tech/
│   │   ├── science/
│   │   ├── psychology/
│   │   ├── history/
│   │   ├── economics/
│   │   ├── critical-thinking/
│   │   └── english/
│   ├── database/
│   │   ├── db.ts
│   │   ├── schema.ts
│   │   ├── migrations/
│   │   └── repositories/
│   ├── services/
│   │   ├── learning/
│   │   ├── quiz/
│   │   ├── spaced-repetition/
│   │   ├── achievements/
│   │   ├── analytics/
│   │   └── backup/
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
├── tests/
├── docs/
├── PRD.md
├── CLAUDE_CODE_PROMPT.md
└── README.md
```

Claude Code may adapt this structure when there is a strong technical reason, but must preserve the separation of UI, business logic, content, and persistence.

### 13.4 Database choice

Use IndexedDB through Dexie for core data. Use `localStorage` only for small, non-critical preferences if useful (for example, an early theme preference before IndexedDB is ready). Do not store the full application dataset in `localStorage`.

### 13.5 Proposed IndexedDB tables

| Table | Purpose | Important fields |
|---|---|---|
| `settings` | App preferences | `key`, `value`, `updatedAt` |
| `routineTemplates` | Reusable schedule items | `id`, `title`, `startTime`, `endTime`, `category`, `daysOfWeek`, `enabled`, `sortOrder` |
| `routineLogs` | Daily completion state | `id`, `routineId`, `localDate`, `status`, `completedAt`, `note` |
| `habitDefinitions` | User-defined habits | `id`, `name`, `description`, `frequency`, `enabled`, `createdAt` |
| `habitLogs` | Habit completion records | `id`, `habitId`, `localDate`, `status`, `note` |
| `workoutLogs` | Workout history | `id`, `date`, `exercise`, `sets`, `reps`, `load`, `durationMinutes`, `notes` |
| `lessonProgress` | User's state for a lesson | `id`, `lessonId`, `status`, `startedAt`, `completedAt`, `confidence`, `lastReviewedAt` |
| `quizAttempts` | Quiz submissions | `id`, `quizId`, `lessonId`, `answers`, `score`, `maxScore`, `submittedAt`, `durationSeconds` |
| `reviewSchedules` | Due review queue | `id`, `itemType`, `itemId`, `dueAt`, `intervalDays`, `easeFactor`, `repetitions`, `lapses`, `lastReviewedAt` |
| `flashcards` | User or bundled card records | `id`, `front`, `back`, `track`, `lessonId`, `tags`, `createdAt`, `updatedAt` |
| `journalEntries` | Private reflections | `id`, `localDate`, `title`, `content`, `createdAt`, `updatedAt` |
| `moodLogs` | Optional mood check-ins | `id`, `localDate`, `mood`, `note`, `createdAt` |
| `focusSessions` | Focus timer history | `id`, `startedAt`, `endedAt`, `durationSeconds`, `status`, `taskLabel` |
| `distractionLogs` | Self-reported distractions | `id`, `occurredAt`, `category`, `durationMinutes`, `note` |
| `savedNotes` | Knowledge Vault | `id`, `title`, `content`, `tags`, `lessonId`, `sourceUrl`, `createdAt`, `updatedAt` |
| `achievementUnlocks` | Earned achievements | `id`, `achievementId`, `unlockedAt` |
| `xpTransactions` | Auditable XP history | `id`, `eventKey`, `sourceType`, `sourceId`, `amount`, `createdAt` |
| `appMeta` | Schema/content metadata | `key`, `value`, `updatedAt` |

Requirements for database implementation:

- Define TypeScript interfaces/types for all records.
- Define indexes for common queries, especially by date, status, due date, lesson ID, and foreign-key-like IDs.
- Use Dexie schema versions and explicit migrations.
- Seed default routine and starter preferences only once; never overwrite user customisations on later launches.
- Keep content pack IDs stable across releases.
- Use transactions when updating progress and awarding XP together.
- Use stable IDs and idempotency keys for completion rewards.
- Handle database errors and blocked upgrades with a user-friendly message.
- Provide a development-only reset/seed path that cannot accidentally be triggered in production.

### 13.6 Content data model

Content packs are bundled, versioned data, not user progress. Recommended conceptual types:

```ts
type LearningTrack =
  | "tech"
  | "critical-thinking"
  | "neuroscience"
  | "psychology"
  | "history"
  | "economics"
  | "science-tech"
  | "english";

type ContentReference = {
  id: string;
  authorOrOrganization: string;
  title: string;
  publicationYear?: number;
  sourceType: "academic-paper" | "book" | "official-docs" | "primary-source" | "reference" | "other";
  url?: string;
  doi?: string;
  accessedAt?: string;
};

type LessonSection = {
  id: string;
  heading: string;
  bodyMarkdown: string;
  examples?: string[];
};

type Lesson = {
  id: string;
  version: number;
  title: string;
  summary: string;
  track: LearningTrack;
  level: string;
  estimatedMinutes: number;
  tags: string[];
  objectives: string[];
  prerequisites?: string[];
  introduction: string;
  sections: LessonSection[];
  caseStudy?: { prompt: string; context: string };
  criticalThinkingPrompt?: { prompt: string; rubricId?: string };
  keyTakeaways: string[];
  quizIds: string[];
  references: ContentReference[];
  glossary?: Array<{ term: string; definition: string; indonesianNote?: string }>;
};

type QuizQuestion =
  | { id: string; type: "single-select"; prompt: string; options: Array<{ id: string; text: string; feedback: string }>; correctOptionId: string; explanation: string; hint?: string }
  | { id: string; type: "multi-select"; prompt: string; options: Array<{ id: string; text: string; feedback: string }>; correctOptionIds: string[]; explanation: string; hint?: string }
  | { id: string; type: "true-false"; statement: string; correctValue: boolean; explanation: string; hint?: string };
```

Open-ended reasoning prompts should use a separate type with a rubric and optional model response. Never attempt to infer or auto-grade an essay in the MVP.

### 13.7 Application data flow

```mermaid
flowchart TD
  A[React routes and UI] --> B[Feature components and hooks]
  B --> C[Application services]
  C --> D[Typed repositories]
  D --> E[Dexie / IndexedDB]
  A --> F[Bundled content packs]
  F --> C
  C --> G[Learning and progress state]
  C --> H[Quiz and review scheduling]
  C --> I[XP and analytics]
  J[Service worker] --> K[Cached app shell and assets]
  J --> L[Offline access]
```

### 13.8 PWA and offline requirements

- Provide a valid web app manifest with name, short name, icons, theme colours, display mode, and start URL.
- Cache the application shell and versioned static assets.
- Bundle starter content with the app so core lessons are available offline.
- Do not cache user data in the service worker; user data remains in IndexedDB.
- Provide offline status feedback and avoid showing broken external content as if it were available offline.
- Provide an update flow when a new application version is available. Do not silently interrupt an in-progress lesson or quiz.
- Test first visit online, subsequent offline launch, and app update behaviour.

### 13.9 Backup, restore, and browser storage

- Export all user-owned records to a versioned JSON backup file.
- Include format version, export timestamp, and app version.
- Validate file structure and supported version before importing.
- Preview record counts and ask the user to choose a safe restore strategy (merge or replace) before mutating data.
- Use a database transaction for restore where possible; handle failure without leaving partial data.
- Never silently overwrite local records.
- Request persistent storage through the Storage API where supported, but do not promise that data can never be removed by the browser or user.
- Show a backup reminder and provide a clear “Export my data” action.
- Explain that local-only data does not automatically sync between laptop and phone.

---

## 14. Non-functional requirements

### 14.1 Performance

- App shell should load quickly on a typical modern browser.
- Avoid loading every lesson and every chart dataset on the initial route.
- Lazy-load feature routes where appropriate.
- Keep interactions responsive and avoid expensive full-database reads on every render.
- Use pagination or bounded lists for long histories; do not use infinite scrolling.

### 14.2 Reliability

- Refreshing or closing the browser must not lose committed data.
- Duplicate event handlers must not double-award XP.
- Date-based features must behave correctly around local midnight and timezone changes.
- Timer state must recover based on stored timestamps.
- Migrations must preserve existing records.

### 14.3 Privacy and security

- Do not add analytics or tracking SDKs in the MVP.
- Do not transmit journals, mood entries, quiz answers, or learning progress to third parties.
- Do not put secrets or API keys in the client bundle.
- Validate imported JSON and guard against malformed data.
- Do not render unsanitised user-generated HTML.
- Provide clear data export and delete-all-data controls.
- Warn that browser-local storage is not encrypted by default and is tied to the browser profile/device.

### 14.4 Compatibility

- Support current stable versions of major desktop browsers and their mobile counterparts at implementation time.
- Core functionality must remain usable in a narrow mobile viewport.
- PWA installation availability depends on browser and platform support; the app must remain usable as a normal web app if installation is unavailable.

---

## 15. Route map

Suggested routes:

```text
/                         Dashboard
/routine                  Daily Routine
/tech                     Tech Academy
/tech/:lessonId           Tech Lesson
/knowledge                Knowledge Academy
/knowledge/:lessonId      Knowledge Lesson
/critical-thinking        Critical Thinking Lab
/english                  English Lab
/english/placement        English Placement
/memory                   Memory Training
/journal                  Journal & Focus
/vault                    Knowledge Vault
/progress                 Progress & Analytics
/settings                 Settings
```

Use route-level error boundaries or equivalent error handling for recoverable page failures.

---

## 16. Acceptance criteria

The MVP is ready for user testing when all of the following are true:

### Application shell
- [ ] All primary routes load and can be navigated using mouse, touch, and keyboard.
- [ ] Responsive desktop, tablet, and mobile navigation works.
- [ ] Light and dark themes work and persist across reloads.
- [ ] Empty states and loading/error states are implemented.

### Routine and habits
- [ ] Default daily schedule is seeded once.
- [ ] User can edit, reorder, enable, and disable routine items.
- [ ] Full Mode and Minimum Mode work.
- [ ] Daily completion records persist after reload.
- [ ] Habit and workout logs can be created, viewed, edited, and deleted.

### Learning
- [ ] Content packs render all required lesson sections and references.
- [ ] The 90-day map is viewable and can be started from a user-selected date.
- [ ] Completed lesson progress persists.
- [ ] Planned/unavailable content is labelled clearly.
- [ ] At least one starter lesson exists for each major learning track.
- [ ] First seven days have a complete, reviewed learning sequence.

### Assessment and memory
- [ ] Single-select, multi-select, and true/false questions score correctly.
- [ ] Explanations and option feedback appear after submission.
- [ ] Daily assessment defaults to 10 questions when sufficient content exists.
- [ ] Quiz attempts are stored and contribute to analytics.
- [ ] Flashcards can be reviewed and scheduled.
- [ ] Incorrect or low-confidence items return sooner than well-known items.
- [ ] Open-ended reasoning uses a rubric and does not claim AI grading.

### English
- [ ] Placement assessment can be completed and its estimated result is stored.
- [ ] CEFR-informed progression is visible.
- [ ] Grammar, vocabulary, reading, speaking prompts, and writing exercises have a supported content model.
- [ ] Indonesian glossary support is available where provided.

### Journal and focus
- [ ] Journal entries can be created, edited, searched, and deleted.
- [ ] Mood check-ins are optional and stored locally.
- [ ] Focus timer can start, pause, resume, finish, and recover after refresh.
- [ ] Manual distraction logs and weekly trends work.

### Gamification and analytics
- [ ] XP is awarded only for meaningful activities.
- [ ] Duplicate events do not award duplicate XP.
- [ ] Achievement unlocks persist.
- [ ] Dashboard and analytics use real stored records, not hard-coded statistics.
- [ ] No metric is presented as IQ or clinical assessment.

### Data and offline
- [ ] Data persists after closing and reopening the browser.
- [ ] Export produces a valid versioned JSON backup.
- [ ] Import validates and previews data before merge/replace.
- [ ] Delete-all-data requires an explicit confirmation.
- [ ] Offline launch works after the app has been installed/visited and cached.
- [ ] Starter lessons remain readable offline.
- [ ] No user data is sent to an external service.

### Quality
- [ ] Unit tests cover quiz scoring, review scheduling, XP idempotency, date utilities, and backup validation.
- [ ] Component tests cover key forms and learning interactions.
- [ ] Production build succeeds without TypeScript errors.
- [ ] No critical accessibility or runtime errors remain in the MVP flows.

---

## 17. Implementation plan

Build incrementally. Do not generate every module in one giant pass.

### Phase 0 — Project foundation

- Inspect the existing repository before changing files.
- Confirm current package manager and project conventions.
- Set up Vite + React + TypeScript if the project is empty.
- Configure Tailwind CSS v4, routing, theme tokens, linting, formatting, and test tooling.
- Create application shell, responsive navigation, and reusable UI primitives.
- Add README with setup and run instructions.

**Exit condition:** app runs, routes render, theme switches, typecheck and production build pass.

### Phase 1 — Persistence and routine foundation

- Implement Dexie database, types, indexes, and versioned migrations.
- Add repositories and application services.
- Seed default settings and routine only once.
- Implement routine editor, daily view, Full Mode, Minimum Mode, habit logs, and workout logs.

**Exit condition:** routine/habit data survives reload and can be edited without data loss.

### Phase 2 — Learning content foundation

- Define content pack types and validation.
- Add curriculum map and stable lesson IDs.
- Build lesson reader, lesson progress, references, glossary, and Knowledge Academy/Tech Academy listings.
- Author and review the first seven-day sequence and starter lessons for each track.

**Exit condition:** user can navigate a real lesson, read it offline, save progress, and see the next lesson.

### Phase 3 — Quiz and memory training

- Implement question types, scoring, feedback, quiz history, and daily assessment.
- Implement flashcards and review scheduling.
- Add tests for scoring and scheduling edge cases.

**Exit condition:** quiz attempts persist and due reviews are generated deterministically.

### Phase 4 — Critical thinking and English

- Implement case-based prompts and transparent rubric scoring/self-review.
- Implement English placement assessment and CEFR-informed track progression.
- Add grammar, vocabulary, reading, speaking prompts, and writing activities.

**Exit condition:** user can complete an English activity and a critical-thinking response without external AI.

### Phase 5 — Journal, focus, and Knowledge Vault

- Implement journal, mood check-in, focus timer, manual distraction logging, and notes.
- Add search and date filters.

**Exit condition:** all personal entries persist locally and can be edited/deleted.

### Phase 6 — Gamification and analytics

- Implement XP transactions, idempotency keys, level calculation, achievements, and analytics.
- Replace all placeholder dashboard metrics with database-derived metrics.

**Exit condition:** completing real tasks updates the dashboard and progress pages accurately.

### Phase 7 — PWA, backup, quality, and release

- Add PWA manifest and offline caching.
- Implement export/import, storage guidance, and delete-all-data flow.
- Run test suite, production build, accessibility checks, and manual offline tests.
- Finalise README and known limitations.

**Exit condition:** all MVP acceptance criteria are satisfied or documented as a known limitation.

---

## 18. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Scope grows too large | Build in phases and keep the MVP focused on one complete learning loop. |
| Shallow or inaccurate lesson content | Use a content template, named references, evidence review, and a first-week quality gate. |
| Local browser data is lost | Export/import, backup reminders, persistent-storage request, and clear user guidance. |
| 90-day content becomes repetitive | Use varied activity types, distinct learning objectives, and cumulative application tasks. |
| User feels guilty after missing a day | Minimum Mode, no punitive streak reset, and neutral copy. |
| Adaptive review becomes complex | Start with a simple transparent interval algorithm and add complexity only with evidence. |
| PWA behaviour differs by browser | Test supported browsers and provide normal web-app fallback. |
| English level is misrepresented | Use a provisional placement estimate and make it clear it is not official CEFR certification. |
| Focus timer drifts in background tabs | Derive remaining time from timestamps rather than interval tick counts. |

---

## 19. Decisions intentionally deferred

The following are future considerations, not MVP requirements:

- Claude API or another AI tutor integration;
- AI-assisted content creation and essay feedback;
- backend and cloud sync;
- user accounts and multi-device access;
- audio recording and speech analysis;
- automatic device-level screen-time integrations;
- advanced spaced-repetition algorithms;
- additional learning tracks and larger content libraries.

These must be introduced through a separate decision and must not compromise the privacy and local-first behaviour of the MVP.

---

## 20. Definition of success after 90 days

The product should help the user review meaningful evidence of progress, such as:

- learning sessions completed;
- lessons completed by track;
- concepts recalled during later reviews;
- reasoning exercises attempted and reviewed;
- English activities completed and placement reassessment results;
- front-end topics studied and practical exercises completed;
- habits and workouts logged;
- focus sessions completed;
- personal notes and reflections saved.

Success is not defined by an arbitrary streak, XP total, or claim that the user has become objectively more intelligent. The intended outcome is a sustainable routine, a stronger learning process, clearer reasoning practice, broader knowledge, and demonstrable technical learning activity.

---

**End of PRD**
