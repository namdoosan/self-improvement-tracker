import type { LocalDateKey } from '@/lib/date'
import { nowIso } from '@/lib/id'
import { db } from '../db'
import type { WaterLog } from '../schema'
import { getSetting, setSetting, SETTING_KEYS } from './settingsRepository'

export const DEFAULT_WATER_GOAL = 8
export const MAX_WATER_GOAL = 20

export async function getWaterGoal(): Promise<number> {
  return (
    (await getSetting<number>(SETTING_KEYS.waterGoal)) ?? DEFAULT_WATER_GOAL
  )
}

export function listWaterBetween(
  from: LocalDateKey,
  to: LocalDateKey,
): Promise<WaterLog[]> {
  return db.waterLogs.where('localDate').between(from, to, true, true).toArray()
}

/** Adds (or with a negative delta removes) glasses; never below zero. Atomic per day. */
export async function addGlasses(localDate: LocalDateKey, delta: number) {
  await db.transaction('rw', db.waterLogs, db.settings, async () => {
    const existing = await db.waterLogs.get(localDate)
    const goal = existing?.goal ?? (await getWaterGoal())
    await db.waterLogs.put({
      localDate,
      goal,
      glasses: Math.max(0, (existing?.glasses ?? 0) + delta),
      updatedAt: nowIso(),
    })
  })
}

/** Sets the default goal and today's goal; past days keep the goal they had. */
export async function setWaterGoal(localDate: LocalDateKey, goal: number) {
  if (!Number.isInteger(goal) || goal < 1 || goal > MAX_WATER_GOAL)
    throw new Error(
      `The goal must be a whole number from 1 to ${MAX_WATER_GOAL}.`,
    )
  await db.transaction('rw', db.waterLogs, db.settings, async () => {
    await setSetting(SETTING_KEYS.waterGoal, goal)
    const existing = await db.waterLogs.get(localDate)
    await db.waterLogs.put({
      localDate,
      glasses: existing?.glasses ?? 0,
      goal,
      updatedAt: nowIso(),
    })
  })
}
