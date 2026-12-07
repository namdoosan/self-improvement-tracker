import { beforeEach, describe, expect, it } from 'vitest'
import { scoreQuiz } from '@/services/quiz/scoring'
import { db } from './db'
import * as journal from './repositories/journalRepository'
import * as lessons from './repositories/lessonRepository'
import * as quiz from './repositories/quizRepository'
import * as reasoning from './repositories/reasoningRepository'
import * as review from './repositories/reviewRepository'
import * as routine from './repositories/routineRepository'
import { totalXp } from './repositories/xpRepository'
import { ensureSeeded } from './seed'

beforeEach(async () => {
  await db.delete({ disableAutoOpen: false })
})

const today = '2026-12-07'
const keys = async () =>
  (await db.xpTransactions.toArray()).map((t) => t.eventKey).sort()

describe('XP idempotency', () => {
  it('rewards a lesson once, however often it is completed', async () => {
    await Promise.all([
      lessons.completeLesson('l1', 'high', today),
      lessons.completeLesson('l1', 'high', today),
    ])
    await lessons.completeLesson('l1', 'low', '2026-12-08')
    expect(await keys()).toEqual(['lesson:l1'])
    expect(await totalXp()).toBe(20)
  })

  it('rewards a routine item once per day and withdraws it when the completion is undone', async () => {
    await Promise.all([
      routine.setRoutineStatus('r1', today, 'completed'),
      routine.setRoutineStatus('r1', today, 'completed'),
    ])
    expect(await totalXp()).toBe(5)
    await routine.setRoutineStatus('r1', today, 'skipped')
    expect(await totalXp()).toBe(0)
    await routine.setRoutineStatus('r1', today, 'completed')
    await routine.clearRoutineStatus('r1', today)
    await routine.setRoutineStatus('r1', today, 'completed')
    await routine.setRoutineStatus('r1', '2026-12-08', 'completed')
    expect(await keys()).toEqual([
      'routine:2026-12-07:r1',
      'routine:2026-12-08:r1',
    ])
  })

  it('awards the Minimum Mode bonus once when every Minimum item is done, and only in Minimum Mode', async () => {
    await ensureSeeded()
    const minimum = (await routine.listTemplates()).filter(
      (t) => t.mode === 'minimum',
    )
    for (const item of minimum)
      await routine.setRoutineStatus(item.id, today, 'completed')
    expect(await keys()).not.toContain(`minimum-mode:${today}`) // the day is still in Full Mode

    await routine.setDayMode(today, 'minimum')
    expect(await keys()).toContain(`minimum-mode:${today}`)
    expect(await totalXp()).toBe(4 * 5 + 15)

    await routine.clearRoutineStatus(minimum[0].id, today)
    expect(await keys()).not.toContain(`minimum-mode:${today}`)
    await routine.setRoutineStatus(minimum[0].id, today, 'completed')
    await routine.setDayMode(today, 'full')
    expect(await keys()).not.toContain(`minimum-mode:${today}`)
  })

  it('rewards the daily quiz once per day and each lesson quiz once', async () => {
    const draft = (quizId: string): quiz.QuizDraft => ({
      quizId,
      questionIds: [],
      answers: {},
      startedAt: new Date().toISOString(),
      localDate: today,
    })
    const result = scoreQuiz([], {})
    await quiz.submitAttempt({
      draft: draft('daily'),
      kind: 'daily',
      result,
      today,
    })
    await quiz.submitAttempt({
      draft: draft('daily'),
      kind: 'daily',
      result,
      today,
    })
    await quiz.submitAttempt({
      draft: draft('daily'),
      kind: 'daily',
      result,
      today: '2026-12-08',
    })
    await quiz.submitAttempt({
      draft: draft('lesson:l1'),
      kind: 'lesson',
      lessonId: 'l1',
      result,
      today,
    })
    await quiz.submitAttempt({
      draft: draft('lesson:l1'),
      kind: 'lesson',
      lessonId: 'l1',
      result,
      today: '2026-12-09',
    })
    expect(await keys()).toEqual([
      'daily-quiz:2026-12-07',
      'daily-quiz:2026-12-08',
      'lesson-quiz:l1',
    ])
    expect(await db.quizAttempts.count()).toBe(5) // attempts are all kept; only XP is deduplicated
  })

  it('rewards reflections once per day, reasoning once per exercise per day, and review sessions once per day', async () => {
    await journal.createEntry({ localDate: today, title: '', content: 'a' })
    await journal.createEntry({ localDate: today, title: '', content: 'b' })
    await reasoning.saveResponse(
      { exerciseId: 'ex1', response: 'x', selfScores: {} },
      today,
    )
    await reasoning.saveResponse(
      { exerciseId: 'ex1', response: 'y', selfScores: {} },
      today,
    )
    await review.completeReviewSession(0, today)
    await review.completeReviewSession(3, today)
    await review.completeReviewSession(5, today)
    expect(await keys()).toEqual([
      'reasoning:ex1:2026-12-07',
      `reflection:${today}`,
      `review-session:${today}`,
    ])
  })

  it('rejects a duplicate event key at the database level as a second guard', async () => {
    const row = {
      eventKey: 'k',
      sourceType: 'lesson' as const,
      sourceId: 's',
      amount: 1,
      localDate: today,
      createdAt: '',
    }
    await db.xpTransactions.add({ ...row, id: 'a' })
    await expect(db.xpTransactions.add({ ...row, id: 'b' })).rejects.toThrow()
  })
})
