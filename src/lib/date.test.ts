import { describe, expect, it } from 'vitest'
import { toLocalDateKey } from './date'

describe('toLocalDateKey', () => {
  it('formats the local calendar date with zero padding', () => {
    expect(toLocalDateKey(new Date(2026, 0, 5, 12))).toBe('2026-01-05')
  })

  it('uses the local date just after and just before local midnight', () => {
    expect(toLocalDateKey(new Date(2026, 11, 7, 0, 30))).toBe('2026-12-07')
    expect(toLocalDateKey(new Date(2026, 11, 7, 23, 59))).toBe('2026-12-07')
  })
})
