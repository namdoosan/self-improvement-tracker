import { describe, expect, it } from 'vitest'
import { achievedIds, type ProgressStats } from './achievements'
import { levelFor, xpEvents, XP_RULES } from './xp'

describe('levels', () => {
  it('names each level and tracks progress to the next', () => {
    expect(levelFor(0)).toMatchObject({
      level: 1,
      name: 'Getting started',
      nextXp: 100,
      progress: 0,
    })
    expect(levelFor(99).level).toBe(1)
    expect(levelFor(100)).toMatchObject({
      level: 2,
      name: 'Building the habit',
    })
    expect(levelFor(175).progress).toBeCloseTo(0.5)
    expect(levelFor(10_000)).toMatchObject({
      level: 8,
      nextXp: null,
      progress: 1,
    })
    expect(levelFor(-5).level).toBe(1)
  })
})

describe('XP events', () => {
  it('produce stable keys so one completion maps to one reward', () => {
    expect(xpEvents.lesson('l1', '2026-12-07').eventKey).toBe(
      xpEvents.lesson('l1', '2026-12-09').eventKey,
    )
    expect(xpEvents.dailyQuiz('2026-12-07').eventKey).not.toBe(
      xpEvents.dailyQuiz('2026-12-08').eventKey,
    )
    expect(xpEvents.routineItem('r1', '2026-12-07')).toMatchObject({
      amount: XP_RULES.routine.amount,
      sourceType: 'routine',
    })
  })

  it('match the PRD example amounts', () => {
    expect([
      XP_RULES.lesson.amount,
      XP_RULES.quiz.amount,
      XP_RULES.review.amount,
      XP_RULES.routine.amount,
      XP_RULES.reflection.amount,
      XP_RULES['minimum-mode'].amount,
    ]).toEqual([20, 15, 10, 5, 5, 15])
  })
})

describe('achievements', () => {
  const none: ProgressStats = {
    lessonsCompleted: 0,
    firstWeekCompleted: false,
    quizzesSubmitted: 0,
    reviewsCompleted: 0,
    journalEntries: 0,
    minimumModeDays: 0,
    focusMinutes: 0,
    placementCompleted: false,
    reasoningResponses: 0,
    workoutsLogged: 0,
    activeLearningDays: 0,
    notesSaved: 0,
  }

  it('awards nothing without activity', () => {
    expect(achievedIds(none)).toEqual([])
  })

  it('unlocks by cumulative thresholds, never streaks', () => {
    const ids = achievedIds({
      ...none,
      lessonsCompleted: 5,
      reviewsCompleted: 12,
      activeLearningDays: 7,
      minimumModeDays: 1,
    })
    expect(ids).toEqual(
      expect.arrayContaining([
        'first-lesson',
        'five-lessons',
        'reviews-10',
        'active-days-7',
        'minimum-mode',
      ]),
    )
    expect(ids).not.toContain('reviews-50')
  })
})
