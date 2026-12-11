import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { getModule } from '@/app/navigation'
import { isAuthored } from '@/content/availability'
import {
  curriculumDays,
  phaseLabels,
  themeLabels,
} from '@/content/curriculum/days'
import type { CurriculumPhase } from '@/content/types'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingState } from '@/components/shared/StateMessages'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { useToday } from '@/hooks/useToday'
import { formatLocalDate, type LocalDateKey } from '@/lib/date'
import { cn } from '@/lib/utils'
import {
  activityStatus,
  dateForDay,
  journeyPosition,
} from '@/services/learning/curriculum'
import { useCurriculumStart, useProgressMap } from './hooks'
import { JourneyStart } from './JourneyStart'
import { activityPath } from './paths'
import { StatusBadge } from './StatusBadge'

const knowledgeModule = getModule('knowledge')
const PHASES: CurriculumPhase[] = ['foundation', 'expansion', 'application']

export function KnowledgeAcademyPage() {
  const today = useToday()
  const start = useCurriculumStart()
  const progress = useProgressMap()

  if (start === undefined || !progress) return <LoadingState />

  const position = journeyPosition(start ?? undefined, today)
  const currentDay = position.state === 'active' ? position.day : undefined
  const todayEntry = currentDay ? curriculumDays[currentDay - 1] : undefined
  const statusOf = (id: string) =>
    activityStatus(isAuthored(id), progress.get(id))
  const openPhase = todayEntry?.phase ?? 'foundation'

  return (
    <>
      <PageHeader
        title={knowledgeModule.label}
        description={knowledgeModule.description}
        mascot="thinking"
        back={{ to: '/learn', label: 'Learn' }}
      />

      <Card className="mb-8 space-y-4">
        {position.state === 'not-started' && (
          <>
            <h2 className="text-xl">Start your 90-day journey</h2>
            <p className="text-sm text-muted-foreground">
              Choose the date for Day 1. Each evening has a theme on a weekly
              rotation; if you miss a day, nothing is lost, and you can open any
              available lesson at any time.
            </p>
            <JourneyStart current={null} today={today} submitLabel="Start" />
          </>
        )}
        {position.state === 'upcoming' && (
          <p>
            Your journey starts on <strong>{formatLocalDate(start!)}</strong>,
            in {position.daysUntil} {position.daysUntil === 1 ? 'day' : 'days'}.
            You can already open Day 1 below.
          </p>
        )}
        {position.state === 'finished' && (
          <p>
            You have reached the end of the 90-day map. Every lesson stays
            available for review.
          </p>
        )}
        {todayEntry && (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">
                Today · Day {todayEntry.day} of 90 ·{' '}
                {themeLabels[todayEntry.theme]}
              </p>
              <h2 className="text-xl">{todayEntry.topic}</h2>
              <StatusBadge status={statusOf(todayEntry.activityId)} />
            </div>
            {isAuthored(todayEntry.activityId) ? (
              <Link
                to={activityPath(todayEntry.activityId)}
                className={buttonVariants()}
              >
                Open today’s{' '}
                {todayEntry.kind === 'review' ? 'review' : 'lesson'}
                <ArrowRight aria-hidden="true" />
              </Link>
            ) : (
              <p className="max-w-xs text-sm text-muted-foreground">
                Today’s topic is planned but not written yet. Pick any available
                lesson from the map instead.
              </p>
            )}
          </div>
        )}
        {position.state !== 'not-started' && (
          <details className="text-sm">
            <summary className="cursor-pointer text-muted-foreground">
              Change start date
            </summary>
            <div className="mt-3">
              <JourneyStart
                current={start}
                today={today}
                submitLabel="Save start date"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Your lesson progress is kept when you change the date.
              </p>
            </div>
          </details>
        )}
      </Card>

      <section aria-labelledby="map-heading" className="space-y-4">
        <h2 id="map-heading" className="text-2xl">
          The 90-day map
        </h2>
        <p className="text-sm text-muted-foreground">
          Planned days are part of the map but not written yet. They are never
          shown as finished lessons.
        </p>
        {PHASES.map((phase) => (
          <details
            key={phase}
            open={phase === openPhase}
            className="group rounded-xl border border-border-subtle bg-card"
          >
            <summary className="cursor-pointer list-none rounded-xl px-5 py-4 hover:bg-muted/60">
              <span className="text-lg font-bold">
                {phaseLabels[phase].title}
                <span className="ml-2 font-sans text-sm text-muted-foreground">
                  {phaseLabels[phase].days}
                </span>
              </span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {phaseLabels[phase].description}
              </span>
            </summary>
            <ol className="divide-y divide-border-subtle border-t border-border-subtle">
              {curriculumDays
                .filter((d) => d.phase === phase)
                .map((d) => (
                  <DayRow
                    key={d.day}
                    day={d.day}
                    theme={themeLabels[d.theme]}
                    topic={d.topic}
                    date={start ? dateForDay(start, d.day) : undefined}
                    isToday={d.day === currentDay}
                    status={statusOf(d.activityId)}
                    path={
                      isAuthored(d.activityId)
                        ? activityPath(d.activityId)
                        : undefined
                    }
                  />
                ))}
            </ol>
          </details>
        ))}
      </section>
    </>
  )
}

interface DayRowProps {
  day: number
  theme: string
  topic: string
  date?: LocalDateKey
  isToday: boolean
  status: ReturnType<typeof activityStatus>
  path?: string
}

function DayRow({
  day,
  theme,
  topic,
  date,
  isToday,
  status,
  path,
}: DayRowProps) {
  const body = (
    <>
      <span className="w-16 shrink-0 text-sm font-semibold tabular-nums">
        Day {day}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted-foreground">
          {theme}
          {date &&
            ` · ${formatLocalDate(date, { weekday: 'short', day: 'numeric', month: 'short' })}`}
          {isToday && (
            <span className="font-semibold text-foreground"> · Today</span>
          )}
        </span>
        <span
          className={cn(
            'block text-sm',
            status === 'planned' && 'text-muted-foreground',
          )}
        >
          {topic}
        </span>
      </span>
      <StatusBadge status={status} />
    </>
  )
  const className = cn(
    'flex items-center gap-3 px-5 py-3',
    isToday && 'bg-secondary',
  )
  return (
    <li>
      {path ? (
        <Link
          to={path}
          className={cn(className, 'transition-colors hover:bg-muted/60')}
        >
          {body}
        </Link>
      ) : (
        <div className={className}>{body}</div>
      )}
    </li>
  )
}
