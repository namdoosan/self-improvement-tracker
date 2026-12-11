# Clarisca Design System

**Version:** 1.0  
**Status:** Approved visual direction  
**Product:** Clarisca, personal growth web app  
**Tagline:** “Learn something. Think about something. Remember something. Every day.”

> Source of truth: this document defines the Clarisca visual language and UI behavior. `design-reference.png` is the approved visual reference. Use it for mood and visual direction only. Do not copy its exact screen layouts, character artwork, logo, or illustrations. Create original Clarisca assets.

## Product principles

Clarisca is a single-user, local-first personal growth app. It has no login and no backend; personal data remains in the user's browser. The app is primarily used on a 390px-wide phone browser, must work on desktop, and should be installable as a PWA.

1. **Warm, not demanding.** Encourage small actions without guilt, streak pressure, or comparison with other people.
2. **Playful, not childish.** Rounded shapes and expressive illustrations coexist with readable typography and clear information hierarchy.
3. **Calm progress.** Show progress, trends, and reminders in a way that is easy to understand and never punishing.
4. **Private by default.** Journal, mood, period, and other personal data stay local.
5. **Consistent and reusable.** Every screen uses the same tokens, components, spacing, and interaction states.

**Keywords:** Soft & Playful · Warm Minimalism · Gentle Progress · Friendly Mascot · Mindful Productivity.

## 1. Visual direction

Use a soft lavender/purple visual identity with gentle pink, mint, blue, and butter-yellow accents. The primary page background is a very light lavender gradient; content sits on solid white or dark cards with rounded corners. Use a small original mascot to add warmth and personality, but keep it secondary to the content. Use rounded cards, pill controls, segmented progress bars, friendly emoji mood selection, streak calendars, and simple charts. Avoid overly glossy effects, dense decoration, harsh red failure states, and excessive gradients.

### Approved visual reference

See [`design-reference.png`](./design-reference.png). The chosen reference is the first generated Clarisca concept board: a set of mobile screens with a lavender interface, an original purple character concept, and design-system panels.

## 2. Color system

All values below are approved hex tokens. Use semantic variables in components instead of hardcoding colors. Light and dark themes must both be complete.

### 2.1 Semantic tokens

| Token | Light | Dark | Purpose |
|---|---|---|---|
| `background` | `#FBF9FF` | `#15121F` | App page surface |
| `foreground` | `#2B2142` | `#F4F0FC` | Primary text |
| `card` | `#FFFFFF` | `#211B30` | Card and elevated surface |
| `card-foreground` | `#2B2142` | `#F4F0FC` | Text on cards |
| `muted` | `#F1ECF8` | `#2B243B` | Quiet surface |
| `muted-foreground` | `#5E536F` | `#C1B7D0` | Secondary text |
| `primary` | `#6843D6` | `#B69DFF` | Main action and selection |
| `primary-foreground` | `#FFFFFF` | `#25183F` | Text on primary |
| `secondary` | `#E9E1FF` | `#382E4D` | Secondary action surface |
| `secondary-foreground` | `#38256A` | `#E9E0FF` | Text on secondary |
| `accent` | `#FBE7F0` | `#462B40` | Soft accent surface |
| `accent-foreground` | `#692541` | `#FFD8E8` | Text on accent |
| `sage` | `#287452` | `#8BD6B1` | Success and positive state |
| `gold` | `#875600` | `#FFD27A` | XP, streak, achievement |
| `destructive` | `#B4234B` | `#FF8FA8` | Destructive action and errors |
| `destructive-foreground` | `#FFFFFF` | `#35101C` | Text on destructive |
| `border` | `#8F84A5` | `#756A85` | Input and component outlines |
| `input` | `#8F84A5` | `#756A85` | Input outline |
| `ring` | `#6843D6` | `#C4AEFF` | Focus indicator |

Additional surface token: `border-subtle` is `#E3DDEC` in light mode and `#3B324D` in dark mode. Use it for decorative separators only, not as the only boundary around interactive controls.

### 2.2 Habit category colors

Each category has a soft background and a strong foreground. Keep the category identity consistent across icons, cards, charts, and detail pages.

