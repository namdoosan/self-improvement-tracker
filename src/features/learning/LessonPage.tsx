import { useParams } from 'react-router'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { getLesson, getReviewActivity } from '@/content'
import { findCurriculumDay } from '@/content/curriculum/days'
import { LessonReader } from './LessonReader'
import { PlannedActivity } from './PlannedActivity'
import { ReviewSession } from './ReviewSession'

/** Resolves /knowledge/:lessonId and /tech/:lessonId to a lesson, a review, or a planned day. */
export function LessonPage() {
  const { lessonId = '' } = useParams()
  const lesson = getLesson(lessonId)
  if (lesson) return <LessonReader key={lesson.id} lesson={lesson} />
  const review = getReviewActivity(lessonId)
  if (review) return <ReviewSession key={review.id} review={review} />
  const day = findCurriculumDay(lessonId)
  if (day) return <PlannedActivity day={day} />
  return <NotFoundPage />
}
