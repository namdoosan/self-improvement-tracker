import { ArrowRight, Brain } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { Card } from '@/components/ui/card'
import { countDue, nextDueDate } from '@/database/repositories/reviewRepository'
import { useToday } from '@/hooks/useToday'
import { formatLocalDate } from '@/lib/date'

export function TodayReviewCard() {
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
    <Card className="flex flex-col gap-3 transition-shadow hover:shadow-md">
      <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
        <Brain className="size-5" aria-hidden="true" />
      </span>
      <h2 className="text-lg leading-snug">What should I review?</h2>
      <p
        className={`flex-1 text-sm ${data?.due ? 'font-semibold' : 'text-muted-foreground'}`}
      >
        {body}
      </p>
      <Link
        to={data?.due ? '/memory' : '/memory/assessment'}
        className="inline-flex items-center gap-1.5 self-start rounded-sm text-sm font-medium underline-offset-4 hover:underline"
      >
        {data?.due ? 'Start review' : 'Take the daily assessment'}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </Card>
  )
}
