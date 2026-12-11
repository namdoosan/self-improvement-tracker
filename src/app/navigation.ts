import {
  Archive,
  Brain,
  CalendarCheck,
  ChartLine,
  CodeXml,
  Ellipsis,
  GraduationCap,
  HeartPulse,
  House,
  Languages,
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
  /** Sidebar section; unset for Settings. */
  group?: NavGroupId
}

export type NavGroupId = 'today' | 'learn' | 'reflect'

export const navGroups: Array<{ id: NavGroupId; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'learn', label: 'Learn' },
  { id: 'reflect', label: 'Reflect' },
]

/** Primary navigation, in PRD §4.1 order. */
export const primaryModules: AppModule[] = [
  {
    id: 'dashboard',
    group: 'today',
    path: '/',
    label: 'Dashboard',
    shortLabel: 'Home',
    description: 'What to do, learn, and review today.',
    icon: House,
  },
  {
    id: 'habits',
    group: 'today',
    path: '/habits',
    label: 'My Habit Tracker',
    shortLabel: 'Habits',
    description:
      'Water, mood, sleep, cycle, and the small habits you choose to keep.',
    icon: HeartPulse,
  },
  {
    id: 'routine',
    group: 'today',
    path: '/routine',
    label: 'Daily Routine',
    shortLabel: 'Routine',
    description:
      'Your editable daily schedule, Full Mode and Minimum Mode, habits, and workouts.',
    icon: CalendarCheck,
  },
  {
    id: 'tech',
    group: 'learn',
    path: '/tech',
    label: 'Tech Academy',
    shortLabel: 'Tech',
    description:
      'Self-study topics in and beyond IT: front-end, back-end, cloud, AI, security, and emerging technology.',
    icon: CodeXml,
  },
  {
    id: 'knowledge',
    group: 'learn',
    path: '/knowledge',
    label: 'Knowledge Academy',
    shortLabel: 'Learn',
    description:
      'The 90-day evening curriculum across thinking, psychology, history, economics, English, and science.',
    icon: Library,
  },
  {
    id: 'critical-thinking',
    group: 'learn',
    path: '/critical-thinking',
    label: 'Critical Thinking Lab',
    shortLabel: 'Thinking',
    description:
      'Reasoning exercises and case analysis reviewed against a transparent rubric.',
    icon: Scale,
  },
  {
    id: 'english',
    group: 'learn',
    path: '/english',
    label: 'English Lab',
    shortLabel: 'English',
    description:
      'Progressive English practice informed by CEFR stages A2 to C1, with Indonesian glossary support.',
    icon: Languages,
  },
  {
    id: 'memory',
    group: 'learn',
    path: '/memory',
    label: 'Memory Training',
    shortLabel: 'Review',
    description:
      'Quizzes, flashcards, and scheduled retrieval practice for what you have learned.',
    icon: Brain,
  },
  {
    id: 'journal',
    group: 'reflect',
    path: '/journal',
    label: 'Journal & Focus',
    shortLabel: 'Journal',
    description:
      'Private reflections, optional mood check-ins, a focus timer, and a self-reported distraction log.',
    icon: NotebookPen,
  },
  {
    id: 'vault',
    group: 'reflect',
    path: '/vault',
    label: 'Knowledge Vault',
    shortLabel: 'Vault',
    description:
      'Your own library of notes, concepts, vocabulary, open questions, and references.',
    icon: Archive,
  },
  {
    id: 'progress',
    group: 'reflect',
    path: '/progress',
    label: 'Progress & Analytics',
    shortLabel: 'Progress',
    description:
      'Descriptive trends built only from activity you have recorded.',
    icon: ChartLine,
  },
]

export const settingsModule: AppModule = {
  id: 'settings',
  path: '/settings',
  label: 'Settings',
  description: 'Appearance, data, and privacy.',
  icon: Settings,
}

export const groupModules = (group: NavGroupId) =>
  primaryModules.filter((m) => m.group === group)

/** Modules reachable from the mobile More screen (not Home, Habits, or a hub). */
export const moreModules = [getModule('routine'), settingsModule]

export interface BottomNavItem {
  label: string
  path: string
  icon: LucideIcon
  /** Paths (besides `path`) under which this item counts as current. */
  owns: string[]
}

const pathsOf = (modules: AppModule[]) => modules.map((m) => m.path)

/** Mobile bottom navigation (§5.11): Home, Habits, Learn, Reflect, More. */
export const bottomNavItems: BottomNavItem[] = [
  { label: 'Home', path: '/', icon: House, owns: [] },
  { label: 'Habits', path: '/habits', icon: HeartPulse, owns: [] },
  {
    label: 'Learn',
    path: '/learn',
    icon: GraduationCap,
    owns: pathsOf(groupModules('learn')),
  },
  {
    label: 'Reflect',
    path: '/reflect',
    icon: NotebookPen,
    owns: pathsOf(groupModules('reflect')),
  },
  { label: 'More', path: '/more', icon: Ellipsis, owns: pathsOf(moreModules) },
]

/** Whether `pathname` is `path` itself or a page beneath it. */
export function isWithin(pathname: string, path: string): boolean {
  if (path === '/') return pathname === '/'
  return pathname === path || pathname.startsWith(`${path}/`)
}

export function getModule(id: string): AppModule {
  const found = [...primaryModules, settingsModule].find((m) => m.id === id)
  if (!found) throw new Error(`Unknown module: ${id}`)
  return found
}
