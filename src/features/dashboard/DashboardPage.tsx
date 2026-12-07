import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { getModule } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card } from '@/components/ui/card'

// The three questions the dashboard answers (PRD §1). Each shows an honest empty
// state until its module records real data; no sample statistics are displayed.
const dailyQuestions = [
  {
    question: 'What should I do today?',
    module: getModule('routine'),
    empty:
      'Your schedule for today will appear here once your routine is set up.',
  },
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
        {dailyQuestions.map(({ question, module, empty }) => {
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

      <Card className="mt-6 border-dashed bg-transparent shadow-none">
        <h2 className="text-lg">No progress recorded yet</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Progress summaries appear only after you record real activity. Nothing
          on this page is sample data.
        </p>
      </Card>
    </>
  )
}