| Category | Light background | Light foreground | Dark background | Dark foreground |
|---|---|---|---|---|
| Water | `#E7F2FF` | `#205AA8` | `#172F4A` | `#B4D8FF` |
| Mood | `#FCE9F2` | `#942754` | `#46283A` | `#FFC1DC` |
| Period | `#FCE8EC` | `#9B2945` | `#482732` | `#FFB7C5` |
| Sleep | `#EEEAFE` | `#5B3DA8` | `#30264E` | `#D1C2FF` |
| Exercise | `#E4F5EC` | `#236348` | `#1E3C32` | `#B5E8CE` |

Never communicate status through color alone. Pair color with an icon, label, pattern, or accessible text.

### 2.3 Page gradients

Light:

```css
linear-gradient(135deg, #F6F0FF 0%, #FDF6FB 48%, #F0F5FF 100%)
```

Dark:

```css
linear-gradient(135deg, #15121F 0%, #21192F 55%, #191B2D 100%)
```

Use the page gradient behind the page, not inside every card. Cards remain solid for legibility.

### 2.4 Contrast targets

Contrast ratios below use WCAG relative luminance calculations. They are foreground/background ratios, rounded to two decimals.

| Pair | Light ratio | Dark ratio |
|---|---:|---:|
| Background / foreground | 14.37:1 | 16.44:1 |
| Card / card-foreground | 15.01:1 | 14.81:1 |
| Muted / muted-foreground | 6.15:1 | 7.72:1 |
| Primary / primary-foreground | 6.25:1 | 7.22:1 |
| Secondary / secondary-foreground | 10.16:1 | 9.95:1 |
| Accent / accent-foreground | 9.16:1 | 9.67:1 |
| Destructive / destructive-foreground | 6.40:1 | 7.85:1 |
| Water background / foreground | 6.00:1 | 9.21:1 |
| Mood background / foreground | 6.75:1 | 8.56:1 |
| Period background / foreground | 6.40:1 | 7.96:1 |
| Sleep background / foreground | 6.66:1 | 8.51:1 |
| Exercise background / foreground | 6.30:1 | 8.81:1 |
| Sage on card | 5.66:1 | 9.77:1 |
| Gold on card | 6.25:1 | 11.67:1 |
| Ring on card | 6.25:1 | 8.58:1 |
| Border on card | 3.49:1 | 3.29:1 |

Main text pairs exceed 4.5:1. Borders exceed the 3:1 non-text contrast target when used as component boundaries. Do not use `border` or `border-subtle` as small text colors. Always recheck actual foreground/background combinations when creating new states or overlays.

## 3. Typography

### 3.1 Font family

- **Primary:** Nunito Variable, weights 400–900. Friendly, rounded, readable, and available under the SIL Open Font License.
- **Optional numeric font:** DM Mono 400 for timers, timestamps, and technical numeric strings.
- Self-host using Fontsource packages: `@fontsource-variable/nunito` and `@fontsource/dm-mono`.
- Do not load fonts from Google Fonts or any runtime CDN.

### 3.2 Type scale

| Style | Size / line-height | Weight | Typical use |
|---|---|---:|---|
| Display | 36 / 44 px | 800 | Onboarding or hero title |
| H1 | 28 / 36 px | 800 | Page title |
| H2 | 22 / 30 px | 750 | Main section title |
| H3 | 18 / 26 px | 700 | Card and subsection title |
| Body | 15 / 23 px | 500 | Standard body text |
| Small | 13 / 19 px | 600 | Supporting UI text |
| Caption | 11 / 16 px | 600 | Secondary metadata only |
| Stat numbers | 30 / 36 px | 800 | Dashboard numbers |

For long-form lesson content, use 16px text with 27px line-height, comfortable paragraph spacing, and a readable line length of approximately 60–75 characters on desktop. Do not use caption text for essential information.

## 4. Design foundations

### 4.1 Spacing scale

Use a four-pixel base scale.

