import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import * as lessons from './repositories/lessonRepository'

beforeEach(async () => {
  await db.delete({ disableAutoOpen: false })
})

describe('lesson progress', () => {
  it('starts once and never resets existing progress', async () => {
    await lessons.startLesson('l1')
    await lessons.completeLesson('l1', 'medium', '2026-12-07')
    await lessons.startLesson('l1')
    expect(await lessons.getProgress('l1')).toMatchObject({
      status: 'completed',
      confidence: 'medium',
    })
  })

  it('keeps the first completion time when confidence is updated', async () => {
    await lessons.completeLesson('l1', 'low', '2026-12-07')
    const first = (await lessons.getProgress('l1'))!.completedAt
    await new Promise((r) => setTimeout(r, 5))
    await lessons.completeLesson('l1', 'high', '2026-12-08')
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

describe('lesson recall scheduling', () => {
  it('schedules a lesson on first completion only, sooner when confidence is low', async () => {
    await lessons.completeLesson('low', 'low', '2026-12-07')
    await lessons.completeLesson('high', 'high', '2026-12-07')
    expect((await db.reviewSchedules.get('lesson:low'))!.dueAt).toBe(
      '2026-12-08',
    )
    expect((await db.reviewSchedules.get('lesson:high'))!.dueAt).toBe(
      '2026-12-10',
    )

    await lessons.completeLesson('low', 'high', '2026-12-07')
    expect((await db.reviewSchedules.get('lesson:low'))!.dueAt).toBe(
      '2026-12-08',
    )
    // Scheduling a finished lesson is not a recall, so analytics do not count it.
    expect(await db.reviewEvents.count()).toBe(0)
  })

  it('does not schedule review activities themselves', async () => {
    await lessons.completeLesson('review-week-01', undefined, '2026-12-07', {
      scheduleRecall: false,
    })
    expect(await db.reviewSchedules.count()).toBe(0)
  })

  it('grades a lesson from the first weekly-review rating only', async () => {
    await lessons.saveRecall(
      'review-1',
      'l1',
      { rating: 'not-yet' },
      '2026-12-07',
    )
    await lessons.saveRecall('review-1', 'l1', { rating: 'well' }, '2026-12-07')
    expect((await db.reviewSchedules.get('lesson:l1'))!).toMatchObject({
      dueAt: '2026-12-08',
      lastGrade: 'again',
    })
    expect((await lessons.getProgress('review-1'))!.recallRatings).toEqual({
      l1: 'well',
    })
  })
})
