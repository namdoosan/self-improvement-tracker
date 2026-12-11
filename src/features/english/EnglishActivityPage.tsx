import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { getEnglishActivity } from '@/content'
import { bundledFlashcardsForLesson } from '@/content/flashcards'
import type { EnglishActivity } from '@/content/types'
import { Markdown } from '@/components/shared/Markdown'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState, LoadingState } from '@/components/shared/StateMessages'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import * as lessonRepo from '@/database/repositories/lessonRepository'
import { addNewItems } from '@/database/repositories/reviewRepository'
import { CompletionPanel } from '@/features/learning/CompletionPanel'
import { Glossary } from '@/features/learning/Glossary'
import { useLessonProgress } from '@/features/learning/hooks'
import { PromptResponse } from '@/features/learning/PromptResponse'
import { QuizRunner } from '@/features/memory/QuizRunner'
import { useToday } from '@/hooks/useToday'
import { inBackground } from '@/lib/background'
import { cn } from '@/lib/utils'
import { Checklist } from './Checklist'
import { skillLabels } from './labels'
import { SpeakingTimer } from './SpeakingTimer'

export function EnglishActivityPage() {
  const { activityId = '' } = useParams()
  const activity = getEnglishActivity(activityId)
  if (!activity) return <NotFoundPage />
  return <Activity key={activity.id} activity={activity} />
}

function Activity({ activity }: { activity: EnglishActivity }) {
  const today = useToday()
  const progress = useLessonProgress(activity.id)

  // Opening an activity records it as in progress (its questions join the daily
  // assessment) and queues any vocabulary cards. Both are idempotent.
  useEffect(() => {
    inBackground(lessonRepo.startLesson(activity.id))
    inBackground(
      addNewItems(
        bundledFlashcardsForLesson(activity.id).map((card) => ({
          itemType: 'flashcard' as const,
          itemId: card.id,
        })),
        today,
      ),
    )
  }, [activity.id, today])

  if (progress === undefined) return <LoadingState />

  const quiz =
    'quizIds' in activity ? (
      <section aria-labelledby="practice-heading" className="space-y-4">
        <h2 id="practice-heading" className="text-2xl">
          Practice questions
        </h2>
        <QuizRunner
          quizId={`english:${activity.id}`}
          kind="lesson"
          lessonId={activity.id}
          buildQuestionIds={async () => activity.quizIds}
          empty={<EmptyState title="No questions for this activity" />}
        />
      </section>
    ) : null

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <Link
        to="/english"
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          '-ml-3',
        )}
      >
        <ArrowLeft aria-hidden="true" /> English Lab
      </Link>
      <PageHeader
        eyebrow={`${skillLabels[activity.skill]} · ${activity.level} · about ${activity.estimatedMinutes} min`}
        title={activity.title}
        description={activity.summary}
        back={{ to: '/english', label: 'English Lab' }}
      />

      {activity.skill === 'grammar' && (
        <>
          <Markdown source={activity.explanation} />
          {quiz}
        </>
      )}

      {activity.skill === 'vocabulary' && (
        <>
          <p className="text-sm text-muted-foreground">
            These words have been added to your flashcard reviews.
          </p>
          <dl className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-card">
            {activity.items.map((item) => (
              <div key={item.term} className="space-y-1 px-4 py-3">
                <dt className="font-semibold">{item.term}</dt>
                <dd className="text-sm">{item.definition}</dd>
                <dd className="text-sm italic">“{item.example}”</dd>
                {item.indonesianNote && (
                  <dd className="text-sm text-muted-foreground">
                    <span className="font-medium not-italic">ID: </span>
                    <span lang="id">{item.indonesianNote}</span>
                  </dd>
                )}
              </div>
            ))}
          </dl>
          {quiz}
        </>
      )}

      {activity.skill === 'reading' && (
        <>
          <Card className="space-y-3">
            <h2 className="text-xl">{activity.passageTitle}</h2>
            <Markdown source={activity.passage} />
          </Card>
          {activity.glossary && <Glossary terms={activity.glossary} />}
          {quiz}
        </>
      )}

      {(activity.skill === 'speaking' || activity.skill === 'writing') && (
        <>
          <section aria-labelledby="task-heading" className="space-y-3">
            <h2 id="task-heading" className="text-2xl">
              Your task
            </h2>
            <p className="rounded-xl bg-muted px-5 py-4 font-medium">
              {activity.prompt}
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {activity.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </section>
          {activity.skill === 'speaking' ? (
            <>
              <SpeakingTimer
                planningSeconds={activity.planningSeconds}
                speakingSeconds={activity.speakingSeconds}
              />
              <PromptResponse
                activityId={activity.id}
                label="Planning notes (optional, saved on this device)"
                saved={progress?.promptResponse}
                rows={4}
              />
            </>
          ) : (
            <PromptResponse
              activityId={activity.id}
              label="Your text (saved on this device)"
              saved={progress?.promptResponse}
              rows={12}
              wordRange={{ min: activity.minWords, max: activity.maxWords }}
            />
          )}
          <Checklist
            activityId={activity.id}
            items={activity.checklist}
            checked={progress?.checklist ?? []}
          />
        </>
      )}

      <CompletionPanel
        activityId={activity.id}
        progress={progress}
        askConfidence={false}
      />
    </article>
  )
}