| Token | Value | Example |
|---|---:|---|
| `space-1` | 4 px | Icon gap |
| `space-2` | 8 px | Compact gap |
| `space-3` | 12 px | Input internal spacing |
| `space-4` | 16 px | Card padding |
| `space-5` | 20 px | Component gap |
| `space-6` | 24 px | Section gap |
| `space-8` | 32 px | Large section gap |
| `space-10` | 40 px | Page grouping |
| `space-12` | 48 px | Layout separation |
| `space-16` | 64 px | Hero separation |

Mobile page horizontal padding: 16px. Desktop content padding: 32px.

### 4.2 Radius scale

| Token | Value | Typical use |
|---|---:|---|
| Small | 8 px | Small labels and compact elements |
| Medium | 14 px | Inputs and small controls |
| Large | 22 px | Standard cards |
| XL | 28 px | Hero cards and large panels |
| 2XL | 32 px | Large feature surfaces |
| Pill | 999 px | Chips, segmented navigation, bottom nav |

### 4.3 Shadows and elevation

| Level | Value | Usage |
|---|---|---|
| 0 | `none` | Flat background |
| 1 | `0 2px 8px rgba(79,47,128,.05)` | Input and subtle lift |
| 2 | `0 8px 28px rgba(79,47,128,.09)` | Standard card |
| 3 | `0 12px 32px rgba(79,47,128,.14)` | Hovered card |
| 4 | `0 16px 40px rgba(38,23,72,.17)` | Dialog and floating surface |

In dark mode, use dark neutral shadows rather than bright purple shadows. Avoid using elevation as the only indicator of selected or focused state.

### 4.4 Blur and glass

Glass is reserved for floating elements such as the mobile bottom navigation. Use `backdrop-filter: blur(16px)` and a mostly opaque background. Keep normal content cards solid. Provide a solid fallback when backdrop-filter is unavailable.

### 4.5 Motion

| Motion | Duration |
|---|---:|
| Button feedback | 120 ms |
| Hover transition | 150 ms |
| Card transition | 180 ms |
| Page transition | 240 ms |
| Modal entrance | 240 ms |
| Mascot celebration | 500 ms |

Default easing: `cubic-bezier(0.2, 0.8, 0.2, 1)`. Buttons may scale to `0.98` while pressed. Progress changes may animate. Mascot motion should be occasional and short. Respect `prefers-reduced-motion: reduce`: remove decorative movement, parallax, and bounce; use instant or minimal state transitions.

## 5. Component specifications

All components must use semantic tokens and support light and dark themes. The common state system is:

- **Default:** normal surface and standard border.
- **Hover:** slightly changed surface and/or shadow on hover-capable devices.
- **Pressed:** subtle `scale(0.98)` or darker/lighter surface.
- **Focus-visible:** 3px ring with 2px offset; never suppress keyboard focus without replacement.
- **Disabled:** muted visual state, no interaction, and programmatic disabled state.
- **Selected:** selected surface, border, and icon or text indication. Do not rely on color alone.

### 5.1 Buttons

Variants: primary, secondary, outline, ghost, destructive, and icon.

- Primary: solid primary fill with primary-foreground label.
- Secondary: secondary fill with secondary-foreground label.
- Outline: transparent fill and visible border.
- Ghost: no persistent fill, hover surface only.
- Destructive: destructive fill and destructive-foreground label.
- Icon: square or circular surface with an accessible label.

Heights: 48px standard primary, 44–48px secondary, minimum 44px for icon buttons. Include optional leading/trailing icon. Support loading and disabled states. Dark mode uses dark semantic equivalents; do not hardcode light-mode fills.

### 5.2 Input, textarea, and select

- Input and select height: 48px.
- Textarea minimum height: 112px.
- Horizontal padding: 14px.
- Label above field; do not rely on placeholder as the label.
- Helper/error text below the field.
- Focus uses ring token; invalid state uses destructive border plus explanatory text and icon.
- Dark mode uses card/muted surfaces and semantic border/input tokens.

### 5.3 Segmented control

Use for Full Mode/Minimum Mode, Journal/Focus, date-range filters, and feature tabs. Height 40–44px, muted container, pill-like active item, clear selected label, keyboard-operable semantics. Each segment must expose selected state to assistive technology.

