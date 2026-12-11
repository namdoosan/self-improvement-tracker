import type {
  HabitDefinition,
  HabitLog,
  MoodLog,
  SleepLog,
  WaterLog,
} from '@/database/schema'
import { addDays, type LocalDateKey } from '@/lib/date'

export interface TrackerData {
  water: WaterLog[]
  moods: MoodLog[]
  sleep: SleepLog[]
  habits: HabitDefinition[]
  habitLogs: HabitLog[]
}

export interface TrackerItem {
  key: string
  label: string
  done: boolean
}

export interface TrackerDay {
  date: LocalDateKey
  items: TrackerItem[]
  done: number
  total: number
}

/**
 * The day's self-care items: water goal reached, mood checked in, sleep logged, and each
 * active custom habit. Uses today's active habits for past days too (habits have no
 * start date), which is fine for a descriptive summary.
 */
export function summarizeTrackerDay(
  date: LocalDateKey,
  data: TrackerData,
): TrackerDay {
  const water = data.water.find((w) => w.localDate === date)
  const items: TrackerItem[] = [
    {
      key: 'water',
      label: 'Drink water',
      done: Boolean(water && water.glasses >= water.goal),
    },
    {
      key: 'mood',
      label: 'Mood check-in',
      done: data.moods.some((m) => m.localDate === date),
    },
    {
      key: 'sleep',
      label: 'Sleep log',
      done: data.sleep.some((s) => s.localDate === date),
    },
    ...data.habits
      .filter((h) => h.enabled)
      .map((h) => ({
        key: `habit:${h.id}`,
        label: h.name,
        done: data.habitLogs.some(
          (l) =>
            l.habitId === h.id && l.localDate === date && l.status === 'done',
        ),
      })),
  ]
  const done = items.filter((i) => i.done).length
  return { date, items, done, total: items.length }
}

/**
 * Consecutive days, ending today, with at least one item done ("showing up"). A day
 * without anything yet does not break the streak until it is over, so an empty today
 * counts back from yesterday.
 */
export function showUpStreak(
  today: LocalDateKey,
  doneOn: (date: LocalDateKey) => number,
  maxDays = 366,
): number {
  let date = doneOn(today) > 0 ? today : addDays(today, -1)
  let streak = 0
  while (streak < maxDays && doneOn(date) > 0) {
    streak++
    date = addDays(date, -1)
  }
  return streak
}

/**
 * Per-item consistency over `days`. Only days since the first tracker record count, so
 * days before tracking started are never shown as missed.
 */
export function trackerConsistency(days: LocalDateKey[], data: TrackerData) {
  const first = [...data.water, ...data.moods, ...data.sleep, ...data.habitLogs]
    .map((r) => r.localDate)
    .sort()[0]
  const counted = first ? days.filter((d) => d >= first) : []
  const items = new Map<string, { key: string; label: string; done: number }>()
  const perDay = counted.map((date) => {
    const day = summarizeTrackerDay(date, data)
    for (const item of day.items) {
      const row = items.get(item.key) ?? {
        key: item.key,
        label: item.label,
        done: 0,
      }
      if (item.done) row.done++
      items.set(item.key, row)
    }
    return day
  })
  return {
    counted: counted.length,
    activeDays: perDay.filter((d) => d.done > 0).length,
    items: [...items.values()],
    perDay,
  }
}
