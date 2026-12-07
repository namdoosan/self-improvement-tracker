import type { QuizQuestion } from '@/content/types'

/** single-select: option id · multi-select: option ids · true-false: boolean. */
export type AnswerValue = string | string[] | boolean

export interface QuizAnswer {
  value?: AnswerValue
  /** The learner marked this answer as a guess; used to schedule the question sooner. */
  unsure?: boolean
}

export type QuizAnswers = Record<string, QuizAnswer>

export interface QuestionResult {
  questionId: string
  lessonId: string
  correct: boolean
  answered: boolean
  unsure: boolean
}

export function isAnswered(
  question: QuizQuestion,
  answer: QuizAnswer | undefined,
): boolean {
  const value = answer?.value
  if (question.type === 'multi-select')
    return Array.isArray(value) && value.length > 0
  if (question.type === 'true-false') return typeof value === 'boolean'
  return typeof value === 'string'
}

/**
 * Pure scoring. Multi-select is all-or-nothing: the learner must select exactly
 * the correct set. Unanswered questions score as incorrect.
 */
export function isCorrect(
  question: QuizQuestion,
  answer: QuizAnswer | undefined,
): boolean {
  const value = answer?.value
  switch (question.type) {
    case 'single-select':
      return value === question.correctOptionId
    case 'true-false':
      return value === question.correctValue
    case 'multi-select': {
      if (!Array.isArray(value)) return false
      const chosen = new Set(value)
      return (
        chosen.size === question.correctOptionIds.length &&
        question.correctOptionIds.every((id) => chosen.has(id))
      )
    }
  }
}

export interface QuizScore {
  score: number
  maxScore: number
  results: QuestionResult[]
}

export function scoreQuiz(
  questions: QuizQuestion[],
  answers: QuizAnswers,
): QuizScore {
  const results = questions.map((question) => {
    const answer = answers[question.id]
    return {
      questionId: question.id,
      lessonId: question.lessonId,
      correct: isCorrect(question, answer),
      answered: isAnswered(question, answer),
      unsure: Boolean(answer?.unsure),
    }
  })
  return {
    score: results.filter((r) => r.correct).length,
    maxScore: questions.length,
    results,
  }
}