### 5.4 Chips and tags

Static tags are 28–32px high. Interactive chips need a 44px touch target even if the visible pill is smaller. Use category/status colors with a text label. Example statuses: Not Started, In Progress, Completed, Due for Review.

### 5.5 Cards

- **Standard card:** radius 22px, 16–20px padding, solid card surface, optional subtle shadow.
- **Stat tile:** icon, prominent numeric value, unit, and caption (e.g. “Water · 3 glasses”).
- **Hero progress card:** primary surface, progress summary, mascot, progress bar, optional XP.
- **Habit row:** category icon, habit title, progress/detail, and check control. Entire row can be tappable, but controls must remain understandable to screen readers.

### 5.6 Segmented progress bar

Height 8–12px, 4px segment gap, rounded segment ends. The number of segments follows the goal (e.g. 8 glasses). Show numeric progress as text as well as fill. Animate value changes over approximately 180ms, unless reduced motion is enabled.

### 5.7 Weekly streak calendar

Seven day columns with day labels and a 34–36px circular day marker. Completed days show a check icon; current day has an outline; uncompleted days remain neutral. A missed day must not be shown as a red failure. Tapping a date opens that day's details. Include accessible date and completion labels.

### 5.8 Monthly calendar

Seven-column calendar with 40–44px day cells, month navigation, current-day outline, selected-day fill, and a legend below. For period tracking, distinguish Period, Fertile Window, and Predicted dates using color plus text/pattern/accessible labels. Predicted dates must be visually differentiated from logged dates.

### 5.9 Emoji mood grid

Use a four-column grid on a 390px mobile viewport. Each tile is at least 72px tall with a 26–30px emoji and a visible text label. A selected tile has a primary border and subtle elevation. Allow one primary mood per day, editable later, with an optional note. Emoji must never appear without a text label.

Suggested moods: Happy, Calm, Motivated, Tired, Stressed, Sad, Angry, Grateful.

### 5.10 Bar charts and ring gauges

- Bar chart height: 120–160px; rounded bars; simple labels; tooltip/details on tap.
- Use a restrained color family rather than many colors.
- Ring gauge diameter: 96–120px; stroke 10–12px; muted track; value centered.
- Always provide numeric text summaries and accessible descriptions. Chart meaning must not depend on color alone.

### 5.11 Mobile bottom navigation

Five items: Home, Habits, Learn, Reflect, More. Fixed near the viewport bottom with safe-area inset support. Visible container height approximately 68px plus safe-area inset; width viewport minus 24px; pill radius 999px. Icons 20–22px, labels approximately 11px. Active item uses a selected lavender capsule and readable label. All five items have at least 44×44px hit targets.

### 5.12 Desktop sidebar

Width 248px, optionally collapsible to 76px. Place Clarisca identity at the top. Group navigation into Today, Learn, and Reflect; put Settings at the bottom. Active navigation uses a lavender/primary-tint surface and an icon/label state. Sidebar is used at viewport widths of 1024px and above.

### 5.13 Page header

Greeting, short supporting sentence, small mascot illustration, and optional action/notification button. Mobile header generally occupies 84–110px; desktop 72–96px. Breadcrumbs are optional on desktop. Keep the title hierarchy consistent.

### 5.14 Dialog and confirmation

On mobile, use a bottom sheet; on desktop, use a centered modal with max width around 420px, radius 24px, and 24px padding. Overlay may use approximately 35% black. Destructive actions require an explicit explanation and deliberate confirmation; outside-click or opening the dialog must never delete data.

### 5.15 Toast

Use icon + concise message for success, error, and information. Prefer top-center or a position that does not collide with bottom navigation. Standard duration is approximately 3 seconds; important errors should remain until dismissed or provide enough time to read. Do not use color alone.

### 5.16 Empty state

An empty state contains a small mascot/spot illustration, clear title, one short encouraging sentence, and optional CTA. Keep the illustration modest so users can reach the action without excessive scrolling. Do not shame users for having no data.

### 5.17 Achievement badges

