import { describe, expect, it } from 'vitest'
import {
  addDays,
  daysBetween,
  isLocalDateKey,
  minutesOfDay,
  parseLocalDateKey,
  startOfWeek,
  toLocalDateKey,
  weekDates,
  weekdayOf,
} from './date'

describe('local date keys', () => {
  it('formats the local calendar date with zero padding', () => {
    expect(toLocalDateKey(new Date(2026, 0, 5, 12))).toBe('2026-01-05')
  })

  it('uses the local date just after and just before local midnight', () => {
    expect(toLocalDateKey(new Date(2026, 11, 7, 0, 0, 1))).toBe('2026-12-07')
    expect(toLocalDateKey(new Date(2026, 11, 7, 23, 59, 59))).toBe('2026-12-07')
  })

  it('round-trips through parse', () => {
    expect(toLocalDateKey(parseLocalDateKey('2026-03-29'))).toBe('2026-03-29')
  })

  it('validates keys, rejecting impossible dates', () => {
    expect(isLocalDateKey('2026-12-07')).toBe(true)
    expect(isLocalDateKey('2026-02-31')).toBe(false)
    expect(isLocalDateKey('2026-2-3')).toBe(false)
    expect(isLocalDateKey(20261207)).toBe(false)
  })
})

describe('date arithmetic', () => {
  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
  })

  it('counts whole days, including across DST changes in any timezone', () => {
    expect(daysBetween('2026-03-01', '2026-04-01')).toBe(31)
    expect(daysBetween('2026-10-20', '2026-11-05')).toBe(16)
    expect(daysBetween('2026-12-07', '2026-12-01')).toBe(-6)
  })

  it('finds weekdays and Monday-based weeks', () => {
    expect(weekdayOf('2026-12-07')).toBe(1) // Monday
    expect(weekdayOf('2026-12-13')).toBe(0) // Sunday
    expect(startOfWeek('2026-12-13')).toBe('2026-12-07')
    expect(startOfWeek('2026-12-07')).toBe('2026-12-07')
    expect(weekDates('2026-12-10')).toEqual([
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
    ])
  })

  it('converts HH:MM to minutes since midnight', () => {
    expect(minutesOfDay('00:00')).toBe(0)
    expect(minutesOfDay('19:30')).toBe(1170)
  })
})
