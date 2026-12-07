import { describe, expect, it } from 'vitest'
import { reasoningRubric } from '@/content/critical-thinking/rubric'
import { placementTest } from '@/content/english/placement'
import type { CefrLevel } from '@/content/types'
import { countWords } from '@/lib/text'
import {
  focusAreas,
  isRubricComplete,
  rubricTotal,
} from '@/services/critical-thinking/rubric'
import type { QuizAnswers } from '@/services/quiz/scoring'
import { estimatePlacement } from './placement'

/** Answer every item at the given stages correctly and all others wrongly. */
function answersFor(
  levels: CefrLevel[],
  extra: Partial<Record<CefrLevel, number>> = {},
): QuizAnswers {
  const answers: QuizAnswers = {}
  const correctCount: Partial<Record<CefrLevel, number>> = {}
  for (const item of placementTest.items) {
    const q = item.question
    const used = correctCount[item.level] ?? 0
    const right = levels.includes(item.level) || used < (extra[item.level] ?? 0)
    if (right) correctCount[item.level] = used + 1
    answers[q.id] = {
      value: right
        ? q.correctOptionId
        : q.options.find((o) => o.id !== q.correctOptionId)!.id,
    }
  }
  return answers
}

describe('placement estimate', () => {
  it('returns the highest stage reached without gaps', () => {
    expect(
      estimatePlacement(placementTest.items, answersFor(['A2', 'B1'])).level,
    ).toBe('B1')
    expect(
      estimatePlacement(
        placementTest.items,
        answersFor(['A2', 'B1', 'B2', 'C1']),
      ).level,
    ).toBe('C1')
  })

  it('does not skip a stage: strong C1 answers with weak B1 still estimate A2', () => {
    expect(
      estimatePlacement(placementTest.items, answersFor(['A2', 'C1'])).level,
    ).toBe('A2')
  })

  it('marks results below A2 and still starts at A2', () => {
    const result = estimatePlacement(placementTest.items, {})
    expect(result).toMatchObject({ level: 'A2', belowA2: true })
    expect(result.byLevel.A2.correct).toBe(0)
  })

  it('uses a 60% threshold per stage', () => {
    const b1Total = placementTest.items.filter((i) => i.level === 'B1').length
    const atThreshold = Math.ceil(b1Total * 0.6)
    expect(
      estimatePlacement(
        placementTest.items,
        answersFor(['A2'], { B1: atThreshold }),
      ).level,
    ).toBe('B1')
    expect(
      estimatePlacement(
        placementTest.items,
        answersFor(['A2'], { B1: atThreshold - 1 }),
      ).level,
    ).toBe('A2')
  })

  it('reports results by skill', () => {
    const result = estimatePlacement(
      placementTest.items,
      answersFor(['A2', 'B1', 'B2', 'C1']),
    )
    expect(result.bySkill.reading.correct).toBe(result.bySkill.reading.total)
  })
})

describe('word count', () => {
  it('counts whitespace-separated words', () => {
    expect(countWords('')).toBe(0)
    expect(countWords('  one  two\nthree  ')).toBe(3)
    expect(countWords("It's a well-known fact.")).toBe(4)
  })
})

describe('rubric', () => {
  const all = (n: 1 | 2 | 3 | 4) =>
    Object.fromEntries(reasoningRubric.dimensions.map((d) => [d.id, n]))

  it('totals scores and checks completeness', () => {
    expect(rubricTotal(reasoningRubric, all(3))).toEqual({ total: 15, max: 20 })
    expect(isRubricComplete(reasoningRubric, { logic: 2 })).toBe(false)
  })

  it('suggests the lowest dimensions as focus areas', () => {
    expect(focusAreas(reasoningRubric, { ...all(3), evidence: 2 })).toEqual([
      'Use and relevance of evidence',
    ])
    expect(focusAreas(reasoningRubric, all(4))).toEqual([])
  })
})
