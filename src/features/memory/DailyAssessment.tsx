import { Link } from 'react-router'
import { EmptyState } from '@/components/shared/StateMessages'
import { buttonVariants } from '@/components/ui/button-variants'
import { useToday } from '@/hooks/useToday'
import { buildDailyQuestionIds } from './buildDaily'
import { QuizRunner } from './QuizRunner'

export function DailyAssessment() {
  const today = useToday()
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-muted-foreground">
        Up to 10 questions from lessons you have opened, mixing due reviews with
        new questions. Explanations and correct answers appear after you submit.
      </p>
      <QuizRunner
        quizId="daily"
        kind="daily"
        expiresDaily
        buildQuestionIds={() => buildDailyQuestionIds(today)}
        empty={
          <EmptyState
            title="No questions available yet"
            action={
              <Link
                to="/knowledge"
                className={buttonVariants({ variant: 'outline' })}
              >
                Open the Knowledge Academy
              </Link>
            }
          >
            Questions come from lessons you have opened. Start a lesson and come
            back.
          </EmptyState>
        }
      />
    </div>
  )
}
