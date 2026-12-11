import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { getLesson } from '@/content'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState } from '@/components/shared/StateMessages'
import { buttonVariants } from '@/components/ui/button-variants'
import { activityPath } from '@/features/learning/paths'
import { cn } from '@/lib/utils'
import { QuizRunner } from './QuizRunner'

export function LessonQuiz() {
  const { lessonId = '' } = useParams()
  const lesson = getLesson(lessonId)
  if (!lesson) return <NotFoundPage />
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to={activityPath(lesson.id)}
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          'mb-4 -ml-3',
        )}
      >
        <ArrowLeft aria-hidden="true" /> Back to the lesson
      </Link>
      <PageHeader
        eyebrow="Lesson quiz"
        title={lesson.title}
        back={{ to: '/memory', label: 'Memory Training' }}
      />
      <QuizRunner
        key={lesson.id}
        quizId={`lesson:${lesson.id}`}
        kind="lesson"
        lessonId={lesson.id}
        buildQuestionIds={async () => lesson.quizIds}
        empty={<EmptyState title="This lesson has no quiz yet" />}
      />
    </div>
  )
}
