import { describe, expect, it } from 'vitest'
import { activityStatus, dateForDay, journeyPosition } from './curriculum'

describe('journeyPosition', () => {
  it('reports not started, upcoming, active, and finished', () => {
    expect(journeyPosition(undefined, '2026-12-07')).toEqual({
      state: 'not-started',
    })
    expect(journeyPosition('2026-12-10', '2026-12-07')).toEqual({
      state: 'upcoming',
      daysUntil: 3,
    })
    expect(journeyPosition('2026-12-07', '2026-12-07')).toEqual({
      state: 'active',
      day: 1,
    })
    expect(journeyPosition('2026-12-01', '2026-12-07')).toEqual({
      state: 'active',
      day: 7,
    })
    expect(journeyPosition('2026-09-01', '2026-11-29')).toEqual({
      state: 'active',
      day: 90,
    })
    expect(journeyPosition('2026-09-01', '2026-11-30')).toEqual({
      state: 'finished',
      daysSinceEnd: 1,
    })
  })

  it('counts days across month and year boundaries', () => {
    expect(journeyPosition('2026-12-30', '2027-01-02')).toEqual({
      state: 'active',
      day: 4,
    })
  })

  it('maps a day number back to its date', () => {
    expect(dateForDay('2026-12-30', 4)).toBe('2027-01-02')
  })
})

describe('activityStatus', () => {
  it('never presents unwritten content as available', () => {
    expect(activityStatus(false, { status: 'completed' })).toBe('planned')
  })

  it('derives status from progress', () => {
    expect(activityStatus(true, undefined)).toBe('available')
    expect(activityStatus(true, { status: 'in-progress' })).toBe('in-progress')
    expect(activityStatus(true, { status: 'completed' })).toBe('completed')
  })
})
