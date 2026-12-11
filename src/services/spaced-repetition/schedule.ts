import { addDays, type LocalDateKey } from '@/lib/date'

/*
 * A simple, explainable review schedule (a reduced SM-2):
 *   Again → back tomorrow, and the item starts over.
 *   Hard  → 2 days the first time, then the gap grows slowly (×1.2).
 *   Good  → 3 days, then 7 days, then the gap grows by the ease factor (starts at 2.5).
 *   Easy  → 4 days, then 10 days, then ease × 1.3; raises the ease a little (max 3.0).
 * Every "Again" or "Hard" lowers the ease factor a little (never below 1.3), so
 * items that keep causing trouble return more often.
 */
export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy'

export interface ScheduleState {
  intervalDays: number
  easeFactor: number
  repetitions: number
  lapses: number
}

export const INITIAL_EASE = 2.5
const MIN_EASE = 1.3
const MAX_EASE = 3

export const newScheduleState = (): ScheduleState => ({
  intervalDays: 0,
  easeFactor: INITIAL_EASE,
  repetitions: 0,
  lapses: 0,
})

export function nextSchedule(
  state: ScheduleState,
  grade: ReviewGrade,
  today: LocalDateKey,
): ScheduleState & { dueAt: LocalDateKey } {
  let { intervalDays, easeFactor, repetitions, lapses } = state

  if (grade === 'again') {
    intervalDays = 1
    repetitions = 0
    lapses += 1
    easeFactor = Math.max(MIN_EASE, easeFactor - 0.2)
  } else if (grade === 'hard') {
    intervalDays =
      repetitions === 0
        ? 2
        : Math.max(intervalDays + 1, Math.round(intervalDays * 1.2))
    repetitions += 1
    easeFactor = Math.max(MIN_EASE, easeFactor - 0.15)
  } else if (grade === 'easy') {
    if (repetitions === 0) intervalDays = 4
    else if (repetitions === 1) intervalDays = 10
    else
      intervalDays = Math.max(
        intervalDays + 1,
        Math.round(intervalDays * easeFactor * 1.3),
      )
    repetitions += 1
    easeFactor = Math.min(MAX_EASE, easeFactor + 0.15)
  } else {
    if (repetitions === 0) intervalDays = 3
    else if (repetitions === 1) intervalDays = 7
    else
      intervalDays = Math.max(
        intervalDays + 1,
        Math.round(intervalDays * easeFactor),
      )
    repetitions += 1
  }

  return {
    intervalDays,
    easeFactor: Math.round(easeFactor * 100) / 100,
    repetitions,
    lapses,
    dueAt: addDays(today, intervalDays),
  }
}

export const gradeLabels: Record<ReviewGrade, { label: string; hint: string }> =
  {
    again: { label: 'Again', hint: 'Did not remember: back tomorrow' },
    hard: { label: 'Hard', hint: 'Remembered with effort: short gap' },
    good: { label: 'Good', hint: 'Remembered well: longer gap' },
    easy: { label: 'Easy', hint: 'Knew it instantly: longest gap' },
  }

/** Map other signals onto grades so everything shares one schedule. */
export const gradeFromConfidence = (
  c: 'low' | 'medium' | 'high',
): ReviewGrade => (c === 'low' ? 'again' : c === 'medium' ? 'hard' : 'good')

export const gradeFromRecall = (
  r: 'not-yet' | 'partly' | 'well',
): ReviewGrade => (r === 'not-yet' ? 'again' : r === 'partly' ? 'hard' : 'good')

export const gradeFromAnswer = (
  correct: boolean,
  unsure: boolean,
): ReviewGrade => (!correct ? 'again' : unsure ? 'hard' : 'good')
