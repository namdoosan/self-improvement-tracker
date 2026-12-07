import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import * as lessons from './repositories/lessonRepository'

beforeEach(async () => {
  await db.delete({ disableAutoOpen: false })
})

describe('lesson progress', () => {
  it('starts once and never resets existing progress', async () => {
    await lessons.startLesson('l1')
    await lessons.completeLesson('l1', 'medium')
    await lessons.startLesson('l1')
    expect(await lessons.getProgress('l1')).toMatchObject({
      status: 'completed',
      confidence: 'medium',
    })
  })

  it('keeps the first completion time when confidence is updated', async () => {
    await lessons.completeLesson('l1', 'low')
    const first = (await lessons.getProgress('l1'))!.completedAt
    await new Promise((r) => setTimeout(r, 5))
    await lessons.completeLesson('l1', 'high')
    expect(await lessons.getProgress('l1')).toMatchObject({
      completedAt: first,
      confidence: 'high',
    })
  })

  it('saves prompt responses and recall ratings without overwriting other fields', async () => {
    await lessons.savePromptResponse('l1', '  my answer  ')
    expect((await lessons.getProgress('l1'))!.promptResponse).toBe('my answer')

    await lessons.saveRecall('review-1', 'l1', { note: 'remembered x' })
    await lessons.saveRecall('review-1', 'l1', { rating: 'partly' })
    await lessons.saveRecall('review-1', 'l2', { rating: 'well' })
    expect(await lessons.getProgress('review-1')).toMatchObject({
      recallNotes: { l1: 'remembered x' },
      recallRatings: { l1: 'partly', l2: 'well' },
    })
  })
})
