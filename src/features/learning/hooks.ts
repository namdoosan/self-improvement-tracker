import { useLiveQuery } from 'dexie-react-hooks'
import * as lessonRepo from '@/database/repositories/lessonRepository'
import {
  getSetting,
  SETTING_KEYS,
} from '@/database/repositories/settingsRepository'
import type { LessonProgress } from '@/database/schema'
import type { LocalDateKey } from '@/lib/date'

export function useLessonProgress(lessonId: string) {
  // null distinguishes "loaded, no progress" from undefined "still loading".
  return useLiveQuery(
    async () => (await lessonRepo.getProgress(lessonId)) ?? null,
    [lessonId],
  )
}

export function useProgressMap() {
  return useLiveQuery(async () => {
    const all = await lessonRepo.listProgress()
    return new Map<string, LessonProgress>(all.map((p) => [p.lessonId, p]))
  }, [])
}

/** `null` when no start date is set; `undefined` while loading. */
export function useCurriculumStart() {
  return useLiveQuery(
    async () =>
      (await getSetting<LocalDateKey>(SETTING_KEYS.curriculumStartDate)) ??
      null,
    [],
  )
}
