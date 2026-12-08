import type { LocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import { xpEvents } from '@/services/gamification/xp'
import { db } from '../db'
import type { TechStudyLog, TechTopicProgress } from '../schema'
import { awardXp, revokeXp } from './xpRepository'

/** Largest single entry; a guard against typos such as 30 instead of 3.0. */
export const MAX_HOURS_PER_ENTRY = 12

export function isValidHours(hours: number): boolean {
  return Number.isFinite(hours) && hours >= 0.25 && hours <= MAX_HOURS_PER_ENTRY
}

/** Records study time; the first entry marks the topic as started. */
export async function logStudy(
  topicId: string,
  hours: number,
  localDate: LocalDateKey,
): Promise<void> {
  if (!isValidHours(hours)) throw new Error('Enter between 0.25 and 12 hours.')
  await db.transaction(
    'rw',
    db.techStudyLogs,
    db.techTopicProgress,
    async () => {
      const now = nowIso()
      await db.techStudyLogs.add({
        id: createId(),
        topicId,
        localDate,
        hours,
        createdAt: now,
      })
      if (!(await db.techTopicProgress.get(topicId)))
        await db.techTopicProgress.add({
          topicId,
          status: 'in-progress',
          startedAt: now,
          updatedAt: now,
        })
    },
  )
}

export async function deleteStudyLog(id: string): Promise<void> {
  await db.techStudyLogs.delete(id)
}

/** Marks a topic finished and awards its XP once, in one transaction. */
export async function setTopicDone(
  topicId: string,
  done: boolean,
  today: LocalDateKey,
): Promise<void> {
  await db.transaction(
    'rw',
    db.techTopicProgress,
    db.xpTransactions,
    async () => {
      const now = nowIso()
      const existing = await db.techTopicProgress.get(topicId)
      const record: TechTopicProgress = done
        ? {
            topicId,
            status: 'done',
            startedAt: existing?.startedAt ?? now,
            completedAt: now,
            updatedAt: now,
          }
        : {
            topicId,
            status: 'in-progress',
            startedAt: existing?.startedAt ?? now,
            updatedAt: now,
          }
      await db.techTopicProgress.put(record)
      const event = xpEvents.techTopic(topicId, today)
      if (done) await awardXp(event)
      else await revokeXp(event.eventKey)
    },
  )
}

export interface TechState {
  progress: Map<string, TechTopicProgress>
  hoursByTopic: Map<string, number>
  logsByTopic: Map<string, TechStudyLog[]>
  logs: TechStudyLog[]
}

export async function loadTechState(): Promise<TechState> {
  const [progressRows, logs] = await Promise.all([
    db.techTopicProgress.toArray(),
    db.techStudyLogs.orderBy('localDate').reverse().toArray(),
  ])
  const hoursByTopic = new Map<string, number>()
  const logsByTopic = new Map<string, TechStudyLog[]>()
  for (const log of logs) {
    hoursByTopic.set(
      log.topicId,
      (hoursByTopic.get(log.topicId) ?? 0) + log.hours,
    )
    logsByTopic.set(log.topicId, [...(logsByTopic.get(log.topicId) ?? []), log])
  }
  return {
    progress: new Map(progressRows.map((p) => [p.topicId, p])),
    hoursByTopic,
    logsByTopic,
    logs,
  }
}
