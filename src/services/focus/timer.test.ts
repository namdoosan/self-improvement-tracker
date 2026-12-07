import { describe, expect, it } from 'vitest'
import {
  endTime,
  focusedMs,
  formatDuration,
  isFinished,
  pause,
  remainingMs,
  resume,
  type ActiveFocus,
} from './timer'

const MIN = 60_000
const start: ActiveFocus = {
  id: 'f',
  startedAt: 1_000_000,
  plannedMs: 25 * MIN,
  pausedMs: 0,
}

describe('focus timer', () => {
  it('derives remaining time from timestamps alone (refresh-safe)', () => {
    expect(remainingMs(start, start.startedAt + 10 * MIN)).toBe(15 * MIN)
    // A "refresh" is just recomputing from the stored state later.
    const stored = JSON.parse(JSON.stringify(start)) as ActiveFocus
    expect(remainingMs(stored, start.startedAt + 24 * MIN)).toBe(1 * MIN)
  })

  it('stops counting while paused and resumes where it left off', () => {
    const paused = pause(start, start.startedAt + 5 * MIN)
    expect(remainingMs(paused, start.startedAt + 40 * MIN)).toBe(20 * MIN)
    const resumed = resume(paused, start.startedAt + 40 * MIN)
    expect(resumed.pausedMs).toBe(35 * MIN)
    expect(remainingMs(resumed, start.startedAt + 45 * MIN)).toBe(15 * MIN)
  })

  it('handles repeated pauses and ignores double pause or resume', () => {
    let s = pause(start, start.startedAt + 1 * MIN)
    expect(pause(s, start.startedAt + 2 * MIN)).toBe(s)
    s = resume(s, start.startedAt + 3 * MIN)
    expect(resume(s, start.startedAt + 4 * MIN)).toBe(s)
    s = resume(pause(s, start.startedAt + 4 * MIN), start.startedAt + 10 * MIN)
    expect(s.pausedMs).toBe(8 * MIN)
    expect(focusedMs(s, start.startedAt + 10 * MIN)).toBe(2 * MIN)
  })

  it('never reports negative remaining time and records the true end time', () => {
    const later = start.startedAt + 3 * 60 * MIN // app reopened hours later
    expect(remainingMs(start, later)).toBe(0)
    expect(isFinished(start, later)).toBe(true)
    expect(endTime(start, later)).toBe(start.startedAt + 25 * MIN)
    const withPause = resume(
      pause(start, start.startedAt + MIN),
      start.startedAt + 11 * MIN,
    )
    expect(endTime(withPause, later)).toBe(start.startedAt + 35 * MIN)
  })

  it('uses the current time as the end of a session finished early', () => {
    expect(endTime(start, start.startedAt + 5 * MIN)).toBe(
      start.startedAt + 5 * MIN,
    )
  })

  it('formats durations', () => {
    expect(formatDuration(25 * MIN)).toBe('25:00')
    expect(formatDuration(61_000)).toBe('1:01')
    expect(formatDuration(500)).toBe('0:01')
    expect(formatDuration(90 * MIN)).toBe('1:30:00')
  })
})
