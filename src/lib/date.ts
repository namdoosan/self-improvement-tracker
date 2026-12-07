/**
 * Local calendar date as `YYYY-MM-DD` in the device's timezone.
 * Never use `toISOString()` for this: it returns the UTC date, which is the
 * previous or next day near midnight in non-UTC timezones.
 */
export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
