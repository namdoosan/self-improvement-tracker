import { beforeEach, describe, expect, it } from 'vitest'
import type { QuizQuestion } from '@/content/types'
import { scoreQuiz } from '@/services/quiz/scoring'
import { db } from './db'
import * as cards from './repositories/flashcardRepository'
import * as quiz from './repositories/quizRepository'
import * as review from './repositories/reviewRepository'

beforeEach(async () => {
  await db.delete({ disableAutoOpen: false })
})

const today = '2026-12-07'
const tf = (id: string, correctValue: boolean): QuizQuestion => ({
  id,
  lessonId: 'l1',
  type: 'true-false',
  statement: '',
  correctValue,
  explanation: '',
})

describe('quiz attempts', () => {
  it('stores the attempt, schedules questions by result, and clears the draft together', async () => {
    const questions = [tf('q1', true), tf('q2', true), tf('q3', true)]
    const draft: quiz.QuizDraft = {
      quizId: 'daily',
      questionIds: questions.map((q) => q.id),
      answers: {
        q1: { value: true },
        q2: { value: true, unsure: true },
        q3: { value: false },
      },
      startedAt: new Date(Date.now() - 90_000).toISOString(),
      localDate: today,
    }
    await quiz.saveDraft(draft)
    const result = scoreQuiz(questions, draft.answers)
    const attempt = await quiz.submitAttempt({
      draft,
      kind: 'daily',
      result,
      today,
    })

    expect(attempt).toMatchObject({
      score: 2,
      maxScore: 3,
      correctIds: ['q1', 'q2'],
    })
    expect(attempt.durationSeconds).toBeGreaterThanOrEqual(89)
    expect(await quiz.getDraft('daily')).toBeUndefined()

    const due = (id: string) =>
      db.reviewSchedules.get(`question:${id}`).then((s) => s!.dueAt)
    expect(await due('q3')).toBe('2026-12-08') // wrong → tomorrow
    expect(await due('q2')).toBe('2026-12-09') // right but unsure → 2 days
    expect(await due('q1')).toBe('2026-12-10') // right and sure → 3 days
    expect(await db.reviewEvents.count()).toBe(3)
  })
})

describe('review queue', () => {
  it('adds new items once, lists due items, and moves graded items out of the queue', async () => {
    await review.addNewItems(
      [
        { itemType: 'flashcard', itemId: 'c1' },
        { itemType: 'lesson', itemId: 'l1' },
      ],
      today,
    )
    await review.addNewItems(
      [{ itemType: 'flashcard', itemId: 'c1' }],
      '2026-12-30',
    )
    expect(await review.countDue(today)).toBe(2)

    await review.gradeItem('flashcard', 'c1', 'good', today)
    expect(await review.countDue(today)).toBe(1)
    expect(await review.nextDueDate(today)).toBe('2026-12-10')
    expect(await review.countDue('2026-12-10')).toBe(2)
  })

  it('deleting a user card removes its schedule', async () => {
    const id = await cards.createCard(
      { front: 'f', back: 'b', tags: [] },
      today,
    )
    expect(await review.countDue(today)).toBe(1)
    await cards.deleteCard(id)
    expect(await review.countDue(today)).toBe(0)
  })
})
