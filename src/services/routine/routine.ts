import type {
  HabitDefinition,
  HabitLog,
  RoutineLog,
  RoutineMode,
  RoutineStatus,
  RoutineTemplate,
} from '@/database/schema'
import {
  TIME_PATTERN,
  minutesOfDay,
  weekdayOf,
  type LocalDateKey,
} from '@/lib/date'

export function routineLogId(localDate: LocalDateKey, routineId: string) {
  return `${localDate}:${routineId}`
}

export function habitLogId(localDate: LocalDateKey, habitId: string) {
  return `${localDate}:${habitId}`
}

/** Enabled items of `mode` scheduled on the weekday of `date`, in the user's order. */
export function itemsForDate(
  templates: RoutineTemplate[],
  date: LocalDateKey,
  mode: RoutineMode,
): RoutineTemplate[] {
  const weekday = weekdayOf(date)
  return templates
    .filter(
      (t) => t.enabled && t.mode === mode && t.daysOfWeek.includes(weekday),
    )
    .sort((a, b) => a.sortOrder - b.sortOrder)
}

export interface DaySummary {
  scheduled: number
  completed: number
  skipped: number
  rescheduled: number
  /** No status recorded yet (rescheduled items count separately). */
  open: number
  /**
   * completed / (scheduled − skipped). Skipping is a legitimate choice, not a
   * failure, so skipped items leave the denominator. null when nothing remains.
   */
  completionRate: number | null
}

export function summarizeDay(
  items: RoutineTemplate[],
  logs: Pick<RoutineLog, 'routineId' | 'status'>[],
): DaySummary {
  const statusById = new Map(logs.map((log) => [log.routineId, log.status]))
  const count = (status: RoutineStatus) =>
    items.filter((item) => statusById.get(item.id) === status).length
  const completed = count('completed')
  const skipped = count('skipped')
  const rescheduled = count('rescheduled')
  const counted = items.length - skipped
  return {
    scheduled: items.length,
    completed,
    skipped,
    rescheduled,
    open: items.length - completed - skipped - rescheduled,
    completionRate: counted > 0 ? completed / counted : null,
  }
}

/** First item that is not completed or skipped, in schedule order. */
export function nextOpenItem(
  items: RoutineTemplate[],
  logs: Pick<RoutineLog, 'routineId' | 'status'>[],
): RoutineTemplate | undefined {
  const statusById = new Map(logs.map((log) => [log.routineId, log.status]))
  return items.find((item) => {
    const status = statusById.get(item.id)
    return status !== 'completed' && status !== 'skipped'
  })
}

export type RoutineDraft = Pick<
  RoutineTemplate,
  'title' | 'description' | 'category' | 'daysOfWeek' | 'enabled' | 'mode'
> & {
  startTime: string
  endTime: string
  targetMinutes: string
}

export type DraftErrors<T> = Partial<Record<keyof T, string>>

export function validateRoutineDraft(
  draft: RoutineDraft,
): DraftErrors<RoutineDraft> {
  const errors: DraftErrors<RoutineDraft> = {}
  const title = draft.title.trim()
  if (!title) errors.title = 'Enter a title.'
  else if (title.length > 80)
    errors.title = 'Keep the title under 80 characters.'

  if (draft.startTime && !TIME_PATTERN.test(draft.startTime))
    errors.startTime = 'Use a 24-hour time such as 07:00.'
  if (draft.endTime && !TIME_PATTERN.test(draft.endTime))
    errors.endTime = 'Use a 24-hour time such as 07:15.'
  if (draft.endTime && !draft.startTime)
    errors.startTime = 'Add a start time for this end time.'
  if (
    !errors.startTime &&
    !errors.endTime &&
    draft.startTime &&
    draft.endTime &&
    minutesOfDay(draft.endTime) <= minutesOfDay(draft.startTime)
  )
    errors.endTime = 'End time must be after the start time.'

  if (draft.targetMinutes) {
    const minutes = Number(draft.targetMinutes)
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600)
      errors.targetMinutes = 'Use a whole number of minutes between 1 and 600.'
  }
  if (draft.daysOfWeek.length === 0)
    errors.daysOfWeek = 'Choose at least one day.'
  return errors
}

/** Convert a validated draft into template fields (empty strings become undefined). */
export function draftToTemplateFields(draft: RoutineDraft) {
  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    category: draft.category,
    mode: draft.mode,
    enabled: draft.enabled,
    daysOfWeek: [...draft.daysOfWeek].sort(),
    startTime: draft.startTime || undefined,
    endTime: draft.endTime || undefined,
    targetMinutes: draft.targetMinutes
      ? Number(draft.targetMinutes)
      : undefined,
  }
}

/**
 * New sort orders after moving `id` one step within its list. Returns the
 * changed records only; empty when the move is not possible.
 */
export function moveInOrder<T extends { id: string; sortOrder: number }>(
  list: T[],
  id: string,
  direction: -1 | 1,
): Array<{ id: string; sortOrder: number }> {
  const ordered = [...list].sort((a, b) => a.sortOrder - b.sortOrder)
  const index = ordered.findIndex((item) => item.id === id)
  const target = index + direction
  if (index < 0 || target < 0 || target >= ordered.length) return []
  const a = ordered[index]
  const b = ordered[target]
  // Swap positions; if sortOrders collide, fall back to list positions.
  const [orderA, orderB] =
    a.sortOrder === b.sortOrder ? [target, index] : [b.sortOrder, a.sortOrder]
  return [
    { id: a.id, sortOrder: orderA },
    { id: b.id, sortOrder: orderB },
  ]
}

export interface HabitWeekSummary {
  done: number
  skipped: number
  days: number
  targetPerWeek: number
}

/** Descriptive count over the given dates (usually the last 7 days). */
export function summarizeHabit(
  habit: Pick<HabitDefinition, 'id' | 'targetPerWeek'>,
  logs: Pick<HabitLog, 'habitId' | 'localDate' | 'status'>[],
  dates: LocalDateKey[],
): HabitWeekSummary {
  const inRange = new Set(dates)
  const relevant = logs.filter(
    (l) => l.habitId === habit.id && inRange.has(l.localDate),
  )
  return {
    done: relevant.filter((l) => l.status === 'done').length,
    skipped: relevant.filter((l) => l.status === 'skipped').length,
    days: dates.length,
    targetPerWeek: habit.targetPerWeek,
  }
}

/** e.g. "3 of 7 done · 1 skipped" — skipped items are not counted against the total. */
export function describeSummary(summary: DaySummary): string {
  const parts = [
    `${summary.completed} of ${summary.scheduled - summary.skipped} done`,
  ]
  if (summary.skipped) parts.push(`${summary.skipped} skipped`)
  if (summary.rescheduled) parts.push(`${summary.rescheduled} rescheduled`)
  return parts.join(' · ')
}
