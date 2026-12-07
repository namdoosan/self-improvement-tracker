import type { LocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import {
  newScheduleState,
  nextSchedule,
  type ReviewGrade,
} from '@/services/spaced-repetition/schedule'
import { xpEvents } from '@/services/gamification/xp'
import { db } from '../db'
import type { ReviewItemType, ReviewSchedule } from '../schema'
import { awardXp } from './xpRepository'

export const scheduleId = (itemType: ReviewItemType, itemId: string) =>
  `${itemType}:${itemId}`

/** Adds new items as due today. Existing schedules are never touched. */
export async function addNewItems(
  items: Array<{ itemType: ReviewItemType; itemId: string }>,
  today: LocalDateKey,
) {
  if (items.length === 0) return
  await db.transaction('rw', db.reviewSchedules, async () => {
    const ids = items.map((i) => scheduleId(i.itemType, i.itemId))
    const existing = new Set(
      (await db.reviewSchedules.bulkGet(ids)).filter(Boolean).map((s) => s!.id),
    )
    const fresh: ReviewSchedule[] = items
      .filter((i) => !existing.has(scheduleId(i.itemType, i.itemId)))
      .map((i) => ({
        id: scheduleId(i.itemType, i.itemId),
        ...i,
        dueAt: today,
        ...newScheduleState(),
      }))
    await db.reviewSchedules.bulkAdd(fresh)
  })
}

/**
 * Advances the item's schedule and, for an actual act of recall, records a
 * review event. Initial scheduling (e.g. on finishing a lesson) is not a review,
 * so it passes `isRecall: false` and is not counted in analytics. Must run
 * inside a transaction that includes reviewSchedules and reviewEvents.
 */
export async function applyGrade(
  itemType: ReviewItemType,
  itemId: string,
  grade: ReviewGrade,
  today: LocalDateKey,
  isRecall = true,
) {
  const id = scheduleId(itemType, itemId)
  const current = (await db.reviewSchedules.get(id)) ?? {
    id,
    itemType,
    itemId,
    dueAt: today,
    ...newScheduleState(),
  }
  const next = nextSchedule(current, grade, today)
  const now = nowIso()
  await db.reviewSchedules.put({
    ...current,
    ...next,
    lastReviewedAt: now,
    lastGrade: grade,
  })
  if (!isRecall) return
  await db.reviewEvents.add({
    id: createId(),
    itemType,
    itemId,
    grade,
    localDate: today,
    reviewedAt: now,
  })
}

export async function gradeItem(
  itemType: ReviewItemType,
  itemId: string,
  grade: ReviewGrade,
  today: LocalDateKey,
) {
  await db.transaction('rw', db.reviewSchedules, db.reviewEvents, () =>
    applyGrade(itemType, itemId, grade, today),
  )
}

/** A finished session with at least one reviewed item earns the daily review XP once. */
export async function completeReviewSession(
  reviewedCount: number,
  today: LocalDateKey,
) {
  if (reviewedCount < 1) return
  await db.transaction('rw', db.xpTransactions, () =>
    awardXp(xpEvents.reviewSession(today)),
  )
}

export function listDue(today: LocalDateKey): Promise<ReviewSchedule[]> {
  return db.reviewSchedules.where('dueAt').belowOrEqual(today).sortBy('dueAt')
}

export function countDue(today: LocalDateKey): Promise<number> {
  return db.reviewSchedules.where('dueAt').belowOrEqual(today).count()
}

export function listSchedules(
  itemType?: ReviewItemType,
): Promise<ReviewSchedule[]> {
  return itemType
    ? db.reviewSchedules.where('itemType').equals(itemType).toArray()
    : db.reviewSchedules.toArray()
}

export async function nextDueDate(
  today: LocalDateKey,
): Promise<LocalDateKey | undefined> {
  return (await db.reviewSchedules.where('dueAt').above(today).first())?.dueAt
}
