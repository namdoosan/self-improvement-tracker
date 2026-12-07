import type {
  RoutineCategory,
  RoutineMode,
  RoutineStatus,
} from '@/database/schema'
import {
  WEEKDAYS_MONDAY_FIRST,
  weekdayShortName,
  type Weekday,
} from '@/lib/date'

export const categoryLabels: Record<RoutineCategory, string> = {
  workout: 'Workout',
  preparation: 'Preparation',
  work: 'Work',
  learning: 'Learning',
  'critical-thinking': 'Critical thinking',
  break: 'Break',
  review: 'Review',
  reflection: 'Reflection',
  other: 'Other',
}

export const modeLabels: Record<RoutineMode, string> = {
  full: 'Full Mode',
  minimum: 'Minimum Mode',
}

export const statusLabels: Record<RoutineStatus, string> = {
  completed: 'Completed',
  skipped: 'Skipped',
  rescheduled: 'Rescheduled',
}

export const modeOptions = (Object.keys(modeLabels) as RoutineMode[]).map(
  (value) => ({
    value,
    label: modeLabels[value],
  }),
)

export function daysLabel(days: Weekday[]): string {
  const set = new Set(days)
  if (set.size === 7) return 'Every day'
  if (set.size === 5 && [1, 2, 3, 4, 5].every((d) => set.has(d as Weekday)))
    return 'Weekdays'
  if (set.size === 2 && set.has(0) && set.has(6)) return 'Weekends'
  return WEEKDAYS_MONDAY_FIRST.filter((d) => set.has(d))
    .map(weekdayShortName)
    .join(', ')
}

export function timeRange(start?: string, end?: string): string {
  if (start && end) return `${start}–${end}`
  return start ?? 'Any time'
}
