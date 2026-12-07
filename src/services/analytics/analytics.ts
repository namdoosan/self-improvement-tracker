import type {
  DayModeRecord,
  QuizAttempt,
  RoutineLog,
  RoutineTemplate,
} from '@/database/schema'
import {
  addDays,
  startOfWeek,
  toLocalDateKey,
  type LocalDateKey,
} from '@/lib/date'
import { itemsForDate, summarizeDay } from '@/services/routine/routine'

/** Local calendar day of an ISO timestamp. */
export const localDateOf = (iso: string): LocalDateKey =>
  toLocalDateKey(new Date(iso))

export function countDistinctDays(dates: Iterable<LocalDateKey>): number {
  return new Set(dates).size
}

export function lastNDays(today: LocalDateKey, n: number): LocalDateKey[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - n + 1))
}

/** Monday-based weeks, oldest first, ending with the current week. */
export function lastNWeeks(today: LocalDateKey, n: number): LocalDateKey[] {
  const current = startOfWeek(today)
  return Array.from({ length: n }, (_, i) => addDays(current, (i - n + 1) * 7))
}

export function sumByDay<T>(
  items: T[],
  dateOf: (t: T) => LocalDateKey,
  valueOf: (t: T) => number,
  days: LocalDateKey[],
) {
  const totals = new Map(days.map((d) => [d, 0]))
  for (const item of items) {
    const d = dateOf(item)
    if (totals.has(d)) totals.set(d, totals.get(d)! + valueOf(item))
  }
  return days.map((date) => ({ date, value: totals.get(date)! }))
}

export function sumByWeek<T>(
  items: T[],
  dateOf: (t: T) => LocalDateKey,
  valueOf: (t: T) => number,
  weeks: LocalDateKey[],
) {
  const totals = new Map(weeks.map((w) => [w, 0]))
  for (const item of items) {
    const w = startOfWeek(dateOf(item))
    if (totals.has(w)) totals.set(w, totals.get(w)! + valueOf(item))
  }
  return weeks.map((weekStart) => ({
    weekStart,
    value: totals.get(weekStart)!,
  }))
}

/** Correct answers / questions per week; weeks without quizzes have total 0. */
export function quizAccuracyByWeek(
  attempts: Pick<QuizAttempt, 'localDate' | 'score' | 'maxScore'>[],
  weeks: LocalDateKey[],
) {
  const correct = sumByWeek(
    attempts,
    (a) => a.localDate,
    (a) => a.score,
    weeks,
  )
  const total = sumByWeek(
    attempts,
    (a) => a.localDate,
    (a) => a.maxScore,
    weeks,
  )
  return weeks.map((weekStart, i) => ({
    weekStart,
    correct: correct[i].value,
    total: total[i].value,
  }))
}

/**
 * Routine completion over a set of days, using each day's chosen mode.
 * Skipped items are left out of the total, as in the daily view.
 */
export function routineCompletion(
  templates: RoutineTemplate[],
  logs: Pick<RoutineLog, 'routineId' | 'status' | 'localDate'>[],
  modes: Pick<DayModeRecord, 'localDate' | 'mode'>[],
  days: LocalDateKey[],
) {
  const modeByDate = new Map(modes.map((m) => [m.localDate, m.mode]))
  let completed = 0
  let counted = 0
  for (const day of days) {
    const items = itemsForDate(templates, day, modeByDate.get(day) ?? 'full')
    const summary = summarizeDay(
      items,
      logs.filter((l) => l.localDate === day),
    )
    completed += summary.completed
    counted += summary.scheduled - summary.skipped
  }
  return { completed, counted, rate: counted > 0 ? completed / counted : null }
}
