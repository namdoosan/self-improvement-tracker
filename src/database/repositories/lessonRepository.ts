import type { LocalDateKey } from '@/lib/date'
import { nowIso } from '@/lib/id'
import {
  gradeFromConfidence,
  gradeFromRecall,
} from '@/services/spaced-repetition/schedule'
import { db } from '../db'
import type { Confidence, LessonProgress, RecallRating } from '../schema'
import { xpEvents } from '@/services/gamification/xp'
import { applyGrade } from './reviewRepository'
import { awardXp } from './xpRepository'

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

export function saveChecklist(lessonId: string, checklist: string[]) {
  return patch(lessonId, { checklist })
}

export function savePromptResponse(lessonId: string, response: string) {
  return patch(lessonId, { promptResponse: response.trim() || undefined })
}

/**
 * Marks complete; keeps the first completion time if called again (e.g. to update
 * confidence). The first completion also schedules the lesson for recall, sooner
 * when confidence is low. Later updates do not move the schedule.
 */
export async function completeLesson(
  lessonId: string,
  confidence: Confidence | undefined,
  today: LocalDateKey,
  options: { scheduleRecall?: boolean } = {},
): Promise<void> {
  const { scheduleRecall = true } = options
  await db.transaction(
    'rw',
    [db.lessonProgress, db.reviewSchedules, db.reviewEvents, db.xpTransactions],
    async () => {
      const existing = await db.lessonProgress.get(lessonId)
      const firstCompletion = existing?.status !== 'completed'
      await patch(lessonId, {
        status: 'completed',
        completedAt: existing?.completedAt ?? nowIso(),
        confidence: confidence ?? existing?.confidence,
      })
      await awardXp(xpEvents.lesson(lessonId, today)) // once per lesson, ever
      if (firstCompletion && scheduleRecall) {
        await applyGrade(
          'lesson',
          lessonId,
          gradeFromConfidence(confidence ?? 'medium'),
          today,
          false, // first scheduling, not a recall
        )
      }
    },
  )
}

export async function saveRecall(
  reviewId: string,
  lessonId: string,
  changes: { rating?: RecallRating; note?: string },
  today?: LocalDateKey,
): Promise<void> {
  await db.transaction(
    'rw',
    [db.lessonProgress, db.reviewSchedules, db.reviewEvents],
    async () => {
      const existing = await db.lessonProgress.get(reviewId)
      // The first rating for a lesson in a review schedules its next recall.
      if (changes.rating && today && !existing?.recallRatings?.[lessonId]) {
        await applyGrade(
          'lesson',
          lessonId,
          gradeFromRecall(changes.rating),
          today,
        )
      }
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
    },
  )
}
