import { describe, expect, it } from 'vitest'
import type { QuizQuestion } from '@/content/types'
import { isAnswered, isCorrect, scoreQuiz } from './scoring'
import { seededRandom, selectDailyQuestions } from './selection'

const options = [
  { id: 'a', text: 'A', feedback: '' },
  { id: 'b', text: 'B', feedback: '' },
  { id: 'c', text: 'C', feedback: '' },
]
const single: QuizQuestion = {
  id: 's',
  lessonId: 'l',
  type: 'single-select',
  prompt: '',
  options,
  correctOptionId: 'b',
  explanation: '',
}
const multi: QuizQuestion = {
  id: 'm',
  lessonId: 'l',
  type: 'multi-select',
  prompt: '',
  options,
  correctOptionIds: ['a', 'c'],
  explanation: '',
}
const tf: QuizQuestion = {
  id: 't',
  lessonId: 'l',
  type: 'true-false',
  statement: '',
  correctValue: false,
  explanation: '',
}

describe('scoring', () => {
  it('scores single-select', () => {
    expect(isCorrect(single, { value: 'b' })).toBe(true)
    expect(isCorrect(single, { value: 'a' })).toBe(false)
  })

  it('scores multi-select all-or-nothing, in any order', () => {
    expect(isCorrect(multi, { value: ['c', 'a'] })).toBe(true)
    expect(isCorrect(multi, { value: ['a'] })).toBe(false)
    expect(isCorrect(multi, { value: ['a', 'b', 'c'] })).toBe(false)
    expect(isCorrect(multi, { value: ['a', 'a'] })).toBe(false)
  })

  it('scores true/false, including a correct answer of false', () => {
    expect(isCorrect(tf, { value: false })).toBe(true)
    expect(isCorrect(tf, { value: true })).toBe(false)
  })

  it('treats unanswered and wrongly typed answers as incorrect', () => {
    expect(isCorrect(single, undefined)).toBe(false)
    expect(isCorrect(tf, {})).toBe(false)
    expect(isCorrect(multi, { value: 'a' })).toBe(false)
    expect(isAnswered(multi, { value: [] })).toBe(false)
    expect(isAnswered(tf, { value: false })).toBe(true)
  })

  it('totals a quiz and keeps per-question results', () => {
    const result = scoreQuiz([single, multi, tf], {
      s: { value: 'b', unsure: true },
      m: { value: ['a'] },
    })
    expect(result.score).toBe(1)
    expect(result.maxScore).toBe(3)
    expect(
      result.results.map((r) => [
        r.questionId,
        r.correct,
        r.answered,
        r.unsure,
      ]),
    ).toEqual([
      ['s', true, true, true],
      ['m', false, true, false],
      ['t', false, false, false],
    ])
  })
})

describe('daily question selection', () => {
  const pool = Array.from({ length: 15 }, (_, i): QuizQuestion => ({
    ...tf,
    id: `q${i}`,
  }))
  const today = '2026-12-07'

  it('returns up to the target, never duplicates', () => {
    const picked = selectDailyQuestions({
      eligible: pool,
      dueByQuestion: new Map(),
      previous: new Set(),
      today,
      random: seededRandom(1),
    })
    expect(picked).toHaveLength(10)
    expect(new Set(picked.map((q) => q.id)).size).toBe(10)
  })

  it('returns every eligible question when fewer than the target exist', () => {
    expect(
      selectDailyQuestions({
        eligible: pool.slice(0, 4),
        dueByQuestion: new Map(),
        previous: new Set(),
        today,
      }),
    ).toHaveLength(4)
    expect(
      selectDailyQuestions({
        eligible: [],
        dueByQuestion: new Map(),
        previous: new Set(),
        today,
      }),
    ).toEqual([])
  })

  it('always includes due questions, then unseen ones before not-yet-due ones', () => {
    const dueByQuestion = new Map([
      ['q0', '2026-12-01'],
      ['q1', today],
      ...pool.slice(2, 13).map((q): [string, string] => [q.id, '2026-12-20']),
    ])
    const picked = selectDailyQuestions({
      eligible: pool,
      dueByQuestion,
      previous: new Set(),
      today,
      random: seededRandom(3),
    })
    const ids = new Set(picked.map((q) => q.id))
    for (const id of ['q0', 'q1', 'q13', 'q14']) expect(ids.has(id)).toBe(true)
  })

  it('avoids repeating the previous assessment when enough other questions exist', () => {
    const previous = new Set(pool.slice(0, 5).map((q) => q.id))
    const picked = selectDailyQuestions({
      eligible: pool,
      dueByQuestion: new Map(),
      previous,
      today,
      random: seededRandom(2),
    })
    expect(picked.some((q) => previous.has(q.id))).toBe(false)
  })

  it('reuses previous questions rather than shrinking below the target', () => {
    const previous = new Set(pool.slice(0, 10).map((q) => q.id))
    expect(
      selectDailyQuestions({
        eligible: pool,
        dueByQuestion: new Map(),
        previous,
        today,
      }),
    ).toHaveLength(10)
  })
})
