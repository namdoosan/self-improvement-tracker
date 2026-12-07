import type { LocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import { xpEvents } from '@/services/gamification/xp'
import { db } from '../db'
import type { ReasoningResponse } from '../schema'
import { getSetting, setSetting } from './settingsRepository'
import { awardXp } from './xpRepository'

const draftKey = (exerciseId: string) => `reasoningDraft:${exerciseId}`

export const getReasoningDraft = (exerciseId: string) =>
  getSetting<string>(draftKey(exerciseId))
export const saveReasoningDraft = (exerciseId: string, text: string) =>
  setSetting(draftKey(exerciseId), text)

/** Saves a self-reviewed response and clears its draft together. */
export async function saveResponse(
  fields: Pick<
    ReasoningResponse,
    'exerciseId' | 'response' | 'selfScores' | 'reflection'
  >,
  today: LocalDateKey,
): Promise<string> {
  const id = createId()
  await db.transaction(
    'rw',
    db.reasoningResponses,
    db.settings,
    db.xpTransactions,
    async () => {
      await db.reasoningResponses.add({
        ...fields,
        id,
        localDate: today,
        submittedAt: nowIso(),
      })
      await db.settings.delete(draftKey(fields.exerciseId))
      await awardXp(xpEvents.reasoning(fields.exerciseId, today))
    },
  )
  return id
}

export function listResponses(
  exerciseId?: string,
): Promise<ReasoningResponse[]> {
  const query = exerciseId
    ? db.reasoningResponses.where('exerciseId').equals(exerciseId)
    : db.reasoningResponses.toCollection()
  return query.reverse().sortBy('submittedAt')
}

export async function deleteResponse(id: string) {
  await db.reasoningResponses.delete(id)
}
