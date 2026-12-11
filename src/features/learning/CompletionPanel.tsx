import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ErrorMessage } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import * as lessonRepo from '@/database/repositories/lessonRepository'
import type { Confidence, LessonProgress } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { confidenceOptions } from './labels'
import { nextActivity } from './paths'

interface CompletionPanelProps {
  activityId: string
  progress: LessonProgress | null
  /** Review sessions rate recall per lesson instead of overall confidence. */
  askConfidence?: boolean
  canComplete?: boolean
  completeHint?: string
}

export function CompletionPanel({
  activityId,
  progress,
  askConfidence = true,
  canComplete = true,
  completeHint,
}: CompletionPanelProps) {
  const [confidence, setConfidence] = useState<Confidence | undefined>(
    progress?.confidence,
  )
  const { error, run } = useAction()
  const today = useToday()
  const completed = progress?.status === 'completed'
  const next = nextActivity(activityId)

  return (
    <Card className="space-y-5">
      <h2 className="text-xl">
        {completed ? 'Completed' : 'Finish this activity'}
      </h2>
      {completed && progress?.completedAt && (
        <p className="flex items-center gap-2 text-sm">
          <CheckCircle2 className="size-4 text-sage" aria-hidden="true" />
          Completed on{' '}
          {new Date(progress.completedAt).toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
          .
        </p>
      )}

      {askConfidence && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">
            How confident do you feel about this material?
          </legend>
          <div className="flex flex-wrap gap-2">
            {confidenceOptions.map((option) => (
              <label
                key={option.value}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-md border border-border px-3 text-sm has-checked:border-primary has-checked:bg-secondary has-checked:font-semibold has-checked:text-secondary-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring"
              >
                <input
                  type="radio"
                  name={`confidence-${activityId}`}
                  className="sr-only"
                  checked={confidence === option.value}
                  onChange={() => setConfidence(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Used to decide how soon this material comes back for review. It is
            not a score.
          </p>
        </fieldset>
      )}

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {completeHint && !canComplete && (
        <p className="text-sm text-muted-foreground">{completeHint}</p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          disabled={!canComplete}
          onClick={() =>
            run(() =>
              lessonRepo.completeLesson(activityId, confidence, today, {
                scheduleRecall: askConfidence,
              }),
            )
          }
        >
          {completed ? 'Update' : 'Mark as complete'}
        </Button>
        {next &&
          (next.authored ? (
            <Link
              to={next.path}
              className={buttonVariants({ variant: 'outline' })}
            >
              Next: {next.label.split(':')[0]}
              <ArrowRight aria-hidden="true" />
            </Link>
          ) : (
            <p className="text-sm text-muted-foreground">
              Next: {next.label} <span className="font-medium">(planned)</span>
            </p>
          ))}
      </div>
    </Card>
  )
}
