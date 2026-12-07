import { useLiveQuery } from 'dexie-react-hooks'
import * as habitRepo from '@/database/repositories/habitRepository'
import * as routineRepo from '@/database/repositories/routineRepository'
import * as workoutRepo from '@/database/repositories/workoutRepository'
import type { LocalDateKey } from '@/lib/date'
import { itemsForDate, summarizeDay } from '@/services/routine/routine'

/* Live queries re-run whenever the underlying tables change, in any tab. */

export function useRoutineTemplates() {
  return useLiveQuery(routineRepo.listTemplates, [])
}

export function useRoutineDay(date: LocalDateKey) {
  return useLiveQuery(async () => {
    const [mode, templates, logs] = await Promise.all([
      routineRepo.getDayMode(date),
      routineRepo.listTemplates(),
      routineRepo.listLogsBetween(date, date),
    ])
    const items = itemsForDate(templates, date, mode)
    return { mode, items, logs, summary: summarizeDay(items, logs) }
  }, [date])
}

export function useRoutineWeek(dates: LocalDateKey[]) {
  const from = dates[0]
  const to = dates[dates.length - 1]
  return useLiveQuery(async () => {
    const [templates, logs, modes] = await Promise.all([
      routineRepo.listTemplates(),
      routineRepo.listLogsBetween(from, to),
      routineRepo.listDayModesBetween(from, to),
    ])
    const modeByDate = new Map(modes.map((m) => [m.localDate, m.mode]))
    return dates.map((date) => {
      const mode = modeByDate.get(date) ?? 'full'
      const items = itemsForDate(templates, date, mode)
      const dayLogs = logs.filter((log) => log.localDate === date)
      return {
        date,
        mode,
        items,
        logs: dayLogs,
        summary: summarizeDay(items, dayLogs),
      }
    })
  }, [from, to])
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

export function useRecentWorkouts(limit: number) {
  return useLiveQuery(() => workoutRepo.listRecentWorkouts(limit), [limit])
}
