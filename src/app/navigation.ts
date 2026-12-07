import {
  Archive,
  Brain,
  CalendarCheck,
  ChartLine,
  CodeXml,
  Languages,
  LayoutDashboard,
  Library,
  NotebookPen,
  Scale,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface AppModule {
  id: string
  path: string
  label: string
  /** Shorter label for the mobile bottom navigation. */
  shortLabel?: string
  description: string
  icon: LucideIcon
  /** Set while the module is not built yet; drives the placeholder page. */
  planned?: { phase: number; scope: string[] }
}

/** Primary navigation, in PRD §4.1 order. */
export const primaryModules: AppModule[] = [
  {
    id: 'dashboard',
    path: '/',
    label: 'Dashboard',
    shortLabel: 'Today',
    description: 'What to do, learn, and review today.',
    icon: LayoutDashboard,
  },
  {
    id: 'routine',
    path: '/routine',
    label: 'Daily Routine',
    shortLabel: 'Routine',
    description:
      'Your editable daily schedule, Full Mode and Minimum Mode, habits, and workouts.',
    icon: CalendarCheck,
    planned: {
      phase: 1,
      scope: [
        'An editable schedule, seeded once from the default routine',
        'Daily and weekly views where items can be completed, skipped, or rescheduled',
        'Full Mode and Minimum Mode for busy or low-energy days',
        'Habit and workout logs',
      ],
    },
  },
  {
    id: 'tech',
    path: '/tech',
    label: 'Tech Academy',
    shortLabel: 'Tech',
    description:
      'A front-end career path through JavaScript, TypeScript, React, testing, performance, and architecture.',
    icon: CodeXml,
    planned: {
      phase: 2,
      scope: [
        'A 12-week roadmap from JavaScript fundamentals to front-end system design',
        'Lessons with code examples, practical tasks, and official documentation references',
        'Lesson progress saved on this device',
      ],
    },
  },
  {
    id: 'knowledge',
    path: '/knowledge',
    label: 'Knowledge Academy',
    shortLabel: 'Learn',
    description:
      'The 90-day evening curriculum across thinking, psychology, history, economics, English, and science.',
    icon: Library,
    planned: {
      phase: 2,
      scope: [
        'The full 90-day curriculum map, starting from a date you choose',
        'A fully written first week and a starter lesson for every track',
        'Planned lessons clearly marked until they are written',
      ],
    },
  },
  {
    id: 'critical-thinking',
    path: '/critical-thinking',
    label: 'Critical Thinking Lab',
    shortLabel: 'Thinking',
    description:
      'Reasoning exercises and case analysis reviewed against a transparent rubric.',
    icon: Scale,
    planned: {
      phase: 4,
      scope: [
        'Case exercises and argument practice',
        'Written responses reviewed against a visible 1–4 rubric',
        'Self-review with editorially written model responses (no automated grading)',
      ],
    },
  },
  {
    id: 'english',
    path: '/english',
    label: 'English Lab',
    shortLabel: 'English',
    description:
      'Progressive English practice informed by CEFR stages A2 to C1, with Indonesian glossary support.',
    icon: Languages,
    planned: {
      phase: 4,
      scope: [
        'A placement assessment that gives an estimated starting point (not a certification)',
        'Grammar, vocabulary, reading, speaking-prompt, and writing practice',
        'Indonesian glossary notes where available',
      ],
    },
  },
  {
    id: 'memory',
    path: '/memory',
    label: 'Memory Training',
    shortLabel: 'Review',
    description:
      'Quizzes, flashcards, and scheduled retrieval practice for what you have learned.',
    icon: Brain,
    planned: {
      phase: 3,
      scope: [
        'A daily assessment of up to 10 questions, with explanations after you submit',
        'Flashcards with a simple, explainable review schedule',
        'A due-review queue that brings back weaker items sooner',
      ],
    },
  },
  {
    id: 'journal',
    path: '/journal',
    label: 'Journal & Focus',
    shortLabel: 'Journal',
    description:
      'Private reflections, optional mood check-ins, a focus timer, and a self-reported distraction log.',
    icon: NotebookPen,
    planned: {
      phase: 5,
      scope: [
        'Daily reflection entries with search and date filters',
        'Optional, skippable mood check-ins',
        'A focus timer that recovers after a refresh',
        'A manual distraction log with weekly trends',
      ],
    },
  },
  {
    id: 'vault',
    path: '/vault',
    label: 'Knowledge Vault',
    shortLabel: 'Vault',
    description:
      'Your own library of notes, concepts, vocabulary, open questions, and references.',
    icon: Archive,
    planned: {
      phase: 5,
      scope: [
        'Notes with tags, optional lesson links, and source URLs',
        'Search and filters',
      ],
    },
  },
  {
    id: 'progress',
    path: '/progress',
    label: 'Progress & Analytics',
    shortLabel: 'Progress',
    description:
      'Descriptive trends built only from activity you have recorded.',
    icon: ChartLine,
    planned: {
      phase: 6,
      scope: [
        'Lessons by track, quiz accuracy, reviews, routines, workouts, and focus minutes',
        'XP, levels, and achievements, which are never presented as intelligence measures',
      ],
    },
  },
]

export const settingsModule: AppModule = {
  id: 'settings',
  path: '/settings',
  label: 'Settings',
  description: 'Appearance, data, and privacy.',
  icon: Settings,
}

const MOBILE_PRIMARY_IDS = ['dashboard', 'routine', 'knowledge', 'memory']

/** Bottom-nav destinations on mobile: do today, learn today, review. */
export const mobilePrimaryModules = primaryModules.filter((m) =>
  MOBILE_PRIMARY_IDS.includes(m.id),
)

/** Everything else, reachable from the mobile More screen. */
export const moreModules = [
  ...primaryModules.filter((m) => !MOBILE_PRIMARY_IDS.includes(m.id)),
  settingsModule,
]

export function getModule(id: string): AppModule {
  const found = [...primaryModules, settingsModule].find((m) => m.id === id)
  if (!found) throw new Error(`Unknown module: ${id}`)
  return found
}
