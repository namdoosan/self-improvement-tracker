import { Brain } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { countDue, nextDueDate } from '@/database/repositories/reviewRepository'
import { useToday } from '@/hooks/useToday'
import { formatLocalDate } from '@/lib/date'
import { DashboardCard } from './DashboardCard'

export function TodayReviewCard({ className }: { className?: string }) {
  const today = useToday()
  const data = useLiveQuery(
    async () => ({
      due: await countDue(today),
      next: await nextDueDate(today),
    }),
    [today],
  )

  let body: string
  if (!data) body = 'Loading…'
  else if (data.due > 0)
    body = `${data.due} ${data.due === 1 ? 'item is' : 'items are'} due for review today.`
  else if (data.next)
    body = `Nothing due today. Next review: ${formatLocalDate(data.next, { weekday: 'long', day: 'numeric', month: 'short' })}.`
  else body = 'Your review queue fills as you open lessons and take quizzes.'

  return (
    <DashboardCard
      icon={Brain}
      title="Due for review"
      link={
        data?.due
          ? { to: '/memory', label: 'Start review' }
          : { to: '/memory/assessment', label: 'Take the daily assessment' }
      }
      className={className}
    >
      {data?.due ? (
        <p className="text-[30px] leading-9 font-extrabold">
          {data.due}
          <span className="text-base font-bold text-muted-foreground">
            {' '}
            {data.due === 1 ? 'item' : 'items'} due today
          </span>
        </p>
      ) : (
        <p className="text-muted-foreground">{body}</p>
      )}
    </DashboardCard>
  )
}
