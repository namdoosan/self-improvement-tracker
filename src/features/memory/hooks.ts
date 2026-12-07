import { useLiveQuery } from 'dexie-react-hooks'
import * as cardRepo from '@/database/repositories/flashcardRepository'
import * as lessonRepo from '@/database/repositories/lessonRepository'
import * as quizRepo from '@/database/repositories/quizRepository'
import * as reviewRepo from '@/database/repositories/reviewRepository'
import type { LocalDateKey } from '@/lib/date'

export function useDueSummary(today: LocalDateKey) {
  return useLiveQuery(async () => {
    const [due, next] = await Promise.all([
      reviewRepo.listDue(today),
      reviewRepo.nextDueDate(today),
    ])
    return { due, next }
  }, [today])
}

export function useAttempts(limit: number) {
  return useLiveQuery(() => quizRepo.listAttempts(limit), [limit])
}

export function useUserCards() {
  return useLiveQuery(cardRepo.listUserCards, [])
}

export function useFlashcardSchedules() {
  return useLiveQuery(
    async () =>
      new Map(
        (await reviewRepo.listSchedules('flashcard')).map((s) => [s.itemId, s]),
      ),
    [],
  )
}

/** Lessons the learner has opened: their questions and cards are eligible for practice. */
export function useStartedLessonIds() {
  return useLiveQuery(
    async () =>
      new Set((await lessonRepo.listProgress()).map((p) => p.lessonId)),
    [],
  )
}
