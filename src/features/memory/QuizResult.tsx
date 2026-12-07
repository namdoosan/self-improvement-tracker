import { Link } from 'react-router'
import { getActivityTitle } from '@/content'
import { Card } from '@/components/ui/card'
import { activityPath } from '@/features/learning/paths'
import type { QuizScore } from '@/services/quiz/scoring'

export function QuizResult({ result }: { result: QuizScore }) {
  const percent = result.maxScore
    ? Math.round((result.score / result.maxScore) * 100)
    : 0
  const revisit = [
    ...new Set(result.results.filter((r) => !r.correct).map((r) => r.lessonId)),
  ]
    .map((id) => ({ id, title: getActivityTitle(id) }))
    .filter(
      (item): item is { id: string; title: string } => item.title !== undefined,
    )

  return (
    <Card className="space-y-4" aria-live="polite">
      <h2 className="text-xl">
        {result.score} of {result.maxScore} correct{' '}
        <span className="text-muted-foreground">({percent}%)</span>
      </h2>
      <p className="text-sm text-muted-foreground">
        Scores are feedback for learning, not a measure of ability. Questions
        you missed or marked as unsure will come back sooner in your review
        queue.
      </p>
      {revisit.length > 0 && (
        <div>
          <h3 className="mb-2 font-sans text-sm font-semibold">
            Concepts to revisit
          </h3>
          <ul className="space-y-1 text-sm">
            {revisit.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  to={activityPath(lesson.id)}
                  className="font-medium underline underline-offset-4"
                >
                  {lesson.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}
