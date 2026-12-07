import type { LocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import { routineLogId } from '@/services/routine/routine'
import { db } from '../db'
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

/** Idempotent: one log per item per day, so repeated clicks update rather than duplicate. */
export async function setRoutineStatus(
  routineId: string,
  localDate: LocalDateKey,
  status: RoutineStatus,
  rescheduledTo?: string,
) {
  const now = nowIso()
  await db.routineLogs.put({
    id: routineLogId(localDate, routineId),
    routineId,
    localDate,
    status,
    rescheduledTo: status === 'rescheduled' ? rescheduledTo : undefined,
    completedAt: status === 'completed' ? now : undefined,
    updatedAt: now,
  })
}

export async function clearRoutineStatus(
  routineId: string,
  localDate: LocalDateKey,
) {
  await db.routineLogs.delete(routineLogId(localDate, routineId))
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
  await db.dayModes.put({ localDate, mode, updatedAt: nowIso() })
}
