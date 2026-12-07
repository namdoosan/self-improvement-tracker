import { describe, expect, it } from 'vitest'
import {
  inDateRange,
  matchesSearch,
  normaliseSourceUrl,
  parseTags,
} from './notes'

describe('notes helpers', () => {
  it('parses tags', () => {
    expect(parseTags(' React, closures,react ,, Memory ')).toEqual([
      'react',
      'closures',
      'memory',
    ])
    expect(parseTags('')).toEqual([])
  })

  it('accepts only http(s) source links', () => {
    expect(normaliseSourceUrl('https://developer.mozilla.org/en-US/')).toEqual({
      url: 'https://developer.mozilla.org/en-US/',
    })
    expect(normaliseSourceUrl('')).toEqual({})
    expect(normaliseSourceUrl('javascript:alert(1)').error).toBeDefined()
    expect(normaliseSourceUrl('data:text/html,hi').error).toBeDefined()
    expect(normaliseSourceUrl('not a url').error).toBeDefined()
  })

  it('matches every search word, case-insensitively, across fields', () => {
    expect(
      matchesSearch('Closure react', ['Stale closures', 'in React effects']),
    ).toBe(true)
    expect(
      matchesSearch('closure vue', ['Stale closures', 'in React effects']),
    ).toBe(false)
    expect(matchesSearch('   ', ['anything'])).toBe(true)
  })

  it('filters by inclusive date range', () => {
    expect(inDateRange('2026-12-07', '2026-12-07', '2026-12-07')).toBe(true)
    expect(inDateRange('2026-12-06', '2026-12-07', '')).toBe(false)
    expect(inDateRange('2026-12-08', '', '2026-12-07')).toBe(false)
    expect(inDateRange('2026-12-08', '', '')).toBe(true)
  })
})
