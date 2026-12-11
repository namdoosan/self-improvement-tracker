import { Library } from 'lucide-react'
import { isAuthored } from '@/content/availability'
import { curriculumDays, themeLabels } from '@/content/curriculum/days'
import { useCurriculumStart, useProgressMap } from '@/features/learning/hooks'
import { activityPath } from '@/features/learning/paths'
import { StatusBadge } from '@/features/learning/StatusBadge'
import { useToday } from '@/hooks/useToday'
import { activityStatus, journeyPosition } from '@/services/learning/curriculum'
import { DashboardCard } from './DashboardCard'

export function TodayLessonCard({ className }: { className?: string }) {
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
        <p className="text-base font-bold">{entry.topic}</p>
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
    <DashboardCard
      icon={Library}
      title="Today’s lesson"
      link={link}
      className={className}
    >
      {body}
    </DashboardCard>
  )
}
