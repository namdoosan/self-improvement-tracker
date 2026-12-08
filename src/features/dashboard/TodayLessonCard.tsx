import { ArrowRight, Library } from 'lucide-react'
import { Link } from 'react-router'
import { isAuthored } from '@/content/availability'
import { curriculumDays, themeLabels } from '@/content/curriculum/days'
import { Card } from '@/components/ui/card'
import { useCurriculumStart, useProgressMap } from '@/features/learning/hooks'
import { activityPath } from '@/features/learning/paths'
import { StatusBadge } from '@/features/learning/StatusBadge'
import { useToday } from '@/hooks/useToday'
import { activityStatus, journeyPosition } from '@/services/learning/curriculum'

const linkClass =
  'inline-flex items-center gap-1.5 self-start rounded-sm text-sm font-medium underline-offset-4 hover:underline'

export function TodayLessonCard() {
  const today = useToday()
  const start = useCurriculumStart()
  const progress = useProgressMap()
  const loading = start === undefined || !progress
  const position = loading
    ? undefined
    : journeyPosition(start ?? undefined, today)
  const entry =
    position?.state === 'active' ? curriculumDays[position.day - 1] : undefined

  let body: React.ReactNode
  let link = { to: '/knowledge', label: 'Open Knowledge Academy' }
  if (loading || !position)
    body = <p className="text-muted-foreground">Loading…</p>
  else if (position.state === 'not-started')
    body = (
      <p className="text-muted-foreground">
        Choose a start date to begin the 90-day journey.
      </p>
    )
  else if (position.state === 'upcoming')
    body = (
      <p className="text-muted-foreground">
        Your journey starts in {position.daysUntil}{' '}
        {position.daysUntil === 1 ? 'day' : 'days'}.
      </p>
    )
  else if (position.state === 'finished')
    body = (
      <p className="text-muted-foreground">
        You have reached the end of the 90-day map. Lessons stay open for
        review.
      </p>
    )
  else if (entry) {
    const authored = isAuthored(entry.activityId)
    body = (
      <>
        <p className="text-muted-foreground">
          Day {entry.day} · {themeLabels[entry.theme]}
        </p>
        <p className="font-semibold">{entry.topic}</p>
        <StatusBadge
          status={activityStatus(authored, progress!.get(entry.activityId))}
        />
      </>
    )
    if (authored)
      link = {
        to: activityPath(entry.activityId),
        label: `Open Day ${entry.day}`,
      }
  }

  return (
    <Card className="flex flex-col gap-3 transition-shadow hover:shadow-md">
      <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
        <Library className="size-5" aria-hidden="true" />
      </span>
      <h2 className="text-lg leading-snug">What should I learn today?</h2>
      <div className="flex-1 space-y-1 text-sm">{body}</div>
      <Link to={link.to} className={linkClass}>
        {link.label}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </Card>
  )
}
