/*
 * Achievements recognise cumulative activity. None depend on consecutive days,
 * so missing a day never loses or blocks anything.
 */
export interface ProgressStats {
  lessonsCompleted: number
  firstWeekCompleted: boolean
  quizzesSubmitted: number
  reviewsCompleted: number
  journalEntries: number
  minimumModeDays: number
  focusMinutes: number
  placementCompleted: boolean
  reasoningResponses: number
  workoutsLogged: number
  activeLearningDays: number
  notesSaved: number
}

export interface Achievement {
  id: string
  title: string
  description: string
  achieved: (s: ProgressStats) => boolean
}

export const achievements: Achievement[] = [
  {
    id: 'first-lesson',
    title: 'First lesson',
    description: 'Complete your first lesson.',
    achieved: (s) => s.lessonsCompleted >= 1,
  },
  {
    id: 'first-week',
    title: 'Week one',
    description: 'Complete every activity from Days 1–7.',
    achieved: (s) => s.firstWeekCompleted,
  },
  {
    id: 'five-lessons',
    title: 'Five lessons',
    description: 'Complete five lessons or activities.',
    achieved: (s) => s.lessonsCompleted >= 5,
  },
  {
    id: 'first-quiz',
    title: 'First quiz',
    description: 'Submit your first quiz.',
    achieved: (s) => s.quizzesSubmitted >= 1,
  },
  {
    id: 'reviews-10',
    title: 'Retrieval practice',
    description: 'Review 10 items from memory.',
    achieved: (s) => s.reviewsCompleted >= 10,
  },
  {
    id: 'reviews-50',
    title: 'Spaced practice',
    description: 'Review 50 items from memory.',
    achieved: (s) => s.reviewsCompleted >= 50,
  },
  {
    id: 'first-reflection',
    title: 'First reflection',
    description: 'Write your first journal entry.',
    achieved: (s) => s.journalEntries >= 1,
  },
  {
    id: 'minimum-mode',
    title: 'Showed up on a busy day',
    description: 'Complete a Minimum Mode day.',
    achieved: (s) => s.minimumModeDays >= 1,
  },
  {
    id: 'focus-hour',
    title: 'An hour of focus',
    description: 'Record 60 focused minutes in total.',
    achieved: (s) => s.focusMinutes >= 60,
  },
  {
    id: 'placement',
    title: 'Starting point',
    description: 'Complete the English placement assessment.',
    achieved: (s) => s.placementCompleted,
  },
  {
    id: 'first-reasoning',
    title: 'Reasoned response',
    description: 'Submit a self-reviewed reasoning response.',
    achieved: (s) => s.reasoningResponses >= 1,
  },
  {
    id: 'workouts-5',
    title: 'Moving regularly',
    description: 'Log five workouts.',
    achieved: (s) => s.workoutsLogged >= 5,
  },
  {
    id: 'active-days-7',
    title: 'Seven learning days',
    description: 'Learn on seven different days (not necessarily in a row).',
    achieved: (s) => s.activeLearningDays >= 7,
  },
  {
    id: 'notes-10',
    title: 'Growing vault',
    description: 'Save ten notes in the Knowledge Vault.',
    achieved: (s) => s.notesSaved >= 10,
  },
]

export function achievedIds(stats: ProgressStats): string[] {
  return achievements.filter((a) => a.achieved(stats)).map((a) => a.id)
}
