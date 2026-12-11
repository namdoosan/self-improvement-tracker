/**
 * Local calendar dates as `YYYY-MM-DD` keys in the device's timezone.
 *
 * Never derive a date key from `toISOString()`: it returns the UTC date, which
 * is the previous or next day near midnight in non-UTC timezones.
 * Arithmetic goes through local noon so DST shifts cannot change the day.
 */
export type LocalDateKey = string

const DATE_KEY = /^(\d{4})-(\d{2})-(\d{2})$/

export function toLocalDateKey(date: Date): LocalDateKey {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isLocalDateKey(value: unknown): value is LocalDateKey {
  if (typeof value !== 'string') return false
  const match = DATE_KEY.exec(value)
  if (!match) return false
  const date = parseLocalDateKey(value)
  return toLocalDateKey(date) === value // rejects 2026-02-31 etc.
}

/** Local noon on the given day. */
export function parseLocalDateKey(key: LocalDateKey): Date {
  const match = DATE_KEY.exec(key)
  if (!match) throw new Error(`Invalid local date key: ${key}`)
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12)
}

export function addDays(key: LocalDateKey, days: number): LocalDateKey {
  const date = parseLocalDateKey(key)
  date.setDate(date.getDate() + days)
  return toLocalDateKey(date)
}

/** Whole days from `from` to `to` (negative if `to` is earlier). */
export function daysBetween(from: LocalDateKey, to: LocalDateKey): number {
  const ms = parseLocalDateKey(to).getTime() - parseLocalDateKey(from).getTime()
  return Math.round(ms / 86_400_000)
}

/** 0 = Sunday … 6 = Saturday, matching `Date.getDay()`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export function weekdayOf(key: LocalDateKey): Weekday {
  return parseLocalDateKey(key).getDay() as Weekday
}

/** Monday of the week containing `key` (weeks run Monday–Sunday). */
export function startOfWeek(key: LocalDateKey): LocalDateKey {
  const offset = (weekdayOf(key) + 6) % 7
  return addDays(key, -offset)
}

export function weekDates(key: LocalDateKey): LocalDateKey[] {
  const monday = startOfWeek(key)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

/** Weekdays in display order, Monday first. */
export const WEEKDAYS_MONDAY_FIRST: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 0]

export function weekdayShortName(day: Weekday): string {
  // 2023-01-01 was a Sunday.
  return new Date(2023, 0, 1 + day, 12).toLocaleDateString(undefined, {
    weekday: 'short',
  })
}

export function formatLocalDate(
  key: LocalDateKey,
  options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  },
): string {
  return parseLocalDateKey(key).toLocaleDateString(undefined, options)
}

/** `HH:MM` 24-hour time. */
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

export function minutesOfDay(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/** `YYYY-MM` of a date key. */
export const monthOf = (date: LocalDateKey) => date.slice(0, 7)

/** The `YYYY-MM` month `delta` months after `month`. */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1, 12)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
