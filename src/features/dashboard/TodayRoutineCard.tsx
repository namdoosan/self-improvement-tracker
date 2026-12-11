import { CalendarCheck, Check, CircleDashed, Minus } from 'lucide-react'
import { useRoutineDay } from '@/features/routine/hooks'
import { modeLabels, statusLabels, timeRange } from '@/features/routine/labels'
import { useToday } from '@/hooks/useToday'
import { cn } from '@/lib/utils'
import { describeSummary } from '@/services/routine/routine'
import { DashboardCard } from './DashboardCard'

const PREVIEW = 4

export function TodayRoutineCard({ className }: { className?: string }) {
  const today = useToday()
  const day = useRoutineDay(today)
  const statusOf = (id: string) =>
    day?.logs.find((log) => log.routineId === id)?.status
  // Open items first, so the preview shows what is next.
  const preview = day
    ? [...day.items]
        .sort(
          (a, b) =>
            Number(Boolean(statusOf(a.id))) - Number(Boolean(statusOf(b.id))),
        )
        .slice(0, PREVIEW)
    : []

  return (
    <DashboardCard
      icon={CalendarCheck}
      title="Today’s routine"
      link={{ to: '/routine', label: 'Open today’s routine' }}
      className={className}
    >
      {!day ? (
        <p className="text-muted-foreground">Loading today’s routine…</p>
      ) : day.items.length === 0 ? (
        <p className="text-muted-foreground">
          Nothing is scheduled today in {modeLabels[day.mode]}.
        </p>
      ) : (
        <>
          <p className="font-semibold text-muted-foreground">
            {modeLabels[day.mode]} · {describeSummary(day.summary)}
          </p>
          <ul className="divide-y divide-border-subtle">
            {preview.map((item) => {
              const status = statusOf(item.id)
              const Icon =
                status === 'completed'
                  ? Check
                  : status === 'skipped'
                    ? Minus
                    : CircleDashed
              return (
                <li
                  key={item.id}
                  className="flex min-h-11 items-center gap-3 py-1.5"
                >
                  <Icon
                    className={cn(
                      'size-5 shrink-0',
                      status === 'completed'
                        ? 'text-sage'
                        : 'text-muted-foreground',
                    )}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'block truncate font-bold',
                        status === 'completed' && 'text-muted-foreground',
                      )}
                    >
                      {item.title}
                    </span>
                    <span className="block text-[13px] text-muted-foreground">
                      {timeRange(item.startTime, item.endTime)}
                      {status && ` · ${statusLabels[status]}`}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
          {day.items.length > PREVIEW && (
            <p className="text-[13px] text-muted-foreground">
              And {day.items.length - PREVIEW} more.
            </p>
          )}
        </>
      )}
    </DashboardCard>
  )
}
