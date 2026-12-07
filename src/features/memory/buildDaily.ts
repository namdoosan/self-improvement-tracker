import { questionBank } from '@/content'
import * as lessonRepo from '@/database/repositories/lessonRepository'
import * as quizRepo from '@/database/repositories/quizRepository'
import * as reviewRepo from '@/database/repositories/reviewRepository'
import type { LocalDateKey } from '@/lib/date'
import { selectDailyQuestions } from '@/services/quiz/selection'

/** Questions for today's assessment, drawn from lessons the learner has opened. */
export async function buildDailyQuestionIds(
  today: LocalDateKey,
): Promise<string[]> {
  const [progress, schedules, last] = await Promise.all([
    lessonRepo.listProgress(),
    reviewRepo.listSchedules('question'),
    quizRepo.lastAttempt('daily'),
  ])
  const started = new Set(progress.map((p) => p.lessonId))
  return selectDailyQuestions({
    eligible: questionBank.filter((q) => started.has(q.lessonId)),
    dueByQuestion: new Map(schedules.map((s) => [s.itemId, s.dueAt])),
    previous: new Set(last?.questionIds ?? []),
    today,
  }).map((q) => q.id)
}
