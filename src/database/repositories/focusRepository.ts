import { toLocalDateKey, type LocalDateKey } from '@/lib/date'
import { createId } from '@/lib/id'
import {
  endTime,
  focusedMs,
  isFinished,
  type ActiveFocus,
} from '@/services/focus/timer'
import { db } from '../db'
import type { DistractionLog, FocusSession } from '../schema'
import { getSetting, setSetting } from './settingsRepository'

const ACTIVE_KEY = 'activeFocus'
const INTENTION_KEY = 'distractionIntentionMinutes'

export const getActiveFocus = () => getSetting<ActiveFocus>(ACTIVE_KEY)

export async function startFocus(
  plannedMinutes: number,
  taskLabel: string | undefined,
  now: number,
) {
  const state: ActiveFocus = {
    id: createId(),
    startedAt: now,
    plannedMs: plannedMinutes * 60_000,
    pausedMs: 0,
    taskLabel: taskLabel?.trim() || undefined,
  }
  await setSetting(ACTIVE_KEY, state)
  return state
}

export const saveActiveFocus = (state: ActiveFocus) =>
  setSetting(ACTIVE_KEY, state)

export async function cancelFocus() {
  await db.settings.delete(ACTIVE_KEY)
}

/**
 * Records the session and clears the active timer in one transaction. Uses the
 * timer's own ID, so completing twice (two tabs, double click) records once.
 */
export async function finishFocus(
  state: ActiveFocus,
  now: number,
): Promise<FocusSession> {
  const ended = endTime(state, now)
  const session: FocusSession = {
    id: state.id,
    localDate: toLocalDateKey(new Date(state.startedAt)),
    startedAt: new Date(state.startedAt).toISOString(),
    endedAt: new Date(ended).toISOString(),
    plannedSeconds: Math.round(state.plannedMs / 1000),
    durationSeconds: Math.round(focusedMs(state, ended) / 1000),
    status: isFinished(state, now) ? 'completed' : 'ended-early',
    taskLabel: state.taskLabel,
  }
  await db.transaction('rw', db.focusSessions, db.settings, async () => {
    await db.focusSessions.put(session)
    await db.settings.delete(ACTIVE_KEY)
  })
  return session
}

export function listFocusSessionsBetween(
  from: LocalDateKey,
  to: LocalDateKey,
): Promise<FocusSession[]> {
  return db.focusSessions
    .where('localDate')
    .between(from, to, true, true)
    .reverse()
    .sortBy('startedAt')
}

export async function deleteFocusSession(id: string) {
  await db.focusSessions.delete(id)
}

export const getDistractionIntention = () => getSetting<number>(INTENTION_KEY)
export const setDistractionIntention = (minutes: number | null) =>
  minutes === null
    ? db.settings.delete(INTENTION_KEY)
    : setSetting(INTENTION_KEY, minutes)

export async function addDistraction(
  fields: Omit<DistractionLog, 'id'>,
): Promise<string> {
  const id = createId()
  await db.distractionLogs.add({
    ...fields,
    id,
    note: fields.note?.trim() || undefined,
  })
  return id
}

export function listDistractionsBetween(
  from: LocalDateKey,
  to: LocalDateKey,
): Promise<DistractionLog[]> {
  return db.distractionLogs
    .where('localDate')
    .between(from, to, true, true)
    .reverse()
    .sortBy('occurredAt')
}

export async function deleteDistraction(id: string) {
  await db.distractionLogs.delete(id)
}
