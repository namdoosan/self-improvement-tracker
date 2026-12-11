import { ArrowLeft, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { getExercise, getLesson } from '@/content'
import { reasoningRubric } from '@/content/critical-thinking/rubric'
import type { ReasoningExercise } from '@/content/types'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { Markdown } from '@/components/shared/Markdown'
import { PageHeader } from '@/components/shared/PageHeader'
import { ErrorMessage, LoadingState } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { inputClass } from '@/components/ui/field-props'
import * as reasoningRepo from '@/database/repositories/reasoningRepository'
import type { ReasoningResponse } from '@/database/schema'
import { activityPath } from '@/features/learning/paths'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { formatLocalDate } from '@/lib/date'
import { countWords } from '@/lib/text'
import { cn } from '@/lib/utils'
import {
  focusAreas,
  isRubricComplete,
  rubricTotal,
  type RubricScores,
} from '@/services/critical-thinking/rubric'
import { useResponses } from './hooks'

export function ExercisePage() {
  const { exerciseId = '' } = useParams()
  const exercise = getExercise(exerciseId)
  if (!exercise) return <NotFoundPage />
  return <Exercise key={exercise.id} exercise={exercise} />
}

type Step =
  | { name: 'write' }
  | { name: 'review' }
  | { name: 'done'; saved: ReasoningResponse }

function Exercise({ exercise }: { exercise: ReasoningExercise }) {
  const today = useToday()
  const responses = useResponses(exercise.id)
  const [step, setStep] = useState<Step>({ name: 'write' })
  const [text, setText] = useState<string | null>(null)
  const [scores, setScores] = useState<RubricScores>({})
  const [reflection, setReflection] = useState('')
  const { error, run } = useAction()
  const related = exercise.relatedLessonId
    ? getLesson(exercise.relatedLessonId)
    : undefined

  // Restore an unsaved draft once.
  useEffect(() => {
    void reasoningRepo
      .getReasoningDraft(exercise.id)
      .then((draft) => setText((current) => current ?? draft ?? ''))
  }, [exercise.id])

  if (text === null || !responses) return <LoadingState />
  const words = countWords(text)

  async function submitReview() {
    let saved: ReasoningResponse | undefined
    const ok = await run(async () => {
      const id = await reasoningRepo.saveResponse(
        {
          exerciseId: exercise.id,
          response: text!.trim(),
          selfScores: scores,
          reflection: reflection.trim() || undefined,
        },
        today,
      )
      saved = (await reasoningRepo.listResponses(exercise.id)).find(
        (r) => r.id === id,
      )
    })
    if (ok && saved) setStep({ name: 'done', saved })
  }

  function restart() {
    setText('')
    setScores({})
    setReflection('')
    setStep({ name: 'write' })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link
        to="/critical-thinking"
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          '-ml-3',
        )}
      >
        <ArrowLeft aria-hidden="true" /> All exercises
      </Link>
      <PageHeader
        eyebrow={exercise.skill}
        title={exercise.title}
        description={exercise.summary}
        back={{ to: '/critical-thinking', label: 'Critical Thinking Lab' }}
      />

      <section aria-labelledby="case-heading" className="space-y-4">
        <h2 id="case-heading" className="text-2xl">
          The case
        </h2>
        <Markdown source={exercise.context} />
        <p className="rounded-xl bg-muted px-5 py-4 font-medium">
          {exercise.prompt}
        </p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {exercise.guidance.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        {related && (
          <p className="text-sm">
            Related lesson:{' '}
            <Link
              to={activityPath(related.id)}
              className="font-medium underline underline-offset-4"
            >
              {related.title}
            </Link>
          </p>
        )}
      </section>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {step.name === 'write' && (
        <section aria-labelledby="write-heading" className="space-y-3">
          <h2 id="write-heading" className="text-2xl">
            Your response
          </h2>
          <label
            htmlFor="reasoning-response"
            className="block text-sm text-muted-foreground"
          >
            Write your answer. It is saved as a draft on this device as you
            type.
          </label>
          <textarea
            id="reasoning-response"
            rows={12}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              void run(() =>
                reasoningRepo.saveReasoningDraft(exercise.id, e.target.value),
              )
            }}
            className={cn(inputClass, 'py-3 leading-relaxed')}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground" aria-live="polite">
              {words} words{words < 60 ? ' · aim for at least 60' : ''}
            </span>
            <Button
              disabled={words === 0}
              onClick={() => setStep({ name: 'review' })}
            >
              Continue to self-review
            </Button>
          </div>
        </section>
      )}

      {step.name === 'review' && (
        <section aria-labelledby="review-heading" className="space-y-5">
          <h2 id="review-heading" className="text-2xl">
            Review your response
          </h2>
          <Card className="whitespace-pre-line">{text}</Card>
          <p className="text-sm text-muted-foreground">
            Score your own response on each dimension. Be honest: the lowest
            scores show where to focus next time. There is no automated grading.
          </p>
          {reasoningRubric.dimensions.map((d) => (
            <fieldset key={d.id} className="space-y-2">
              <legend className="font-semibold">
                {d.label}
                <span className="block text-sm font-normal text-muted-foreground">
                  {d.question}
                </span>
              </legend>
              <div className="grid gap-2">
                {d.descriptors.map((descriptor, i) => {
                  const value = (i + 1) as 1 | 2 | 3 | 4
                  return (
                    <label
                      key={value}
                      className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-border px-4 py-2.5 text-sm has-checked:border-primary has-checked:bg-secondary has-focus-visible:outline-2 has-focus-visible:outline-ring"
                    >
                      <input
                        type="radio"
                        name={`score-${d.id}`}
                        checked={scores[d.id] === value}
                        onChange={() =>
                          setScores((s) => ({ ...s, [d.id]: value }))
                        }
                        className="mt-0.5 size-4 accent-primary"
                      />
                      <span>
                        <span className="font-semibold tabular-nums">
                          {value}
                        </span>{' '}
                        — {descriptor}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          ))}
          <div className="space-y-1.5">
            <label
              htmlFor="reasoning-reflection"
              className="block text-sm font-medium"
            >
              What would you improve next time?{' '}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <textarea
              id="reasoning-reflection"
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              className={cn(inputClass, 'py-3')}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => setStep({ name: 'write' })}
            >
              Back to editing
            </Button>
            <Button
              disabled={!isRubricComplete(reasoningRubric, scores)}
              onClick={submitReview}
            >
              Save and show the model response
            </Button>
          </div>
        </section>
      )}

      {step.name === 'done' && (
        <section aria-labelledby="model-heading" className="space-y-5">
          <Card className="space-y-2">
            <h2 className="text-xl">
              Saved · self-review{' '}
              {rubricTotal(reasoningRubric, step.saved.selfScores).total} of 20
            </h2>
            {focusAreas(reasoningRubric, step.saved.selfScores).length > 0 && (
              <p className="text-sm">
                Focus next time on:{' '}
                <strong>
                  {focusAreas(reasoningRubric, step.saved.selfScores).join(
                    ', ',
                  )}
                </strong>
                .
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              Your own assessment, for learning. It is not a grade.
            </p>
          </Card>
          <h2 id="model-heading" className="text-2xl">
            One possible strong answer
          </h2>
          <p className="text-sm text-muted-foreground">
            Written by the Clarisca editors as an example, not as the only
            correct answer. Compare structure and reasoning rather than wording.
          </p>
          <div className="rounded-xl border-l-4 border-sage bg-secondary/60 px-5 py-4">
            <Markdown source={exercise.modelResponse} />
          </div>
          <Button variant="outline" onClick={restart}>
            Try again with a new response
          </Button>
        </section>
      )}

      <PreviousAttempts responses={responses} />
    </div>
  )
}

function PreviousAttempts({ responses }: { responses: ReasoningResponse[] }) {
  const [deleting, setDeleting] = useState<ReasoningResponse | null>(null)
  if (responses.length === 0) return null
  return (
    <section aria-labelledby="attempts-heading" className="space-y-3">
      <h2 id="attempts-heading" className="text-2xl">
        Your previous responses
      </h2>
      <ul className="space-y-2">
        {responses.map((r) => (
          <li key={r.id}>
            <details className="rounded-xl border border-border-subtle bg-card px-5 py-3">
              <summary className="cursor-pointer text-sm">
                {formatLocalDate(r.localDate, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}{' '}
                · self-review {rubricTotal(reasoningRubric, r.selfScores).total}
                /20
              </summary>
              <p className="mt-3 text-sm whitespace-pre-line">{r.response}</p>
              {r.reflection && (
                <p className="mt-2 text-sm text-muted-foreground">
                  <span className="font-medium">Reflection:</span>{' '}
                  {r.reflection}
                </p>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 -ml-3"
                onClick={() => setDeleting(r)}
              >
                <Trash2 aria-hidden="true" /> Delete this response
              </Button>
            </details>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={deleting !== null}
        title="Delete this response?"
        description="The response and its self-review will be removed from this device."
        confirmLabel="Delete response"
        onConfirm={() => reasoningRepo.deleteResponse(deleting!.id)}
        onClose={() => setDeleting(null)}
      />
    </section>
  )
}
