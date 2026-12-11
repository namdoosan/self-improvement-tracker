import { nowIso } from '@/lib/id'
import { db } from '../db'

export async function getSetting<T>(key: string): Promise<T | undefined> {
  return (await db.settings.get(key))?.value as T | undefined
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await db.settings.put({ key, value, updatedAt: nowIso() })
}

export const SETTING_KEYS = {
  curriculumStartDate: 'curriculumStartDate',
  waterGoal: 'waterGoal',
} as const
