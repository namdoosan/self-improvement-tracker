import { toLocalDateKey, type LocalDateKey } from '@/lib/date'
import { useNow } from './useNow'

/** Today's local date key; rolls over at local midnight (within a minute). */
export function useToday(): LocalDateKey {
  return toLocalDateKey(useNow())
}
