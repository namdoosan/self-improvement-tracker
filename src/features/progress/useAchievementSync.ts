import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import {
  collectStats,
  unlockAchievements,
} from '@/database/repositories/progressRepository'
import { inBackground } from '@/lib/background'
import { achievedIds } from '@/services/gamification/achievements'

/**
 * Keeps achievement unlocks in step with recorded activity. Mounted once in the
 * app layout; unlocking is idempotent and never removes an earlier unlock.
 */
export function useAchievementSync() {
  const ids = useLiveQuery(
    async () => achievedIds(await collectStats()).join(','),
    [],
  )
  useEffect(() => {
    if (ids) inBackground(unlockAchievements(ids.split(',')))
  }, [ids])
}
