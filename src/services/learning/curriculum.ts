import type { LessonProgress } from '@/database/schema'
import { addDays, daysBetween, type LocalDateKey } from '@/lib/date'

export type JourneyPosition =
  | { state: 'not-started' }
  | { state: 'upcoming'; daysUntil: number }
  | { state: 'active'; day: number }
  | { state: 'finished'; daysSinceEnd: number }

/** Where today falls in the journey. Day 1 is the start date itself. */
export function journeyPosition(
  startDate: LocalDateKey | undefined,
  today: LocalDateKey,
  length = 90,
): JourneyPosition {
  if (!startDate) return { state: 'not-started' }
  const offset = daysBetween(startDate, today)
  if (offset < 0) return { state: 'upcoming', daysUntil: -offset }
  if (offset >= length)
    return { state: 'finished', daysSinceEnd: offset - length + 1 }
  return { state: 'active', day: offset + 1 }
}

export function dateForDay(startDate: LocalDateKey, day: number): LocalDateKey {
  return addDays(startDate, day - 1)
}

export type ActivityStatus =
  'completed' | 'in-progress' | 'available' | 'planned'

export function activityStatus(
  authored: boolean,
  progress: Pick<LessonProgress, 'status'> | undefined,
): ActivityStatus {
  if (!authored) return 'planned'
  if (progress?.status === 'completed') return 'completed'
  if (progress) return 'in-progress'
  return 'available'
}
