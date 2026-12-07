import { nowIso } from '@/lib/id'
import { db } from '../db'
import type { Confidence, LessonProgress, RecallRating } from '../schema'

export function getProgress(
  lessonId: string,
): Promise<LessonProgress | undefined> {
  return db.lessonProgress.get(lessonId)
}

export function listProgress(): Promise<LessonProgress[]> {
  return db.lessonProgress.toArray()
}

/** Records that a lesson was opened. Idempotent: never resets existing progress. */
export async function startLesson(lessonId: string): Promise<void> {
  await db.transaction('rw', db.lessonProgress, async () => {
    if (await db.lessonProgress.get(lessonId)) return
    const now = nowIso()
    await db.lessonProgress.add({
      lessonId,
      status: 'in-progress',
      startedAt: now,
      updatedAt: now,
    })
  })
}

async function patch(
  lessonId: string,
  changes: Partial<LessonProgress>,
): Promise<void> {
  await db.transaction('rw', db.lessonProgress, async () => {
    const now = nowIso()
    const existing = await db.lessonProgress.get(lessonId)
    await db.lessonProgress.put({
      lessonId,
      status: 'in-progress',
      startedAt: now,
      ...existing,
      ...changes,
      updatedAt: now,
    })
  })
}

export function savePromptResponse(lessonId: string, response: string) {
  return patch(lessonId, { promptResponse: response.trim() || undefined })
}

/** Marks complete; keeps the first completion time if called again (e.g. to update confidence). */
export async function completeLesson(
  lessonId: string,
  confidence?: Confidence,
): Promise<void> {
  const existing = await db.lessonProgress.get(lessonId)
  await patch(lessonId, {
    status: 'completed',
    completedAt: existing?.completedAt ?? nowIso(),
    confidence: confidence ?? existing?.confidence,
  })
}

export async function saveRecall(
  reviewId: string,
  lessonId: string,
  changes: { rating?: RecallRating; note?: string },
): Promise<void> {
  await db.transaction('rw', db.lessonProgress, async () => {
    const existing = await db.lessonProgress.get(reviewId)
    const now = nowIso()
    await db.lessonProgress.put({
      lessonId: reviewId,
      status: 'in-progress',
      startedAt: now,
      ...existing,
      recallRatings:
        changes.rating !== undefined
          ? { ...existing?.recallRatings, [lessonId]: changes.rating }
          : existing?.recallRatings,
      recallNotes:
        changes.note !== undefined
          ? { ...existing?.recallNotes, [lessonId]: changes.note }
          : existing?.recallNotes,
      updatedAt: now,
    })
  })
}
