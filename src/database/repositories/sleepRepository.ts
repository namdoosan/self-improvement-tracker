import type { LocalDateKey } from '@/lib/date'
import { nowIso } from '@/lib/id'
import { sleepMinutes, validateSleepTimes } from '@/services/habits/sleep'
import { db } from '../db'
import type { SleepLog, SleepQuality } from '../schema'

export function listSleepBetween(
  from: LocalDateKey,
  to: LocalDateKey,
): Promise<SleepLog[]> {
  return db.sleepLogs.where('localDate').between(from, to, true, true).toArray()
}

/** One log per wake-up date: saving again replaces that night. */
export async function saveSleep(
  localDate: LocalDateKey,
  fields: {
    bedtime: string
    wakeTime: string
    quality: SleepQuality
    note?: string
  },
) {
  const error = validateSleepTimes(fields.bedtime, fields.wakeTime)
  if (error) throw new Error(error)
  await db.sleepLogs.put({
    localDate,
    bedtime: fields.bedtime,
    wakeTime: fields.wakeTime,
    durationMinutes: sleepMinutes(fields.bedtime, fields.wakeTime),
    quality: fields.quality,
    note: fields.note?.trim() || undefined,
    updatedAt: nowIso(),
  })
}

export async function deleteSleep(localDate: LocalDateKey) {
  await db.sleepLogs.delete(localDate)
}
