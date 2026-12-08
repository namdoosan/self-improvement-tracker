import type { XpSource } from '@/database/schema'
import type { LocalDateKey } from '@/lib/date'

/*
 * XP rules (PRD §11.2). XP is a simple record of completed activities, never a
 * measure of ability. Opening the app or repeating a completion earns nothing.
 */
export const XP_RULES = {
  lesson: {
    amount: 20,
    label: 'Complete a lesson, review, or English activity (once each)',
  },
  quiz: {
    amount: 15,
    label:
      'Submit the daily assessment (once per day) or a lesson quiz (once per quiz)',
  },
  review: { amount: 10, label: 'Finish a review session (once per day)' },
  routine: {
    amount: 5,
    label: 'Complete a routine item (once per item per day)',
  },
  'minimum-mode': {
    amount: 15,
    label: 'Complete every Minimum Mode item on a day (bonus, once per day)',
  },
  reflection: { amount: 5, label: 'Write a journal reflection (once per day)' },
  reasoning: {
    amount: 10,
    label:
      'Submit a self-reviewed reasoning response (once per exercise per day)',
  },
  'tech-topic': {
    amount: 30,
    label: 'Finish a Tech Academy topic (once per topic)',
  },
} as const satisfies Record<XpSource, { amount: number; label: string }>

export interface XpEvent {
  eventKey: string
  sourceType: XpSource
  sourceId: string
  amount: number
  localDate: LocalDateKey
}

const event = (
  sourceType: XpSource,
  eventKey: string,
  sourceId: string,
  localDate: LocalDateKey,
): XpEvent => ({
  eventKey,
  sourceType,
  sourceId,
  amount: XP_RULES[sourceType].amount,
  localDate,
})

/** Stable event keys: the identity of each rewardable completion. */
export const xpEvents = {
  lesson: (lessonId: string, date: LocalDateKey) =>
    event('lesson', `lesson:${lessonId}`, lessonId, date),
  dailyQuiz: (date: LocalDateKey) =>
    event('quiz', `daily-quiz:${date}`, 'daily', date),
  lessonQuiz: (lessonId: string, date: LocalDateKey) =>
    event('quiz', `lesson-quiz:${lessonId}`, lessonId, date),
  reviewSession: (date: LocalDateKey) =>
    event('review', `review-session:${date}`, 'review-queue', date),
  routineItem: (routineId: string, date: LocalDateKey) =>
    event('routine', `routine:${date}:${routineId}`, routineId, date),
  minimumMode: (date: LocalDateKey) =>
    event('minimum-mode', `minimum-mode:${date}`, date, date),
  reflection: (date: LocalDateKey) =>
    event('reflection', `reflection:${date}`, date, date),
  reasoning: (exerciseId: string, date: LocalDateKey) =>
    event('reasoning', `reasoning:${exerciseId}:${date}`, exerciseId, date),
  techTopic: (topicId: string, date: LocalDateKey) =>
    event('tech-topic', `tech-topic:${topicId}`, topicId, date),
}

export interface LevelInfo {
  level: number
  name: string
  minXp: number
  nextXp: number | null
  /** 0–1 progress towards the next level; 1 at the top level. */
  progress: number
}

const LEVELS: Array<{ minXp: number; name: string }> = [
  { minXp: 0, name: 'Getting started' },
  { minXp: 100, name: 'Building the habit' },
  { minXp: 250, name: 'Steady learner' },
  { minXp: 500, name: 'Curious explorer' },
  { minXp: 900, name: 'Practised thinker' },
  { minXp: 1400, name: 'Connected learner' },
  { minXp: 2000, name: 'Seasoned practitioner' },
  { minXp: 3000, name: 'Lifelong learner' },
]

export function levelFor(totalXp: number): LevelInfo {
  const xp = Math.max(0, totalXp)
  let index = 0
  while (index + 1 < LEVELS.length && xp >= LEVELS[index + 1].minXp) index++
  const current = LEVELS[index]
  const next = LEVELS[index + 1]
  return {
    level: index + 1,
    name: current.name,
    minXp: current.minXp,
    nextXp: next?.minXp ?? null,
    progress: next ? (xp - current.minXp) / (next.minXp - current.minXp) : 1,
  }
}