Support bronze, silver, gold, and special achievements. Icon size 18–24px; always show the achievement name. Locked state uses muted surface; unlocked state may use gold or lavender accent. Do not communicate unlocked/locked status by color alone.

### 5.18 Focus timer

Timer numerals use tabular numbers and may use DM Mono. Main time display is approximately 52–64px, with session label, progress indicator, and Start/Pause/Resume/Reset controls. Store start timestamp and state so the timer can be reconciled when the user returns after a tab is backgrounded or browser is closed. Do not assume an interval continued running accurately in the background.

### 5.19 List rows

Minimum row height 64px. Leading icon container 36–40px; title 14–15px semibold; description 12–13px; trailing chevron/status/check. Gap approximately 12px. Use `border-subtle` for decorative row separators. Habit rows must maintain a minimum 44px interaction target.

## 6. Mascot and illustration guide

### 6.1 Original mascot: Clo

Clo is Clarisca's small companion: curious, gentle, optimistic, and supportive. Design a unique soft, rounded pebble/cloud-like creature with a slightly asymmetric, softly scalloped silhouette. Body color is lavender (`#A98AF4`) with a lighter highlight (`#D7C6FF`), small peach-pink cheeks, dark-purple oval eyes, a simple smiling mouth, tiny arms, and one small floating star as a signature detail. Keep the silhouette legible at 32–48px. Do not copy characters, mascots, logos, or exact artwork from the supplied references.

### 6.2 Required poses / expressions

1. **Welcome:** Clo waves with a warm smile; onboarding and dashboard greeting.
2. **Celebrating streak:** Clo makes a small joyful jump with a few floating stars; achievement moments only.
3. **Sleepy:** Clo rests with a small pillow and closed eyes; sleep feature and evening state.
4. **Drinking water:** Clo holds a blue water glass; hydration feature.
5. **Thinking / learning:** Clo reads a book or holds a small lightbulb; learning and critical thinking.
6. **Gentle encouragement:** Clo offers a small heart or supportive gesture; shown after a missed day or difficult check-in. Expression must stay kind, never disappointed or blaming.

### 6.3 Illustration consistency

Use soft 3D / soft-clay visual language, rounded shapes, minimal/no hard outlines, soft upper-left lighting, diffused shadow, and no more than 4–5 small decorative details. Palette: lavender primary with pink, mint, butter yellow, and soft blue accents. Ship assets locally as SVG or PNG with transparent backgrounds where appropriate. Suggested export sizes: 24px decorative detail, 48px inline mascot, 96px empty state, 256px card illustration, 512px onboarding hero. Keep the mascot's proportions and facial features consistent across every pose. Use original artwork only.

## 7. Screen layouts

Primary mobile reference viewport: **390 × 844px**. Use 16px horizontal page padding and responsive vertical scrolling. The bottom navigation remains fixed and must account for device safe-area insets.

### 7.1 Home / Dashboard

Top-to-bottom:
1. Greeting header: “Good morning, Clarisca!” with Clo.
2. Today's progress hero: completed count, percentage/progress bar, optional XP.
3. Today's routine preview with time and completion state.
4. Today's lesson card with Continue action.
5. Due for Review summary with flashcard count.
6. This Week activity summary.
7. Backup reminder with last backup status and action.
8. Fixed bottom navigation.

Prioritize hero progress, routine, and lesson near the top. Avoid an oversized illustration that pushes useful information below the fold.

### 7.2 My Habit Tracker overview

Top-to-bottom:
1. Header and current date.
2. Current streak summary.
3. Weekly streak calendar.
4. Daily summary: “x / y habits done”.
5. Water card with glasses count and one-tap +1.
6. Mood card with today's mood or check-in action.
7. Period tracker summary with estimated next date.
8. Sleep card with duration and quality.
9. Custom habits (workout, meditate, read, skincare, etc.).
10. Weekly activity summary.

Each category card opens its detail screen. Do not make the overview feel like a medical dashboard.

### 7.3 Water detail

