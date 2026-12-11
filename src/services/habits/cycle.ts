import type { PeriodLog } from '@/database/schema'
import { addDays, daysBetween, type LocalDateKey } from '@/lib/date'

/*
 * Cycle estimates from the user's own logs. These are calendar averages, not medical
 * predictions or contraceptive advice: the UI must always present them as estimates.
 */

export const DEFAULT_CYCLE_DAYS = 28
export const DEFAULT_PERIOD_DAYS = 5
/** Gaps outside this range are treated as missed logs, not real cycles. */
const PLAUSIBLE_CYCLE = { min: 15, max: 60 }
const MAX_PERIOD_DAYS = 14
/** Only recent cycles count, so the estimate follows changes over time. */
const RECENT = 6

type PeriodDates = Pick<PeriodLog, 'startDate' | 'endDate'>

export interface CycleEstimate {
  cycleDays: number
  periodDays: number
  lastStart: LocalDateKey
  nextStart: LocalDateKey
  nextEnd: LocalDateKey
  fertileStart: LocalDateKey
  fertileEnd: LocalDateKey
  /** Number of complete cycles the averages come from; 0 means defaults were used. */
  basedOnCycles: number
}

const average = (values: number[]) =>
  Math.round(values.reduce((sum, v) => sum + v, 0) / values.length)

export function periodLength(period: PeriodDates): number | undefined {
  if (!period.endDate) return undefined
  return daysBetween(period.startDate, period.endDate) + 1
}

export function estimateCycle(periods: PeriodDates[]): CycleEstimate | null {
  const sorted = [...periods].sort((a, b) =>
    a.startDate.localeCompare(b.startDate),
  )
  if (sorted.length === 0) return null
  const gaps = sorted
    .slice(1)
    .map((p, i) => daysBetween(sorted[i].startDate, p.startDate))
    .filter((g) => g >= PLAUSIBLE_CYCLE.min && g <= PLAUSIBLE_CYCLE.max)
    .slice(-RECENT)
  const lengths = sorted
    .map(periodLength)
    .filter(
      (n): n is number => n !== undefined && n >= 1 && n <= MAX_PERIOD_DAYS,
    )
    .slice(-RECENT)

  const cycleDays = gaps.length ? average(gaps) : DEFAULT_CYCLE_DAYS
  const periodDays = lengths.length ? average(lengths) : DEFAULT_PERIOD_DAYS
  const lastStart = sorted[sorted.length - 1].startDate
  const nextStart = addDays(lastStart, cycleDays)
  // Ovulation is commonly estimated at about 14 days before the next period.
  const ovulation = addDays(nextStart, -14)
  return {
    cycleDays,
    periodDays,
    lastStart,
    nextStart,
    nextEnd: addDays(nextStart, periodDays - 1),
    fertileStart: addDays(ovulation, -5),
    fertileEnd: addDays(ovulation, 1),
    basedOnCycles: gaps.length,
  }
}

export type CycleDayStatus = 'period' | 'predicted' | 'fertile'

/** What the calendar shows for `date`. Logged days win over estimates. */
export function cycleDayStatus(
  date: LocalDateKey,
  periods: PeriodDates[],
  estimate: CycleEstimate | null,
  today: LocalDateKey,
): CycleDayStatus | null {
  for (const p of periods) {
    // An ongoing period is shown up to today, within the usual length.
    const end =
      p.endDate ??
      minDate(
        today,
        addDays(p.startDate, (estimate?.periodDays ?? DEFAULT_PERIOD_DAYS) - 1),
      )
    if (date >= p.startDate && date <= end) return 'period'
  }
  if (!estimate || date < today) return null
  if (date >= estimate.nextStart && date <= estimate.nextEnd) return 'predicted'
  if (date >= estimate.fertileStart && date <= estimate.fertileEnd)
    return 'fertile'
  return null
}

const minDate = (a: LocalDateKey, b: LocalDateKey) => (a < b ? a : b)

/** 1-based day of the current cycle, or undefined before the first log. */
export function cycleDay(
  estimate: CycleEstimate | null,
  today: LocalDateKey,
): number | undefined {
  if (!estimate || today < estimate.lastStart) return undefined
  return daysBetween(estimate.lastStart, today) + 1
}
