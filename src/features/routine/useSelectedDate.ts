import { useSearchParams } from 'react-router'
import { useToday } from '@/hooks/useToday'
import { isLocalDateKey, type LocalDateKey } from '@/lib/date'

/** Selected day kept in `?date=`, so refresh and links keep the same day. Defaults to today. */
export function useSelectedDate() {
  const today = useToday()
  const [params, setParams] = useSearchParams()
  const raw = params.get('date')
  const date = isLocalDateKey(raw) ? raw : today
  const setDate = (next: LocalDateKey) =>
    setParams(next === today ? {} : { date: next }, { replace: true })
  return { date, today, setDate }
}
