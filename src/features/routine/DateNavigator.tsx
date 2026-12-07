import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { addDays, formatLocalDate, type LocalDateKey } from '@/lib/date'

interface DateNavigatorProps {
  date: LocalDateKey
  today: LocalDateKey
  onChange: (date: LocalDateKey) => void
  /** Days per step: 1 for daily view, 7 for weekly view. */
  step?: number
  label?: string
}

export function DateNavigator({
  date,
  today,
  onChange,
  step = 1,
  label,
}: DateNavigatorProps) {
  const unit = step === 7 ? 'week' : 'day'
  const isCurrent = step === 7 ? false : date === today
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        aria-label={`Previous ${unit}`}
        onClick={() => onChange(addDays(date, -step))}
      >
        <ChevronLeft aria-hidden="true" />
      </Button>
      <p className="min-w-44 text-center font-medium" aria-live="polite">
        {label ?? formatLocalDate(date)}
        {isCurrent && (
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            Today
          </span>
        )}
      </p>
      <Button
        variant="outline"
        size="icon"
        aria-label={`Next ${unit}`}
        onClick={() => onChange(addDays(date, step))}
      >
        <ChevronRight aria-hidden="true" />
      </Button>
      {!isCurrent && (
        <Button variant="ghost" size="sm" onClick={() => onChange(today)}>
          {step === 7 ? 'This week' : 'Today'}
        </Button>
      )}
    </div>
  )
}
