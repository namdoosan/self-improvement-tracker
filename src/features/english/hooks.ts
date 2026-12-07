import { useLiveQuery } from 'dexie-react-hooks'
import {
  getEnglishLevel,
  listAssessments,
} from '@/database/repositories/englishRepository'

/** `undefined` while loading; `level` is null before any placement or manual choice. */
export function useEnglishState() {
  return useLiveQuery(async () => {
    const [level, assessments] = await Promise.all([
      getEnglishLevel(),
      listAssessments(),
    ])
    return { level: level ?? null, assessments }
  }, [])
}
