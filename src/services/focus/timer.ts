/*
 * Focus timer state is a set of timestamps, never a tick counter. Remaining
 * time is always recomputed from the clock, so the timer is correct after a
 * refresh, a suspended tab, or closing the browser.
 */
export interface ActiveFocus {
  id: string
  /** Epoch milliseconds. */
  startedAt: number
  plannedMs: number
  /** Set while paused. */
  pausedAt?: number
  /** Total paused time from earlier pauses. */
  pausedMs: number
  taskLabel?: string
}

export function focusedMs(state: ActiveFocus, now: number): number {
  const pausedNow = state.pausedAt !== undefined ? now - state.pausedAt : 0
  return Math.max(0, now - state.startedAt - state.pausedMs - pausedNow)
}

export function remainingMs(state: ActiveFocus, now: number): number {
  return Math.max(0, state.plannedMs - focusedMs(state, now))
}

export function isFinished(state: ActiveFocus, now: number): boolean {
  return remainingMs(state, now) === 0
}

export function pause(state: ActiveFocus, now: number): ActiveFocus {
  return state.pausedAt !== undefined ? state : { ...state, pausedAt: now }
}

export function resume(state: ActiveFocus, now: number): ActiveFocus {
  if (state.pausedAt === undefined) return state
  const { pausedAt, ...rest } = state
  return { ...rest, pausedMs: state.pausedMs + (now - pausedAt) }
}

/**
 * When the session ended. A session that ran out while nobody was watching
 * ended exactly when its focused time reached the plan, not when it was noticed.
 */
export function endTime(state: ActiveFocus, now: number): number {
  if (!isFinished(state, now)) return now
  return state.startedAt + state.pausedMs + state.plannedMs
}

export function formatDuration(ms: number): string {
  const total = Math.ceil(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mm = h ? String(m).padStart(2, '0') : String(m)
  return `${h ? `${h}:` : ''}${mm}:${String(s).padStart(2, '0')}`
}
