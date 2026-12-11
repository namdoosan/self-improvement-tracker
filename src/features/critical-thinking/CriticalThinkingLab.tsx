import { Link } from 'react-router'
import { getModule } from '@/app/navigation'
import { reasoningExercises } from '@/content'
import { reasoningRubric } from '@/content/critical-thinking/rubric'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingState } from '@/components/shared/StateMessages'
import { Card } from '@/components/ui/card'
import { formatLocalDate } from '@/lib/date'
import { rubricTotal } from '@/services/critical-thinking/rubric'
import { useResponses } from './hooks'
import { RubricOverview } from './RubricOverview'

const labModule = getModule('critical-thinking')

export function CriticalThinkingLab() {
  const responses = useResponses()
  if (!responses) return <LoadingState />

  return (
    <>
      <PageHeader
        title={labModule.label}
        description={labModule.description}
        mascot="thinking"
        back={{ to: '/learn', label: 'Learn' }}
      />
      <div className="space-y-6">
        <RubricOverview rubric={reasoningRubric} />
        <ul className="grid gap-4 md:grid-cols-2">
          {reasoningExercises.map((exercise) => {
            const attempts = responses.filter(
              (r) => r.exerciseId === exercise.id,
            )
            const latest = attempts[0]
            return (
              <li key={exercise.id}>
                <Link
                  to={`/critical-thinking/${exercise.id}`}
                  className="block h-full rounded-xl focus-visible:outline-offset-4"
                >
                  <Card className="flex h-full flex-col gap-2 transition-colors hover:bg-muted/40">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      {exercise.skill}
                    </p>
                    <h2 className="text-lg">{exercise.title}</h2>
                    <p className="flex-1 text-sm text-muted-foreground">
                      {exercise.summary}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      About {exercise.estimatedMinutes} minutes ·{' '}
                      {latest
                        ? `${attempts.length} ${attempts.length === 1 ? 'attempt' : 'attempts'}, last on ${formatLocalDate(latest.localDate, { day: 'numeric', month: 'short' })} (self-review ${rubricTotal(reasoningRubric, latest.selfScores).total}/20)`
                        : 'Not attempted yet'}
                    </p>
                  </Card>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
