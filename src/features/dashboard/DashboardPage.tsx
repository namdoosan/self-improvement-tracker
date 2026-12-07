import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { getModule } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card } from '@/components/ui/card'
import { TodayLessonCard } from './TodayLessonCard'
import { TodayRoutineCard } from './TodayRoutineCard'

const memory = getModule('memory')

export function DashboardPage() {
  return (
    <>
      <PageHeader
        eyebrow="Learn something. Think about something. Remember something."
        title="Dashboard"
        description="Your daily starting point: what to do, what to learn, and what to review."
      />

      <section aria-label="Today" className="grid gap-4 md:grid-cols-3">
        <TodayRoutineCard />
        <TodayLessonCard />
        <Card className="flex flex-col gap-3">
          <memory.icon className="size-5 text-sage" aria-hidden="true" />
          <h2 className="text-lg leading-snug">What should I review?</h2>
          <p className="flex-1 text-sm text-muted-foreground">
            Items due for review will appear here after your first lessons and
            quizzes.
          </p>
          <Link
            to={memory.path}
            className="inline-flex items-center gap-1.5 self-start rounded-sm text-sm font-medium underline-offset-4 hover:underline"
          >
            Open {memory.label}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Card>
      </section>
    </>
  )
}