Top-to-bottom: back/title header; Clo holding water; today's glasses count; segmented progress bar; large +1 Glass action; undo last addition; daily goal editor; optional reminder settings; weekly intake chart; concise hydration tip. One tap adds one glass. Provide undo and prevent accidental duplicate actions where practical.

### 7.4 Mood check-in

Top-to-bottom: title and reassuring prompt; 4×2 grid of eight emoji moods with labels; selected mood indication; optional note field; Save Mood button; short mood history. One primary mood per day is sufficient, but allow later edits. Store timestamp of the latest check-in/update.

### 7.5 Period calendar

Top-to-bottom: title; estimated next period card; monthly calendar; clear legend for Period / Fertile Window / Predicted; cycle summary; Log Period action; flow selector (light/medium/heavy); symptom selection; optional note; history. Allow users to log or correct start/end dates. Predicted cycle and fertile-window dates are estimates, not guarantees or contraceptive advice. Make uncertainty explicit.

### 7.6 Sleep log

Top-to-bottom: title; last-night sleep duration; bedtime input; wake-up input; automatically calculated duration (including overnight crossing); sleep quality 1–5; optional note; weekly bar chart; Save Sleep Log action.

### 7.7 Learn hub

Top-to-bottom: “Learn something new” header; search; category filter (All, Tech, Knowledge, Skills); Tech Academy card; Knowledge Academy card; Critical Thinking Lab card; English Lab card; Memory Training card; daily learning streak. Cards show a concise description, progress, and Continue action.

### 7.8 Knowledge lesson reader

Top-to-bottom: back action; academy/day metadata; lesson title; estimated reading time; learning objectives; long-form lesson; highlighted key concepts; glossary; references; Mark as Complete; Start Lesson Quiz. Use a single readable column, 16px body and approximately 1.7 line-height. Preserve heading hierarchy and make external references clear. The lesson content itself should be scrollable without sticky UI obstructing reading.

### 7.9 Flashcards

Top-to-bottom: deck title; card progress (e.g. 3/20); progress bar; main flashcard; tap/click to reveal answer; Again / Hard / Good / Easy rating actions; session summary. A spaced-repetition queue should prioritize cards based on review history and ratings, not just original order.

### 7.10 Journal & Focus

Top-to-bottom: page title; Journal / Focus segmented control. Journal view: search, date filter, writing prompt, text editor, mood tags, Save Entry, previous entries. Focus view: session duration, prominent timer, start/pause/resume/reset actions, self-reported distraction counter/log, and focus history. Keep personal writing private and local.

### 7.11 Progress & Analytics

Top-to-bottom: page title; XP and level card; level progress; time-range selector (7D, 30D, 3M, 1Y); learning trend; habit consistency chart; weekly routine completion; achievement collection; personal milestones. Describe trends without social comparison or guilt-inducing language.

### 7.12 Settings

Top-to-bottom: page title; theme selection (Light / Dark / System); language; local storage usage; Export Backup; Import Backup; PWA installation help; About Clarisca; Delete All Data. Destructive action must have explicit confirmation and clear consequences.

### 7.13 Other feature screens

| Feature | Required structure |
|---|---|
| Daily Routine | Week selector, Full Mode / Minimum Mode toggle, editable timeline, reorder/add activities, workout log, week view |
| Workout Log | Activity type, duration, intensity, optional note, workout history |
| Tech Academy | Topic cards, 10-hour budget per topic, logged hours, progress, mark topic done |
| Knowledge Academy | 90-day curriculum, day grouping, lesson reader, lesson status badges |
| Critical Thinking Lab | Case brief, analysis prompt, written response, self-review rubric, model answer revealed after response |
| English Lab | Placement estimate A2–C1, grammar, vocabulary, reading, speaking timer, writing practice |
| Memory Training | Daily assessment, lesson quiz, flashcards, spaced-review queue, quiz history |
| Knowledge Vault | Notes, concepts, questions, links, tags, search, create/edit/delete |

Daily Routine's Minimum Mode should show only essential activities and remain a valid success path. Do not label skipped Full Mode tasks as failures.

