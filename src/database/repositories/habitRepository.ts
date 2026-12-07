import type { LocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import { habitLogId } from '@/services/routine/routine'
import { db } from '../db'
import type { HabitDefinition, HabitLog, HabitStatus } from '../schema'

type HabitFields = Pick<
  HabitDefinition,
  'name' | 'description' | 'targetPerWeek' | 'enabled'
>

export function listHabits(): Promise<HabitDefinition[]> {
  return db.habitDefinitions.orderBy('sortOrder').toArray()
}

export async function createHabit(fields: HabitFields): Promise<string> {
  const id = createId()
  const now = nowIso()
  await db.transaction('rw', db.habitDefinitions, async () => {
    const last = await db.habitDefinitions.orderBy('sortOrder').last()
    await db.habitDefinitions.add({
      ...fields,
      id,
      sortOrder: (last?.sortOrder ?? -1) + 1,
      createdAt: now,
      updatedAt: now,
    })
  })
  return id
}

export async function updateHabit(id: string, fields: Partial<HabitFields>) {
  await db.habitDefinitions.update(id, { ...fields, updatedAt: nowIso() })
}

export async function deleteHabit(id: string) {
  await db.transaction('rw', db.habitDefinitions, db.habitLogs, async () => {
    await db.habitLogs.where('habitId').equals(id).delete()
    await db.habitDefinitions.delete(id)
  })
}

export function listHabitLogsBetween(
  from: LocalDateKey,
  to: LocalDateKey,
): Promise<HabitLog[]> {
  return db.habitLogs.where('localDate').between(from, to, true, true).toArray()
}

export async function setHabitLog(
  habitId: string,
  localDate: LocalDateKey,
  status: HabitStatus,
  note?: string,
) {
  await db.habitLogs.put({
    id: habitLogId(localDate, habitId),
    habitId,
    localDate,
    status,
    note: note?.trim() || undefined,
    updatedAt: nowIso(),
  })
}

export async function deleteHabitLog(habitId: string, localDate: LocalDateKey) {
  await db.habitLogs.delete(habitLogId(localDate, habitId))
}
