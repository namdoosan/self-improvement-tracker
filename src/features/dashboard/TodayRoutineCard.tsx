import { ArrowRight, CalendarCheck } from 'lucide-react'
import { Link } from 'react-router'
import { Card } from '@/components/ui/card'
import { useRoutineDay } from '@/features/routine/hooks'
import { modeLabels, timeRange } from '@/features/routine/labels'
import { useToday } from '@/hooks/useToday'
import { describeSummary, nextOpenItem } from '@/services/routine/routine'

export function TodayRoutineCard() {
  const today = useToday()
  const day = useRoutineDay(today)
  const next = day ? nextOpenItem(day.items, day.logs) : undefined

  return (
    <Card className="flex flex-col gap-3 transition-shadow hover:shadow-md">
      <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
        <CalendarCheck className="size-5" aria-hidden="true" />
      </span>
      <h2 className="text-lg leading-snug">What should I do today?</h2>
      <div className="flex-1 space-y-1 text-sm">
        {!day ? (
          <p className="text-muted-foreground">Loading today’s routine…</p>
        ) : day.items.length === 0 ? (
          <p className="text-muted-foreground">
            Nothing is scheduled today in {modeLabels[day.mode]}.
          </p>
        ) : (
          <>
            <p className="text-muted-foreground">
              {modeLabels[day.mode]} · {describeSummary(day.summary)}
            </p>
            <p>
              {next ? (
                <>
                  Next: <span className="font-semibold">{next.title}</span>{' '}
                  <span className="text-muted-foreground">
                    ({timeRange(next.startTime, next.endTime)})
                  </span>
                </>
              ) : (
                'Everything for today is recorded.'
              )}
            </p>
          </>
        )}
      </div>
      <Link
        to="/routine"
        className="inline-flex items-center gap-1.5 self-start rounded-sm text-sm font-medium underline-offset-4 hover:underline"
      >
        Open today’s routine
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </Card>
  )
}
