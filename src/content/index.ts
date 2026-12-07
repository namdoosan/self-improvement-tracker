// Full content registry. Import only from lazily loaded routes: it bundles every lesson.
import * as ctFacts from './lessons/ct-facts-assumptions-inferences'
import * as econPd from './lessons/econ-prisoners-dilemma'
import * as englishIntro from './lessons/english-self-introduction'
import * as historyMesopotamia from './lessons/history-mesopotamia-cities-writing'
import * as neuroBrain from './lessons/neuro-brain-neurons-learning'
import * as psychMemory from './lessons/psych-memory-encoding-retrieval'
import * as scienceMethod from './lessons/science-scientific-method'
import * as techClosures from './lessons/tech-js-scope-closures'
import { reasoningExercises } from './critical-thinking/exercises'
import { englishActivities, englishQuestions } from './english/activities'
import { reviewActivities } from './reviews'
import type {
  EnglishActivity,
  Lesson,
  QuizQuestion,
  ReasoningExercise,
  ReviewActivity,
} from './types'

const modules = [
  ctFacts,
  neuroBrain,
  historyMesopotamia,
  econPd,
  englishIntro,
  scienceMethod,
  psychMemory,
  techClosures,
]

export const lessons: Lesson[] = modules.map((m) => m.lesson)
export const questionBank: QuizQuestion[] = [
  ...modules.flatMap((m) => m.questions),
  ...englishQuestions,
]

const lessonsById = new Map(lessons.map((lesson) => [lesson.id, lesson]))
const questionsById = new Map(
  questionBank.map((question) => [question.id, question]),
)
const reviewsById = new Map(
  reviewActivities.map((review) => [review.id, review]),
)
const englishById = new Map(englishActivities.map((a) => [a.id, a]))
const exercisesById = new Map(reasoningExercises.map((e) => [e.id, e]))

export function getLesson(id: string): Lesson | undefined {
  return lessonsById.get(id)
}

export function getQuestion(id: string): QuizQuestion | undefined {
  return questionsById.get(id)
}

export function getReviewActivity(id: string): ReviewActivity | undefined {
  return reviewsById.get(id)
}

export function getEnglishActivity(id: string): EnglishActivity | undefined {
  return englishById.get(id)
}

export function getExercise(id: string): ReasoningExercise | undefined {
  return exercisesById.get(id)
}

/** Display title for any content item that can own questions or progress. */
export function getActivityTitle(id: string): string | undefined {
  return (
    lessonsById.get(id) ??
    reviewsById.get(id) ??
    englishById.get(id) ??
    exercisesById.get(id)
  )?.title
}

export { englishActivities, reasoningExercises, reviewActivities }
