import { Check } from 'lucide-react'
import { formatLocalDate, type LocalDateKey } from '@/lib/date'
import { cn } from '@/lib/utils'

export interface CalendarDay {
  date: LocalDateKey
  done: boolean
  /** Spoken after the date, e.g. "3 of 5 done". */
  detail: string
}

/**
 * Seven-day streak strip (§5.7). Done days show a check; today is outlined; other days stay
 * neutral, never red. Selecting a day lets the parent show its details.
 */
export function WeeklyCalendar({
  days,
  today,
  selected,
  onSelect,
  label,
}: {
  days: CalendarDay[]
  today: LocalDateKey
  selected?: LocalDateKey
  onSelect?: (date: LocalDateKey) => void
  label: string
}) {
  return (
    <ol aria-label={label} className="grid grid-cols-7 gap-1">
      {days.map((day) => {
        const isToday = day.date === today
        const future = day.date > today
        return (
          <li key={day.date} className="flex flex-col items-center gap-1.5">
            <span
              aria-hidden="true"
              className="text-[11px] font-bold text-muted-foreground"
            >
              {formatLocalDate(day.date, { weekday: 'short' })}
            </span>
            <button
              type="button"
              disabled={future || !onSelect}
              onClick={() => onSelect?.(day.date)}
              aria-pressed={onSelect ? selected === day.date : undefined}
              aria-label={`${formatLocalDate(day.date)}${isToday ? ' (today)' : ''}: ${future ? 'upcoming' : day.detail}`}
              className={cn(
                'grid size-11 place-items-center rounded-full text-[13px] font-bold transition-colors duration-150',
                day.done
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground',
                isToday && 'ring-2 ring-primary ring-offset-2 ring-offset-card',
                selected === day.date &&
                  !day.done &&
                  'bg-secondary text-secondary-foreground',
                future && 'opacity-60',
              )}
            >
              {day.done ? (
                <Check
                  className="size-[18px]"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              ) : (
                <span aria-hidden="true">
                  {formatLocalDate(day.date, { day: 'numeric' })}
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
