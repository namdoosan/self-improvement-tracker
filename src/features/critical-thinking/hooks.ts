import { useLiveQuery } from 'dexie-react-hooks'
import { listResponses } from '@/database/repositories/reasoningRepository'

export function useResponses(exerciseId?: string) {
  return useLiveQuery(() => listResponses(exerciseId), [exerciseId])
}
