import type { LocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import { xpEvents } from '@/services/gamification/xp'
import { itemsForDate, routineLogId } from '@/services/routine/routine'
import { db } from '../db'
import { awardXp, revokeXp } from './xpRepository'
import type {
  RoutineLog,
  RoutineMode,
  RoutineStatus,
  RoutineTemplate,
} from '../schema'

type TemplateFields = Omit<
  RoutineTemplate,
  'id' | 'sortOrder' | 'createdAt' | 'updatedAt'
>

export function listTemplates(): Promise<RoutineTemplate[]> {
  return db.routineTemplates.orderBy('sortOrder').toArray()
}

export async function createTemplate(fields: TemplateFields): Promise<string> {
  const id = createId()
  const now = nowIso()
  await db.transaction('rw', db.routineTemplates, async () => {
    const last = await db.routineTemplates.orderBy('sortOrder').last()
    await db.routineTemplates.add({
      ...fields,
      id,
      sortOrder: (last?.sortOrder ?? -1) + 1,
      createdAt: now,
      updatedAt: now,
    })
  })
  return id
}

export async function updateTemplate(
  id: string,
  fields: Partial<TemplateFields>,
) {
  await db.routineTemplates.update(id, { ...fields, updatedAt: nowIso() })
}

export async function setTemplateOrder(
  changes: Array<{ id: string; sortOrder: number }>,
) {
  const now = nowIso()
  await db.transaction('rw', db.routineTemplates, () =>
    Promise.all(
      changes.map((c) =>
        db.routineTemplates.update(c.id, {
          sortOrder: c.sortOrder,
          updatedAt: now,
        }),
      ),
    ),
  )
}

/** Deletes the item and its completion history together. */
export async function deleteTemplate(id: string) {
  await db.transaction('rw', db.routineTemplates, db.routineLogs, async () => {
    await db.routineLogs.where('routineId').equals(id).delete()
    await db.routineTemplates.delete(id)
  })
}

export function listLogsBetween(
  from: LocalDateKey,
  to: LocalDateKey,
): Promise<RoutineLog[]> {
  return db.routineLogs
    .where('localDate')
    .between(from, to, true, true)
    .toArray()
}

const statusTables = () => [
  db.routineLogs,
  db.routineTemplates,
  db.dayModes,
  db.xpTransactions,
]

/**
 * Minimum Mode bonus: awarded once for a day when that day is in Minimum Mode
 * and every scheduled Minimum Mode item is completed; withdrawn if that stops
 * being true. Must run inside a transaction over statusTables().
 */
async function syncMinimumBonus(localDate: LocalDateKey) {
  const event = xpEvents.minimumMode(localDate)
  const mode = (await db.dayModes.get(localDate))?.mode ?? 'full'
  const items = itemsForDate(
    await db.routineTemplates.toArray(),
    localDate,
    'minimum',
  )
  const logs = await db.routineLogs
    .where('localDate')
    .equals(localDate)
    .toArray()
  const done = new Set(
    logs.filter((l) => l.status === 'completed').map((l) => l.routineId),
  )
  const complete =
    mode === 'minimum' &&
    items.length > 0 &&
    items.every((item) => done.has(item.id))
  if (complete) await awardXp(event)
  else await revokeXp(event.eventKey)
}

/**
 * Idempotent: one log per item per day, so repeated clicks update rather than
 * duplicate. XP for a completed item is awarded once and withdrawn if the item
 * is changed to skipped or rescheduled, so it cannot be farmed by toggling.
 */
export async function setRoutineStatus(
  routineId: string,
  localDate: LocalDateKey,
  status: RoutineStatus,
  rescheduledTo?: string,
) {
  await db.transaction('rw', statusTables(), async () => {
    const now = nowIso()
    const existing = await db.routineLogs.get(
      routineLogId(localDate, routineId),
    )
    await db.routineLogs.put({
      id: routineLogId(localDate, routineId),
      routineId,
      localDate,
      status,
      rescheduledTo: status === 'rescheduled' ? rescheduledTo : undefined,
      completedAt:
        status === 'completed' ? (existing?.completedAt ?? now) : undefined,
      updatedAt: now,
    })
    const event = xpEvents.routineItem(routineId, localDate)
    if (status === 'completed') await awardXp(event)
    else await revokeXp(event.eventKey)
    await syncMinimumBonus(localDate)
  })
}

export async function clearRoutineStatus(
  routineId: string,
  localDate: LocalDateKey,
) {
  await db.transaction('rw', statusTables(), async () => {
    await db.routineLogs.delete(routineLogId(localDate, routineId))
    await revokeXp(xpEvents.routineItem(routineId, localDate).eventKey)
    await syncMinimumBonus(localDate)
  })
}

export async function getDayMode(
  localDate: LocalDateKey,
): Promise<RoutineMode> {
  return (await db.dayModes.get(localDate))?.mode ?? 'full'
}

export async function listDayModesBetween(
  from: LocalDateKey,
  to: LocalDateKey,
) {
  return db.dayModes.where('localDate').between(from, to, true, true).toArray()
}

export async function setDayMode(localDate: LocalDateKey, mode: RoutineMode) {
  await db.transaction('rw', statusTables(), async () => {
    await db.dayModes.put({ localDate, mode, updatedAt: nowIso() })
    await syncMinimumBonus(localDate)
  })
}
