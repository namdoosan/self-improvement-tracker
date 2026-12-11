import { useLiveQuery } from 'dexie-react-hooks'
import * as habitRepo from '@/database/repositories/habitRepository'
import * as journalRepo from '@/database/repositories/journalRepository'
import * as periodRepo from '@/database/repositories/periodRepository'
import * as sleepRepo from '@/database/repositories/sleepRepository'
import * as waterRepo from '@/database/repositories/waterRepository'
import { addDays, type LocalDateKey } from '@/lib/date'
import { estimateCycle } from '@/services/habits/cycle'
import { showUpStreak, summarizeTrackerDay } from '@/services/habits/daily'

/* Live queries re-run whenever the underlying tables change, in any tab. */

/** Everything the overview and dashboard need, over the last year (for the streak). */
export function useTracker(today: LocalDateKey) {
  return useLiveQuery(async () => {
    const from = addDays(today, -366)
    const [water, moods, sleep, habits, habitLogs, periods, waterGoal] =
      await Promise.all([
        waterRepo.listWaterBetween(from, today),
        journalRepo.listMoodsBetween(from, today),
        sleepRepo.listSleepBetween(from, today),
        habitRepo.listHabits(),
        habitRepo.listHabitLogsBetween(from, today),
        periodRepo.listPeriods(),
        waterRepo.getWaterGoal(),
      ])
    const data = { water, moods, sleep, habits, habitLogs }
    const doneByDate = new Map<LocalDateKey, number>()
    const doneOn = (date: LocalDateKey) => {
      if (!doneByDate.has(date))
        doneByDate.set(date, summarizeTrackerDay(date, data).done)
      return doneByDate.get(date)!
    }
    return {
      ...data,
      periods,
      waterGoal,
      cycle: estimateCycle(periods),
      day: (date: LocalDateKey) => summarizeTrackerDay(date, data),
      streak: showUpStreak(today, doneOn),
    }
  }, [today])
}

export function useWater(from: LocalDateKey, to: LocalDateKey) {
  return useLiveQuery(async () => {
    const [logs, goal] = await Promise.all([
      waterRepo.listWaterBetween(from, to),
      waterRepo.getWaterGoal(),
    ])
    return { logs, goal }
  }, [from, to])
}

export function useSleep(from: LocalDateKey, to: LocalDateKey) {
  return useLiveQuery(() => sleepRepo.listSleepBetween(from, to), [from, to])
}

export function useMoods(from: LocalDateKey, to: LocalDateKey) {
  return useLiveQuery(() => journalRepo.listMoodsBetween(from, to), [from, to])
}

export function useHabits(from: LocalDateKey, to: LocalDateKey) {
  return useLiveQuery(async () => {
    const [habits, logs] = await Promise.all([
      habitRepo.listHabits(),
      habitRepo.listHabitLogsBetween(from, to),
    ])
    return { habits, logs }
  }, [from, to])
}

export function usePeriods() {
  return useLiveQuery(periodRepo.listPeriods, [])
}
