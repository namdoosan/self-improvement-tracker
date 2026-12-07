import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { getModule } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card } from '@/components/ui/card'
import { TodayRoutineCard } from './TodayRoutineCard'

// The three questions the dashboard answers (PRD §1). Cards without a built
// module show an honest empty state; no sample statistics are displayed.
const upcomingQuestions = [
  {
    question: 'What should I learn today?',
    module: getModule('knowledge'),
    empty:
      'Today’s recommended lesson will appear here once the curriculum is available.',
  },
  {
    question: 'What should I review?',
    module: getModule('memory'),
    empty:
      'Items due for review will appear here after your first lessons and quizzes.',
  },
]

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
        {upcomingQuestions.map(({ question, module, empty }) => {
          const Icon = module.icon
          return (
            <Card key={module.id} className="flex flex-col gap-3">
              <Icon className="size-5 text-sage" aria-hidden="true" />
              <h2 className="text-lg leading-snug">{question}</h2>
              <p className="flex-1 text-sm text-muted-foreground">{empty}</p>
              <Link
                to={module.path}
                className="inline-flex items-center gap-1.5 self-start rounded-sm text-sm font-medium underline-offset-4 hover:underline"
              >
                Open {module.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Card>
          )
        })}
      </section>
    </>
  )
}
