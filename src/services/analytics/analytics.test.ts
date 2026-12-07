import { describe, expect, it } from 'vitest'
import type { RoutineTemplate } from '@/database/schema'
import {
  countDistinctDays,
  lastNDays,
  lastNWeeks,
  quizAccuracyByWeek,
  routineCompletion,
  sumByDay,
} from './analytics'

const today = '2026-12-10' // Thursday

describe('analytics', () => {
  it('builds day and week ranges ending today', () => {
    expect(lastNDays(today, 3)).toEqual([
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
    ])
    expect(lastNWeeks(today, 2)).toEqual(['2026-11-30', '2026-12-07'])
  })

  it('counts distinct active days', () => {
    expect(countDistinctDays(['2026-12-01', '2026-12-01', '2026-12-03'])).toBe(
      2,
    )
  })

  it('sums values per day and ignores dates outside the range', () => {
    const items = [
      { d: '2026-12-09', v: 10 },
      { d: '2026-12-09', v: 5 },
      { d: '2026-11-01', v: 99 },
    ]
    expect(
      sumByDay(
        items,
        (i) => i.d,
        (i) => i.v,
        lastNDays(today, 2),
      ),
    ).toEqual([
      { date: '2026-12-09', value: 15 },
      { date: '2026-12-10', value: 0 },
    ])
  })

  it('computes quiz accuracy per week from stored attempts', () => {
    const result = quizAccuracyByWeek(
      [
        { localDate: '2026-12-01', score: 6, maxScore: 10 },
        { localDate: '2026-12-08', score: 8, maxScore: 10 },
        { localDate: '2026-12-10', score: 5, maxScore: 5 },
      ],
      lastNWeeks(today, 2),
    )
    expect(result).toEqual([
      { weekStart: '2026-11-30', correct: 6, total: 10 },
      { weekStart: '2026-12-07', correct: 13, total: 15 },
    ])
  })

  it('computes routine completion with each day’s mode and without skipped items', () => {
    const base = {
      description: '',
      category: 'other' as const,
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6] as RoutineTemplate['daysOfWeek'],
      enabled: true,
      createdAt: '',
      updatedAt: '',
    }
    const templates: RoutineTemplate[] = [
      { ...base, id: 'f1', mode: 'full', title: 'F1', sortOrder: 0 },
      { ...base, id: 'f2', mode: 'full', title: 'F2', sortOrder: 1 },
      { ...base, id: 'm1', mode: 'minimum', title: 'M1', sortOrder: 2 },
    ]
    const result = routineCompletion(
      templates,
      [
        { localDate: '2026-12-09', routineId: 'f1', status: 'completed' },
        { localDate: '2026-12-09', routineId: 'f2', status: 'skipped' },
        { localDate: '2026-12-10', routineId: 'm1', status: 'completed' },
      ],
      [{ localDate: '2026-12-10', mode: 'minimum' }],
      ['2026-12-09', '2026-12-10'],
    )
    expect(result).toEqual({ completed: 2, counted: 2, rate: 1 })
  })
})
