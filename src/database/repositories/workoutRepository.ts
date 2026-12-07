import { createId, nowIso } from '@/lib/id'
import { db } from '../db'
import type { WorkoutLog } from '../schema'

type WorkoutFields = Omit<WorkoutLog, 'id' | 'createdAt' | 'updatedAt'>

/** Most recent first; bounded so long histories stay fast. */
export async function listRecentWorkouts(
  limit: number,
): Promise<{ items: WorkoutLog[]; total: number }> {
  const [items, total] = await Promise.all([
    db.workoutLogs.orderBy('localDate').reverse().limit(limit).toArray(),
    db.workoutLogs.count(),
  ])
  return { items, total }
}

export async function createWorkout(fields: WorkoutFields): Promise<string> {
  const id = createId()
  const now = nowIso()
  await db.workoutLogs.add({ ...fields, id, createdAt: now, updatedAt: now })
  return id
}

export async function updateWorkout(id: string, fields: WorkoutFields) {
  // put (not update) so cleared optional fields are removed, keeping createdAt.
  const existing = await db.workoutLogs.get(id)
  if (!existing) throw new Error('This workout no longer exists.')
  await db.workoutLogs.put({
    ...fields,
    id,
    createdAt: existing.createdAt,
    updatedAt: nowIso(),
  })
}

export async function deleteWorkout(id: string) {
  await db.workoutLogs.delete(id)
}
