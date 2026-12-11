import { isLocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import { db } from '../db'
import type { PeriodLog } from '../schema'

export type PeriodFields = Pick<
  PeriodLog,
  'startDate' | 'endDate' | 'flow' | 'symptoms' | 'note'
>

/** Newest first. */
export function listPeriods(): Promise<PeriodLog[]> {
  return db.periodLogs.orderBy('startDate').reverse().toArray()
}

export function validatePeriod(
  fields: PeriodFields,
  others: PeriodLog[],
  today: string,
): string | null {
  if (!isLocalDateKey(fields.startDate)) return 'Choose a start date.'
  if (fields.startDate > today) return 'The start date cannot be in the future.'
  if (fields.endDate !== undefined) {
    if (!isLocalDateKey(fields.endDate)) return 'The end date is not valid.'
    if (fields.endDate < fields.startDate)
      return 'The end date is before the start date.'
  }
  const end = fields.endDate ?? fields.startDate
  const overlaps = others.some(
    (p) => fields.startDate <= (p.endDate ?? p.startDate) && end >= p.startDate,
  )
  return overlaps ? 'These dates overlap another logged period.' : null
}

async function checked(fields: PeriodFields, today: string, id?: string) {
  const others = (await db.periodLogs.toArray()).filter((p) => p.id !== id)
  const error = validatePeriod(fields, others, today)
  if (error) throw new Error(error)
  return { ...fields, note: fields.note?.trim() || undefined }
}

export async function createPeriod(fields: PeriodFields, today: string) {
  const id = createId()
  const now = nowIso()
  await db.transaction('rw', db.periodLogs, async () => {
    await db.periodLogs.add({
      ...(await checked(fields, today)),
      id,
      createdAt: now,
      updatedAt: now,
    })
  })
  return id
}

export async function updatePeriod(
  id: string,
  fields: PeriodFields,
  today: string,
) {
  await db.transaction('rw', db.periodLogs, async () => {
    const existing = await db.periodLogs.get(id)
    if (!existing) throw new Error('This period log no longer exists.')
    await db.periodLogs.put({
      ...existing,
      ...(await checked(fields, today, id)),
      updatedAt: nowIso(),
    })
  })
}

export async function deletePeriod(id: string) {
  await db.periodLogs.delete(id)
}
