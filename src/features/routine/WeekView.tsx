import { Check, Clock, Minus } from 'lucide-react'
import { Link } from 'react-router'
import { LoadingState } from '@/components/shared/StateMessages'
import { Card } from '@/components/ui/card'
import { formatLocalDate, weekDates } from '@/lib/date'
import { cn } from '@/lib/utils'
import { describeSummary, summarizeDay } from '@/services/routine/routine'
import { DateNavigator } from './DateNavigator'
import { useRoutineWeek } from './hooks'
import { modeLabels } from './labels'
import { useSelectedDate } from './useSelectedDate'

export function WeekView() {
  const { date, today, setDate } = useSelectedDate()
  const dates = weekDates(date)
  const week = useRoutineWeek(dates)
  const rangeLabel = `${formatLocalDate(dates[0], { day: 'numeric', month: 'short' })} – ${formatLocalDate(dates[6], { day: 'numeric', month: 'short', year: 'numeric' })}`

  const totals = week
    ? summarizeDay(
        week.flatMap((d) =>
          d.items.map((item) => ({ ...item, id: `${d.date}:${item.id}` })),
        ),
        week.flatMap((d) =>
          d.logs.map((log) => ({
            ...log,
            routineId: `${d.date}:${log.routineId}`,
          })),
        ),
      )
    : null

  return (
    <div className="space-y-6">
      <DateNavigator
        date={date}
        today={today}
        onChange={setDate}
        step={7}
        label={rangeLabel}
      />

      {!week || !totals ? (
        <LoadingState />
      ) : (
        <>
          <p className="text-sm">
            <span className="font-medium">
              This week: {describeSummary(totals)}
            </span>
            {totals.completionRate !== null && (
              <span className="text-muted-foreground">
                {' '}
                ({Math.round(totals.completionRate * 100)}%)
              </span>
            )}
          </p>
          <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {week.map((day) => (
              <li key={day.date}>
                <Card
                  className={cn(
                    'h-full p-4 md:p-5',
                    day.date === today && 'border-sage',
                  )}
                >
                  <div className="mb-2 flex items-baseline justify-between gap-2">
                    <h3 className="font-sans text-base font-semibold">
                      <Link
                        to={`/routine?date=${day.date}`}
                        className="underline-offset-4 hover:underline"
                        aria-label={`Open ${formatLocalDate(day.date)}`}
                      >
                        {formatLocalDate(day.date, {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'short',
                        })}
                      </Link>
                    </h3>
                    {day.date === today && (
                      <span className="text-xs font-medium text-muted-foreground">
                        Today
                      </span>
                    )}
                  </div>
                  <p className="mb-3 text-xs text-muted-foreground">
                    {modeLabels[day.mode]} ·{' '}
                    {day.items.length
                      ? describeSummary(day.summary)
                      : 'Nothing scheduled'}
                  </p>
                  <ul className="space-y-1.5 text-sm">
                    {day.items.map((item) => {
                      const status = day.logs.find(
                        (log) => log.routineId === item.id,
                      )?.status
                      return (
                        <li key={item.id} className="flex items-center gap-2">
                          <span
                            className="grid size-4 shrink-0 place-items-center"
                            aria-hidden="true"
                          >
                            {status === 'completed' && (
                              <Check className="size-4 text-sage" />
                            )}
                            {status === 'skipped' && (
                              <Minus className="size-4 text-muted-foreground" />
                            )}
                            {status === 'rescheduled' && (
                              <Clock className="size-3.5 text-muted-foreground" />
                            )}
                            {!status && (
                              <span className="size-2 rounded-full border border-muted-foreground" />
                            )}
                          </span>
                          <span
                            className={cn(
                              'truncate',
                              status === 'skipped' && 'text-muted-foreground',
                            )}
                          >
                            {item.startTime && (
                              <span className="text-muted-foreground tabular-nums">
                                {item.startTime}{' '}
                              </span>
                            )}
                            {item.title}
                          </span>
                          <span className="sr-only">
                            {status ? `, ${status}` : ', not recorded'}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </Card>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
