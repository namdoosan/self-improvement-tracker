import { describe, expect, it } from 'vitest'
import { authoredActivityIds, isAuthored } from './availability'
import { curriculumDays } from './curriculum/days'
import { reasoningRubric } from './critical-thinking/rubric'
import { placementTest } from './english/placement'
import {
  englishActivities,
  lessons,
  questionBank,
  reasoningExercises,
  reviewActivities,
} from './index'
import { techRoadmap } from './tech/roadmap'
import type { LearningTrack } from './types'
import { validateContent } from './validate'

describe('bundled content', () => {
  it('passes validation', () => {
    expect(
      validateContent({
        lessons,
        questions: questionBank,
        reviews: reviewActivities,
        days: curriculumDays,
        roadmap: techRoadmap,
        authoredIds: authoredActivityIds,
        english: englishActivities,
        exercises: reasoningExercises,
        rubrics: [reasoningRubric],
        placement: placementTest,
      }),
    ).toEqual([])
  })

  it('has a complete first seven-day sequence', () => {
    for (const day of curriculumDays.slice(0, 7))
      expect(isAuthored(day.activityId), `Day ${day.day}`).toBe(true)
  })

  it('has at least one starter lesson in every major track', () => {
    const tracks: LearningTrack[] = [
      'tech',
      'critical-thinking',
      'neuroscience',
      'psychology',
      'history',
      'economics',
      'science-tech',
      'english',
    ]
    for (const track of tracks)
      expect(
        lessons.some((l) => l.track === track),
        track,
      ).toBe(true)
  })

  it('has enough questions for a 10-question daily assessment, covering all three types', () => {
    expect(questionBank.length).toBeGreaterThanOrEqual(10)
    for (const type of ['single-select', 'multi-select', 'true-false'] as const)
      expect(questionBank.some((q) => q.type === type)).toBe(true)
  })

  it('follows the weekly rotation from Day 1 and ends with the capstone', () => {
    expect(curriculumDays[0].theme).toBe('critical-thinking')
    expect(curriculumDays[6].kind).toBe('review')
    expect(curriculumDays[13].activityId).toBe('review-week-02')
    expect(curriculumDays[89]).toMatchObject({
      day: 90,
      kind: 'capstone',
      phase: 'application',
    })
    expect(curriculumDays[30].phase).toBe('expansion')
  })

  it('suggests earlier lesson days for review, never review days', () => {
    expect(curriculumDays[7].reviewDays).toEqual([1]) // Day 8 → Day 1 (Day 7 is a review)
    expect(curriculumDays[8].reviewDays).toEqual([8, 2])
    expect(curriculumDays[6].reviewDays).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('rejects inconsistent content', () => {
    const broken = {
      ...lessons[0],
      quizIds: ['missing-question'],
      keyTakeaways: [],
    }
    const errors = validateContent({
      lessons: [broken],
      questions: [],
      reviews: [],
      days: curriculumDays.slice(0, 3),
      roadmap: [],
      authoredIds: new Set([broken.id]),
    })
    expect(errors.join('\n')).toMatch(/unknown quiz missing-question/)
    expect(errors.join('\n')).toMatch(/3\+ key takeaways/)
    expect(errors.join('\n')).toMatch(/expected 90/)
  })

  it('supports every English practice type', () => {
    for (const skill of [
      'grammar',
      'vocabulary',
      'reading',
      'speaking',
      'writing',
    ])
      expect(
        englishActivities.some((a) => a.skill === skill),
        skill,
      ).toBe(true)
  })

  it('keeps placement answers correct after shuffling their positions', () => {
    const byId = new Map(
      placementTest.items.map((i) => [i.question.id, i.question]),
    )
    const answer = (id: string) => {
      const q = byId.get(id)!
      return q.options.find((o) => o.id === q.correctOptionId)!.text
    }
    expect(answer('placement-g1')).toBe('goes')
    expect(answer('placement-g7')).toBe('had known')
    expect(answer('placement-r4')).toMatch(/^Cautiously positive/)
    expect(
      new Set(placementTest.items.map((i) => i.question.correctOptionId)).size,
    ).toBeGreaterThan(2)
  })
})
