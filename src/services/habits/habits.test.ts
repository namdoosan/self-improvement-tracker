import { describe, expect, it } from 'vitest'
import type { HabitDefinition } from '@/database/schema'
import {
  cycleDay,
  cycleDayStatus,
  DEFAULT_CYCLE_DAYS,
  estimateCycle,
} from './cycle'
import {
  showUpStreak,
  summarizeTrackerDay,
  trackerConsistency,
  type TrackerData,
} from './daily'
import { formatDuration, sleepMinutes, validateSleepTimes } from './sleep'

describe('estimateCycle', () => {
  it('returns null without logs and uses defaults after one period', () => {
    expect(estimateCycle([])).toBeNull()
    const est = estimateCycle([{ startDate: '2026-11-01' }])!
    expect(est.cycleDays).toBe(DEFAULT_CYCLE_DAYS)
    expect(est.basedOnCycles).toBe(0)
    expect(est.nextStart).toBe('2026-11-29')
    expect(est.nextEnd).toBe('2026-12-03') // default 5 days
    // Ovulation ~14 days before: Nov 15; fertile window Nov 10–16.
    expect(est.fertileStart).toBe('2026-11-10')
    expect(est.fertileEnd).toBe('2026-11-16')
  })

  it('averages recent cycles and period lengths, ignoring implausible gaps', () => {
    const est = estimateCycle([
      { startDate: '2026-10-03', endDate: '2026-10-06' }, // 4 days
      { startDate: '2026-07-01', endDate: '2026-07-06' }, // 6 days; 94-day gap (missed logs) ignored
      { startDate: '2026-11-02' }, // 30-day gap
      { startDate: '2026-11-30' }, // 28-day gap
    ])!
    expect(est.cycleDays).toBe(29)
    expect(est.periodDays).toBe(5)
    expect(est.basedOnCycles).toBe(2)
    expect(est.lastStart).toBe('2026-11-30')
    expect(est.nextStart).toBe('2026-12-29')
  })

  it('marks logged, predicted, and fertile days, with logs winning', () => {
    const periods = [{ startDate: '2026-12-01', endDate: '2026-12-04' }]
    const est = estimateCycle(periods)!
    const today = '2026-12-10'
    expect(cycleDayStatus('2026-12-02', periods, est, today)).toBe('period')
    expect(cycleDayStatus('2026-12-05', periods, est, today)).toBeNull()
    expect(cycleDayStatus(est.nextStart, periods, est, today)).toBe('predicted')
    expect(cycleDayStatus(est.fertileStart, periods, est, today)).toBe(
      'fertile',
    )
    // Estimates are never shown for past days.
    expect(
      cycleDayStatus(
        '2026-12-09',
        periods,
        { ...est, fertileStart: '2026-12-08' },
        today,
      ),
    ).toBeNull()
    expect(cycleDay(est, today)).toBe(10)
  })

  it('shows an ongoing period up to today only', () => {
    const periods = [{ startDate: '2026-12-09' }]
    const est = estimateCycle(periods)
    expect(cycleDayStatus('2026-12-10', periods, est, '2026-12-10')).toBe(
      'period',
    )
    expect(cycleDayStatus('2026-12-11', periods, est, '2026-12-10')).not.toBe(
      'period',
    )
  })
})

describe('sleep', () => {
  it('computes durations across midnight', () => {
    expect(sleepMinutes('23:00', '06:30')).toBe(450)
    expect(sleepMinutes('01:15', '08:00')).toBe(405)
    expect(sleepMinutes('13:00', '14:30')).toBe(90)
  })

  it('validates times', () => {
    expect(validateSleepTimes('', '07:00')).toMatch(/both/)
    expect(validateSleepTimes('07:00', '07:00')).toMatch(/same/)
    expect(validateSleepTimes('07:00', '06:00')).toMatch(/16 hours/)
    expect(validateSleepTimes('22:30', '06:45')).toBeNull()
  })

  it('formats durations', () => {
    expect(formatDuration(450)).toBe('7h 30m')
    expect(formatDuration(480)).toBe('8h')
    expect(formatDuration(45)).toBe('45m')
  })
})

describe('tracker day', () => {
  const habit = (id: string, enabled = true) =>
    ({ id, name: id, enabled }) as HabitDefinition
  const data: TrackerData = {
    water: [
      { localDate: '2026-12-10', glasses: 8, goal: 8, updatedAt: '' },
      { localDate: '2026-12-09', glasses: 3, goal: 8, updatedAt: '' },
    ],
    moods: [{ id: 'm', localDate: '2026-12-10', mood: 'calm', createdAt: '' }],
    sleep: [],
    habits: [habit('read'), habit('paused', false)],
    habitLogs: [
      {
        id: 'x',
        habitId: 'read',
        localDate: '2026-12-10',
        status: 'done',
        updatedAt: '',
      },
      {
        id: 'y',
        habitId: 'read',
        localDate: '2026-12-09',
        status: 'skipped',
        updatedAt: '',
      },
    ],
  }

  it('counts water goal, mood, sleep, and active habits', () => {
    const day = summarizeTrackerDay('2026-12-10', data)
    expect(day.total).toBe(4) // paused habit excluded
    expect(day.done).toBe(3)
    expect(summarizeTrackerDay('2026-12-09', data).done).toBe(0) // under goal, skipped
  })

  it('counts a streak of days with anything done, forgiving an empty today', () => {
    const doneDays = new Set(['2026-12-07', '2026-12-08', '2026-12-09'])
    const doneOn = (d: string) => (doneDays.has(d) ? 1 : 0)
    expect(showUpStreak('2026-12-10', doneOn)).toBe(3)
    doneDays.add('2026-12-10')
    expect(showUpStreak('2026-12-10', doneOn)).toBe(4)
    expect(showUpStreak('2026-12-12', doneOn)).toBe(0)
  })

  it('measures consistency only from the first tracked day', () => {
    const result = trackerConsistency(
      ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'],
      data,
    )
    expect(result.counted).toBe(2) // tracking started on the 9th
    expect(result.activeDays).toBe(1)
    expect(result.items).toEqual([
      { key: 'water', label: 'Drink water', done: 1 },
      { key: 'mood', label: 'Mood check-in', done: 1 },
      { key: 'sleep', label: 'Sleep log', done: 0 },
      { key: 'habit:read', label: 'read', done: 1 },
    ])
    expect(
      trackerConsistency(['2026-12-10'], {
        ...data,
        water: [],
        moods: [],
        habitLogs: [],
      }).counted,
    ).toBe(0)
  })
})