Tech Academy tracks a 10-hour budget for each topic. Knowledge Academy uses a 90-day curriculum. English placement is an informal estimate, not a certified proficiency test. Critical Thinking Lab should not reveal the model answer before the learner writes a response and completes self-review.

### 7.14 Desktop adaptation

At widths of 1024px and above:

- Use a 248px left sidebar, optionally collapsible to 76px.
- Main content area has approximately 32px padding and a max width around 1440px.
- Use a 12-column responsive grid where helpful.
- Home can place hero progress across 7–8 columns and routine/lesson in adjacent columns; weekly activity can span the full content width.
- Habit Tracker uses two main columns: water/mood/sleep/custom habits on one side, period calendar and weekly streak on the other.
- Reuse the same component system as mobile. Change layout and density, not the product's visual identity.

## 8. Accessibility requirements

- Minimum interactive target: 44×44px.
- Visible keyboard focus ring: 3px with 2px offset.
- Normal text contrast: at least 4.5:1; large text and meaningful UI graphics: at least 3:1.
- Never use color alone to communicate state.
- Every emoji selection includes a visible text label.
- Icon-only buttons require accessible names.
- Use semantic headings, buttons, links, form labels, and navigation landmarks.
- Use `aria-current` for active navigation, `aria-pressed` for toggles/selections, and polite live announcements for progress updates where appropriate.
- Dialogs must trap focus while open, close with Escape when appropriate, and return focus to the trigger.
- Charts need a text summary/table equivalent.
- Calendars must expose date, month, and status to assistive technology.
- Long lessons use clear headings, readable line length, and sufficient line-height.
- Respect reduced-motion preferences.
- Private personal data must not be sent to analytics or external services.

## 9. Voice and microcopy

Clarisca sounds like a supportive friend: warm, direct, calm, and encouraging. Praise process, not perfection. Never shame, compare, or imply that a missed day erases previous progress.

| Situation | Example |
|---|---|
| Morning greeting | “Good morning, Clarisca! Let's make today meaningful. ☀️” |
| Progress | “Look at you! You've made progress today.” |
| Habit completed | “One little promise kept. Well done!” |
| Missed habit | “It's okay. You can always begin again.” |
| Empty journal | “Your thoughts deserve a little space.” |
| Empty vault | “A new idea is waiting to be discovered.” |
| Lesson completed | “Another little piece of knowledge added!” |
| Seven-day streak | “Seven days of showing up. That's something to celebrate!” |
| Focus session | “Take a breath. One thing at a time.” |
| Backup reminder | “Your memories matter. Remember to back up your Clarisca data.” |

Avoid phrases such as “failed”, “lazy”, or “you missed your target”. Keep messages short and do not attach an emoji to every sentence.

## 10. Implementation handoff

### Required technical conventions

- React + TypeScript + Tailwind CSS v4.
- `lucide-react` for interface icons.
- shadcn-style semantic tokens mapped through Tailwind v4 `@theme inline`.
- Nunito Variable and DM Mono are self-hosted through Fontsource.
- Illustrations and mascot assets ship inside the application; no runtime CDN.
- IndexedDB is the primary data store; localStorage is reserved for small UI preferences such as theme.
- PWA service worker caches the application shell and local assets for offline use.
- No login, backend, or remote database.
- Implement typed models, CRUD repositories, data validation, backup/import, schema versioning, and migrations.
- Keep feature logic modular and separate from presentation components.
- Use explicit confirmation for destructive data deletion.

### Suggested feature grouping

- `today`: dashboard, habits, routine.
- `learn`: tech academy, knowledge academy, critical thinking, English, memory training.
- `reflect`: journal, focus, knowledge vault, analytics.
- `settings`: theme, storage, backup/import, data deletion.

### Definition of done for a screen

A screen is not complete until its main interactions work, state persists after refresh, empty/loading/error/success states are considered, keyboard focus works, light and dark themes are checked, and the layout has been verified at 390px and desktop width. Do not leave decorative controls that appear interactive but do nothing.

---

## CSS source file

The complete Tailwind CSS v4 stylesheet is maintained separately in [`../src/styles/design-system.css`](../src/styles/design-system.css). Keep that file and this document in sync when tokens change.
