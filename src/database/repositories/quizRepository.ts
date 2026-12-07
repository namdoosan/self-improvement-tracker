import type { LocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import type { QuizAnswers, QuizScore } from '@/services/quiz/scoring'
import { gradeFromAnswer } from '@/services/spaced-repetition/schedule'
import { db } from '../db'
import type { QuizAttempt, QuizKind } from '../schema'
import { xpEvents } from '@/services/gamification/xp'
import { applyGrade } from './reviewRepository'
import { awardXp } from './xpRepository'
import { getSetting, setSetting } from './settingsRepository'

export interface QuizDraft {
  quizId: string
  questionIds: string[]
  answers: QuizAnswers
  startedAt: string
  localDate: LocalDateKey
}

const draftKey = (quizId: string) => `quizDraft:${quizId}`

/** In-progress answers survive refresh and navigation. */
export const getDraft = (quizId: string) =>
  getSetting<QuizDraft>(draftKey(quizId))
export const saveDraft = (draft: QuizDraft) =>
  setSetting(draftKey(draft.quizId), draft)

interface SubmitInput {
  draft: QuizDraft
  kind: QuizKind
  lessonId?: string
  result: QuizScore
  today: LocalDateKey
}

/**
 * Saves the attempt, schedules each answered question, and clears the draft in
 * one transaction, so a failure leaves nothing half-written.
 */
export async function submitAttempt({
  draft,
  kind,
  lessonId,
  result,
  today,
}: SubmitInput): Promise<QuizAttempt> {
  const submittedAt = nowIso()
  const attempt: QuizAttempt = {
    id: createId(),
    quizId: draft.quizId,
    kind,
    lessonId,
    localDate: today,
    questionIds: draft.questionIds,
    answers: draft.answers,
    correctIds: result.results
      .filter((r) => r.correct)
      .map((r) => r.questionId),
    score: result.score,
    maxScore: result.maxScore,
    startedAt: draft.startedAt,
    submittedAt,
    durationSeconds: Math.max(
      0,
      Math.round(
        (Date.parse(submittedAt) - Date.parse(draft.startedAt)) / 1000,
      ),
    ),
  }
  await db.transaction(
    'rw',
    [
      db.quizAttempts,
      db.reviewSchedules,
      db.reviewEvents,
      db.settings,
      db.xpTransactions,
    ],
    async () => {
      await db.quizAttempts.add(attempt)
      await awardXp(
        kind === 'daily'
          ? xpEvents.dailyQuiz(today)
          : xpEvents.lessonQuiz(lessonId ?? draft.quizId, today),
      )
      for (const r of result.results) {
        await applyGrade(
          'question',
          r.questionId,
          gradeFromAnswer(r.correct, r.unsure),
          today,
        )
      }
      await db.settings.delete(draftKey(draft.quizId))
    },
  )
  return attempt
}

export async function listAttempts(limit: number) {
  const [items, total] = await Promise.all([
    db.quizAttempts.orderBy('submittedAt').reverse().limit(limit).toArray(),
    db.quizAttempts.count(),
  ])
  return { items, total }
}

export function lastAttempt(kind: QuizKind): Promise<QuizAttempt | undefined> {
  return db.quizAttempts
    .where('kind')
    .equals(kind)
    .reverse()
    .sortBy('submittedAt')
    .then((a) => a[0])
}

export function getAttempt(id: string): Promise<QuizAttempt | undefined> {
  return db.quizAttempts.get(id)
}
