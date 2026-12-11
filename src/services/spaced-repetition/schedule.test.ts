import { describe, expect, it } from 'vitest'
import {
  gradeFromAnswer,
  gradeFromConfidence,
  newScheduleState,
  nextSchedule,
  type ReviewGrade,
} from './schedule'

const today = '2026-12-07'

function run(grades: ReviewGrade[]) {
  let state = newScheduleState()
  const intervals: number[] = []
  for (const grade of grades) {
    const next = nextSchedule(state, grade, today)
    intervals.push(next.intervalDays)
    state = next
  }
  return { state, intervals }
}

describe('review schedule', () => {
  it('brings incorrect or low-confidence items back sooner than well-known ones', () => {
    const again = nextSchedule(newScheduleState(), 'again', today)
    const hard = nextSchedule(newScheduleState(), 'hard', today)
    const good = nextSchedule(newScheduleState(), 'good', today)
    expect(again.intervalDays).toBeLessThan(hard.intervalDays)
    expect(hard.intervalDays).toBeLessThan(good.intervalDays)
    expect(again.dueAt).toBe('2026-12-08')
    expect(good.dueAt).toBe('2026-12-10')
  })

  it('grows the gap for repeated good recalls: 3, 7, then by the ease factor', () => {
    expect(run(['good', 'good', 'good', 'good']).intervals).toEqual([
      3, 7, 18, 45,
    ])
  })

  it('resets after a lapse and lowers ease, never below 1.3', () => {
    const { state, intervals } = run(['good', 'good', 'again'])
    expect(intervals.at(-1)).toBe(1)
    expect(state).toMatchObject({ repetitions: 0, lapses: 1, easeFactor: 2.3 })
    expect(run(Array<ReviewGrade>(20).fill('again')).state.easeFactor).toBe(1.3)
  })

  it('gives easy recalls the longest gaps and raises ease up to 3.0', () => {
    expect(run(['easy', 'easy', 'easy']).intervals).toEqual([4, 10, 36]) // 10 × ease 2.8 × 1.3
    expect(
      nextSchedule(newScheduleState(), 'easy', today).intervalDays,
    ).toBeGreaterThan(
      nextSchedule(newScheduleState(), 'good', today).intervalDays,
    )
    expect(run(Array<ReviewGrade>(20).fill('easy')).state.easeFactor).toBe(3)
  })

  it('always moves a hard item forward by at least one day', () => {
    const { intervals } = run(['hard', 'hard', 'hard'])
    expect(intervals).toEqual([2, 3, 4])
  })

  it('computes due dates across month boundaries', () => {
    expect(nextSchedule(newScheduleState(), 'good', '2026-12-30').dueAt).toBe(
      '2027-01-02',
    )
  })

  it('maps answers and confidence to grades', () => {
    expect(gradeFromAnswer(false, false)).toBe('again')
    expect(gradeFromAnswer(true, true)).toBe('hard')
    expect(gradeFromAnswer(true, false)).toBe('good')
    expect(gradeFromConfidence('low')).toBe('again')
  })
})
