import type { CefrLevel } from '@/content/types'
import type { LocalDateKey } from '@/lib/date'
import { createId, nowIso } from '@/lib/id'
import type { PlacementEstimate } from '@/services/english/placement'
import type { QuizAnswers } from '@/services/quiz/scoring'
import { db } from '../db'
import type { EnglishAssessment, EnglishLevelSetting } from '../schema'
import { getSetting, setSetting } from './settingsRepository'

const LEVEL_KEY = 'englishLevel'
const PLACEMENT_DRAFT_KEY = 'quizDraft:english-placement'

export const getEnglishLevel = () => getSetting<EnglishLevelSetting>(LEVEL_KEY)

export function setEnglishLevel(
  level: CefrLevel,
  source: EnglishLevelSetting['source'],
) {
  return setSetting(LEVEL_KEY, {
    level,
    source,
    updatedAt: nowIso(),
  } satisfies EnglishLevelSetting)
}

export const getPlacementDraft = () =>
  getSetting<QuizAnswers>(PLACEMENT_DRAFT_KEY)
export const savePlacementDraft = (answers: QuizAnswers) =>
  setSetting(PLACEMENT_DRAFT_KEY, answers)

/** Stores the result, sets the current stage from it, and clears the draft in one transaction. */
export async function savePlacement(
  testId: string,
  answers: QuizAnswers,
  estimate: PlacementEstimate,
  today: LocalDateKey,
): Promise<EnglishAssessment> {
  const record: EnglishAssessment = {
    id: createId(),
    testId,
    answers,
    estimatedLevel: estimate.level,
    belowA2: estimate.belowA2,
    byLevel: estimate.byLevel,
    bySkill: estimate.bySkill,
    localDate: today,
    completedAt: nowIso(),
  }
  await db.transaction('rw', db.englishAssessments, db.settings, async () => {
    await db.englishAssessments.add(record)
    await db.settings.put({
      key: LEVEL_KEY,
      value: {
        level: estimate.level,
        source: 'placement',
        updatedAt: record.completedAt,
      } satisfies EnglishLevelSetting,
      updatedAt: record.completedAt,
    })
    await db.settings.delete(PLACEMENT_DRAFT_KEY)
  })
  return record
}

export function listAssessments(): Promise<EnglishAssessment[]> {
  return db.englishAssessments.orderBy('completedAt').reverse().toArray()
}
