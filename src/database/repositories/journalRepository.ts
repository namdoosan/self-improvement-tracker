import type { LocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import { xpEvents } from '@/services/gamification/xp'
import { db } from '../db'
import type { JournalEntry, Mood, MoodLog } from '../schema'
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

export async function addMood(
  localDate: LocalDateKey,
  mood: Mood,
  note?: string,
): Promise<string> {
  const id = createId()
  await db.moodLogs.add({
    id,
    localDate,
    mood,
    note: note?.trim() || undefined,
    createdAt: nowIso(),
  })
  return id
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
