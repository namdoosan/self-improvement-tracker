import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  addDays,
  formatLocalDate,
  monthOf,
  shiftMonth,
  startOfWeek,
  WEEKDAYS_MONDAY_FIRST,
  weekdayShortName,
  type LocalDateKey,
} from '@/lib/date'
import { cn } from '@/lib/utils'

export interface DayAppearance {
  /** Accessible status text, e.g. "period (logged)". */
  label: string
  className: string
  /** Small visible mark so status never depends on colour alone. */
  mark?: ReactNode
}

/**
 * Month grid (§5.8) as a table, Monday first, 44px cells. `appearance` decorates each day;
 * the parent renders the legend beneath it.
 */
export function MonthlyCalendar({
  month,
  onMonthChange,
  today,
  onSelect,
  appearance,
}: {
  month: string
  onMonthChange: (month: string) => void
  today: LocalDateKey
  onSelect?: (date: LocalDateKey) => void
  appearance: (date: LocalDateKey) => DayAppearance | null
}) {
  const first = `${month}-01`
  const gridStart = startOfWeek(first)
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
  // Drop a trailing week that lies entirely in the next month.
  const visible = monthOf(days[35]) === month ? days : days.slice(0, 35)
  const weeks = Array.from({ length: visible.length / 7 }, (_, w) =>
    visible.slice(w * 7, w * 7 + 7),
  )
  const title = formatLocalDate(first, { month: 'long', year: 'numeric' })

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous month"
          onClick={() => onMonthChange(shiftMonth(month, -1))}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <h3 aria-live="polite" className="text-base font-extrabold">
          {title}
        </h3>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next month"
          onClick={() => onMonthChange(shiftMonth(month, 1))}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
      <table className="w-full table-fixed text-center">
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr>
            {WEEKDAYS_MONDAY_FIRST.map((d) => (
              <th
                key={d}
                scope="col"
                className="pb-1 text-[11px] font-bold text-muted-foreground"
              >
                {weekdayShortName(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((date) => {
                const look = appearance(date)
                const isToday = date === today
                const name = `${formatLocalDate(date)}${isToday ? ', today' : ''}${look ? `, ${look.label}` : ''}`
                const cell = cn(
                  'relative mx-auto grid size-10 place-items-center rounded-full text-[13px] font-bold',
                  look?.className,
                  monthOf(date) !== month && 'opacity-45',
                  isToday && 'ring-2 ring-foreground',
                )
                const content = (
                  <>
                    <span aria-hidden="true">
                      {formatLocalDate(date, { day: 'numeric' })}
                    </span>
                    {look?.mark && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-0.5 leading-none"
                      >
                        {look.mark}
                      </span>
                    )}
                  </>
                )
                return (
                  <td key={date} className="py-0.5">
                    {onSelect ? (
                      <button
                        type="button"
                        aria-label={name}
                        onClick={() => onSelect(date)}
                        className={cn(cell, 'size-11')}
                      >
                        {content}
                      </button>
                    ) : (
                      <span className={cell}>
                        {content}
                        <span className="sr-only">{name}</span>
                      </span>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
