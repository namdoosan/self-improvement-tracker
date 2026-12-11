import type { LocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import { xpEvents } from '@/services/gamification/xp'
import { db } from '../db'
import type { CheckInMood, JournalEntry, MoodLog } from '../schema'
import { awardXp } from './xpRepository'

type EntryFields = Pick<JournalEntry, 'localDate' | 'title' | 'content'>

/** Newest first. Journals are small enough to filter in memory after loading. */
export function listEntries(): Promise<JournalEntry[]> {
  return db.journalEntries.orderBy('localDate').reverse().toArray()
}

/** Creates the entry; the first entry for a day also earns the daily reflection XP. */
export async function createEntry(fields: EntryFields): Promise<string> {
  const id = createId()
  const now = nowIso()
  await db.transaction('rw', db.journalEntries, db.xpTransactions, async () => {
    await db.journalEntries.add({
      ...fields,
      id,
      createdAt: now,
      updatedAt: now,
    })
    await awardXp(xpEvents.reflection(fields.localDate))
  })
  return id
}

export async function updateEntry(id: string, fields: EntryFields) {
  await db.journalEntries.update(id, { ...fields, updatedAt: nowIso() })
}

export async function deleteEntry(id: string) {
  await db.journalEntries.delete(id)
}

/**
 * The day's mood check-in: one per day, editable. Updates the day's latest log if there
 * is one (older days may hold several from before the redesign), otherwise adds one.
 */
export async function saveDailyMood(
  localDate: LocalDateKey,
  mood: CheckInMood,
  note?: string,
) {
  await db.transaction('rw', db.moodLogs, async () => {
    const logs = await db.moodLogs
      .where('localDate')
      .equals(localDate)
      .sortBy('createdAt')
    const latest = logs[logs.length - 1]
    const fields = { mood, note: note?.trim() || undefined }
    if (latest)
      await db.moodLogs.update(latest.id, { ...fields, updatedAt: nowIso() })
    else
      await db.moodLogs.add({
        ...fields,
        id: createId(),
        localDate,
        createdAt: nowIso(),
      })
  })
}

export function listMoodsBetween(
  from: LocalDateKey,
  to: LocalDateKey,
): Promise<MoodLog[]> {
  return db.moodLogs
    .where('localDate')
    .between(from, to, true, true)
    .sortBy('createdAt')
}

export async function deleteMood(id: string) {
  await db.moodLogs.delete(id)
}
