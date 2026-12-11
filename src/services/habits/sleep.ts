import { minutesOfDay, TIME_PATTERN } from '@/lib/date'

const DAY = 24 * 60
/** Longer than this is almost certainly a typo (e.g. AM/PM swapped). */
export const MAX_SLEEP_MINUTES = 16 * 60

/** Minutes from bedtime to wake time, crossing midnight when wake is earlier on the clock. */
export function sleepMinutes(bedtime: string, wakeTime: string): number {
  const diff = minutesOfDay(wakeTime) - minutesOfDay(bedtime)
  return diff <= 0 ? diff + DAY : diff
}

export function validateSleepTimes(
  bedtime: string,
  wakeTime: string,
): string | null {
  if (!TIME_PATTERN.test(bedtime) || !TIME_PATTERN.test(wakeTime))
    return 'Enter both times.'
  if (bedtime === wakeTime) return 'Bedtime and wake-up time are the same.'
  if (sleepMinutes(bedtime, wakeTime) > MAX_SLEEP_MINUTES)
    return 'That is more than 16 hours. Check the times (AM/PM).'
  return null
}

/** "7h 30m", "45m", "8h". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m}m`
  return m ? `${h}h ${m}m` : `${h}h`
}
