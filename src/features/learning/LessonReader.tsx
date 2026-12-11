import { BookOpen, Clock, Lightbulb, Target } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { findCurriculumDay, themeLabels } from '@/content/curriculum/days'
import type { Lesson } from '@/content/types'
import { Markdown } from '@/components/shared/Markdown'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingState } from '@/components/shared/StateMessages'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { bundledFlashcardsForLesson } from '@/content/flashcards'
import * as lessonRepo from '@/database/repositories/lessonRepository'
import { addNewItems } from '@/database/repositories/reviewRepository'
import { useToday } from '@/hooks/useToday'
import { inBackground } from '@/lib/background'
import { CompletionPanel } from './CompletionPanel'
import { Glossary } from './Glossary'
import { useLessonProgress } from './hooks'
import { trackLabels } from './labels'
import { PromptResponse } from './PromptResponse'
import { References } from './References'
import { SaveToVault } from '@/features/vault/SaveToVault'

export function LessonReader({ lesson }: { lesson: Lesson }) {
  const progress = useLessonProgress(lesson.id)
  const day = findCurriculumDay(lesson.id)

  const today = useToday()

  // Opening a lesson records it as in progress and adds its glossary flashcards to
  // the review queue. Both are idempotent and never reset existing progress.
  useEffect(() => {
    inBackground(lessonRepo.startLesson(lesson.id))
    inBackground(
      addNewItems(
        bundledFlashcardsForLesson(lesson.id).map((card) => ({
          itemType: 'flashcard' as const,
          itemId: card.id,
        })),
        today,
      ),
    )
  }, [lesson.id, today])

  return (
    <article className="mx-auto max-w-3xl space-y-10">
      <div>
        <PageHeader
          eyebrow={
            day
              ? `Day ${day.day} · ${themeLabels[day.theme]}`
              : trackLabels[lesson.track]
          }
          title={lesson.title}
          description={lesson.summary}
          back={
            lesson.track === 'tech'
              ? { to: '/tech', label: 'Tech Academy' }
              : { to: '/knowledge', label: 'Knowledge Academy' }
          }
        />
        <p className="-mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden="true" /> About{' '}
            {lesson.estimatedMinutes} minutes
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-4" aria-hidden="true" />{' '}
            {trackLabels[lesson.track]} · {lesson.level}
          </span>
        </p>
      </div>

      <Card className="space-y-3">
        <h2 className="flex items-center gap-2 text-xl">
          <Target className="size-5 text-sage" aria-hidden="true" /> What you
          will be able to do
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-sage">
          {lesson.objectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
      </Card>

      <Markdown source={lesson.introduction} />

      {lesson.sections.map((section) => (
        <section
          key={section.id}
          aria-labelledby={`section-${section.id}`}
          className="space-y-4"
        >
          <h2 id={`section-${section.id}`} className="text-2xl">
            {section.heading}
          </h2>
          <Markdown source={section.bodyMarkdown} />
          {section.examples?.map((example, index) => (
            <aside
              key={index}
              className="rounded-xl border-l-4 border-sage bg-secondary/60 px-5 py-4"
              aria-label="Example"
            >
              <Markdown source={example} />
            </aside>
          ))}
        </section>
      ))}

      {lesson.practicalTask && (
        <section aria-labelledby="task-heading" className="space-y-4">
          <h2 id="task-heading" className="text-2xl">
            Practical task
          </h2>
          <Markdown source={lesson.practicalTask.task} />
          <details className="rounded-xl border border-border-subtle bg-card px-5 py-4">
            <summary className="cursor-pointer font-medium">
              Expected outcome (open after you try)
            </summary>
            <div className="mt-4">
              <Markdown source={lesson.practicalTask.expectedOutcome} />
            </div>
          </details>
        </section>
      )}

      {lesson.caseStudy && (
        <section aria-labelledby="case-heading" className="space-y-4">
          <h2 id="case-heading" className="text-2xl">
            Case study: {lesson.caseStudy.title}
          </h2>
          <Markdown source={lesson.caseStudy.context} />
          <p className="rounded-xl bg-muted px-5 py-4 font-medium">
            {lesson.caseStudy.prompt}
          </p>
        </section>
      )}

      {lesson.criticalThinkingPrompt && (
        <section aria-labelledby="prompt-heading" className="space-y-4">
          <h2 id="prompt-heading" className="flex items-center gap-2 text-2xl">
            <Lightbulb className="size-5 text-sage" aria-hidden="true" /> Think
            it through
          </h2>
          <p>{lesson.criticalThinkingPrompt.prompt}</p>
          {lesson.criticalThinkingPrompt.guidance && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {lesson.criticalThinkingPrompt.guidance.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          )}
          {progress === undefined ? (
            <LoadingState />
          ) : (
            <PromptResponse
              activityId={lesson.id}
              label="Your response (private, saved on this device)"
              saved={progress?.promptResponse}
            />
          )}
        </section>
      )}

      <section aria-labelledby="takeaways-heading" className="space-y-3">
        <h2 id="takeaways-heading" className="text-2xl">
          Key takeaways
        </h2>
        <ul className="space-y-2">
          {lesson.keyTakeaways.map((takeaway) => (
            <li
              key={takeaway}
              className="rounded-lg border border-border-subtle bg-card px-4 py-3"
            >
              {takeaway}
            </li>
          ))}
        </ul>
        <SaveToVault lessonId={lesson.id} lessonTitle={lesson.title} />
      </section>

      {lesson.glossary?.length ? <Glossary terms={lesson.glossary} /> : null}

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl">Check your understanding</h2>
          <p className="text-sm text-muted-foreground">
            {lesson.quizIds.length} questions with explanations after you
            submit.
          </p>
        </div>
        <Link
          to={`/memory/quiz/${lesson.id}`}
          className={buttonVariants({ variant: 'outline' })}
        >
          Take the lesson quiz
        </Link>
      </Card>

      <References references={lesson.references} />

      {progress === undefined ? (
        <LoadingState />
      ) : (
        <CompletionPanel activityId={lesson.id} progress={progress} />
      )}
    </article>
  )
}
