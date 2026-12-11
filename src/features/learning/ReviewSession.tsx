import { useEffect, useState } from 'react'
import { curriculumDays } from '@/content/curriculum/days'
import { getLesson } from '@/content'
import type { ReviewActivity } from '@/content/types'
import { PageHeader } from '@/components/shared/PageHeader'
import { ErrorMessage, LoadingState } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { inputClass } from '@/components/ui/field-props'
import * as lessonRepo from '@/database/repositories/lessonRepository'
import type { LessonProgress, RecallRating } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { inBackground } from '@/lib/background'
import { useToday } from '@/hooks/useToday'
import { cn } from '@/lib/utils'
import { CompletionPanel } from './CompletionPanel'
import { useLessonProgress } from './hooks'
import { recallOptions } from './labels'
import { PromptResponse } from './PromptResponse'

export function ReviewSession({ review }: { review: ReviewActivity }) {
  const progress = useLessonProgress(review.id)
  const covered = review.coversDays.map((day) => {
    const entry = curriculumDays[day - 1]
    return { day, lesson: getLesson(entry.activityId)! }
  })

  useEffect(() => {
    inBackground(lessonRepo.startLesson(review.id))
  }, [review.id])

  if (progress === undefined) return <LoadingState />
  const rated = covered.filter(
    ({ lesson }) => progress?.recallRatings?.[lesson.id],
  ).length

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        eyebrow="Weekly Review & Reflection"
        title={review.title}
        description={review.summary}
        back={{ to: '/knowledge', label: 'Knowledge Academy' }}
      />
      <Card className="space-y-2">
        <h2 className="text-xl">How this works</h2>
        <ol className="list-decimal space-y-1.5 pl-5">
          {review.instructions.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Card>

      <ol className="space-y-4">
        {covered.map(({ day, lesson }) => (
          <li key={lesson.id}>
            <RecallItem
              reviewId={review.id}
              day={day}
              lessonId={lesson.id}
              title={lesson.title}
              takeaways={lesson.keyTakeaways}
              progress={progress}
            />
          </li>
        ))}
      </ol>

      <section aria-labelledby="reflection-heading" className="space-y-3">
        <h2 id="reflection-heading" className="text-2xl">
          Reflection
        </h2>
        <ul className="list-disc space-y-1 pl-5">
          {review.reflectionPrompts.map((prompt) => (
            <li key={prompt}>{prompt}</li>
          ))}
        </ul>
        <PromptResponse
          activityId={review.id}
          label="Your reflection (private, saved on this device)"
          saved={progress?.promptResponse}
        />
      </section>

      <CompletionPanel
        activityId={review.id}
        progress={progress}
        askConfidence={false}
        canComplete={rated === covered.length}
        completeHint={`Rate your recall for every lesson first (${rated} of ${covered.length} rated).`}
      />
    </article>
  )
}

interface RecallItemProps {
  reviewId: string
  day: number
  lessonId: string
  title: string
  takeaways: string[]
  progress: LessonProgress | null
}

function RecallItem({
  reviewId,
  day,
  lessonId,
  title,
  takeaways,
  progress,
}: RecallItemProps) {
  const savedNote = progress?.recallNotes?.[lessonId] ?? ''
  const rating = progress?.recallRatings?.[lessonId]
  const [note, setNote] = useState(savedNote)
  const [revealed, setRevealed] = useState(Boolean(rating))
  const { error, run } = useAction()
  const today = useToday()
  const noteId = `recall-${lessonId}`

  async function reveal() {
    if (note !== savedNote)
      await run(() => lessonRepo.saveRecall(reviewId, lessonId, { note }))
    setRevealed(true)
  }

  return (
    <Card className="space-y-4">
      <h3 className="text-lg">
        <span className="text-muted-foreground">Day {day}:</span> {title}
      </h3>
      <div className="space-y-1.5">
        <label htmlFor={noteId} className="block text-sm font-medium">
          What do you remember? Write before checking.
        </label>
        <textarea
          id={noteId}
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() =>
            note !== savedNote &&
            run(() => lessonRepo.saveRecall(reviewId, lessonId, { note }))
          }
          className={cn(inputClass, 'py-3')}
        />
      </div>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!revealed ? (
        <Button variant="outline" onClick={reveal}>
          Check against key takeaways
        </Button>
      ) : (
        <>
          <div>
            <p className="mb-2 text-sm font-medium">Key takeaways</p>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {takeaways.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              How well did you recall this?
            </legend>
            <div className="flex flex-wrap gap-2">
              {recallOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex h-10 cursor-pointer items-center rounded-md border border-border px-3 text-sm has-checked:border-primary has-checked:bg-secondary has-checked:font-semibold has-checked:text-secondary-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    className="sr-only"
                    name={`rating-${lessonId}`}
                    checked={rating === option.value}
                    onChange={() =>
                      run(() =>
                        lessonRepo.saveRecall(
                          reviewId,
                          lessonId,
                          {
                            rating: option.value as RecallRating,
                          },
                          today,
                        ),
                      )
                    }
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}
    </Card>
  )
}
