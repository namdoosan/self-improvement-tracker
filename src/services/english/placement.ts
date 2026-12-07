import type { CefrLevel, PlacementItem } from '@/content/types'
import { isCorrect, type QuizAnswers } from '@/services/quiz/scoring'

export const CEFR_LEVELS: CefrLevel[] = ['A2', 'B1', 'B2', 'C1']
/** Share of a stage's items that must be correct to count that stage as demonstrated. */
export const PASS_RATE = 0.6

export interface PlacementEstimate {
  /** Estimated starting stage; A2 also covers results below A2. */
  level: CefrLevel
  /** True when even A2 items were mostly missed: start at the beginning of A2. */
  belowA2: boolean
  byLevel: Record<CefrLevel, { correct: number; total: number }>
  bySkill: Record<PlacementItem['skill'], { correct: number; total: number }>
}

/**
 * The estimate is the highest stage reached without a gap: each stage from A2
 * upward counts only if every lower stage also reached the pass rate. This is a
 * provisional starting point, not a CEFR certification.
 */
export function estimatePlacement(
  items: PlacementItem[],
  answers: QuizAnswers,
): PlacementEstimate {
  const empty = () => ({ correct: 0, total: 0 })
  const byLevel = { A2: empty(), B1: empty(), B2: empty(), C1: empty() }
  const bySkill = {
    grammar: empty(),
    vocabulary: empty(),
    reading: empty(),
    use: empty(),
  }
  for (const item of items) {
    const correct = isCorrect(item.question, answers[item.question.id]) ? 1 : 0
    byLevel[item.level].total += 1
    byLevel[item.level].correct += correct
    bySkill[item.skill].total += 1
    bySkill[item.skill].correct += correct
  }
  let reached: CefrLevel | undefined
  for (const level of CEFR_LEVELS) {
    const { correct, total } = byLevel[level]
    if (total === 0 || correct / total < PASS_RATE) break
    reached = level
  }
  return {
    level: reached ?? 'A2',
    belowA2: reached === undefined,
    byLevel,
    bySkill,
  }
}

export const RETAKE_AFTER_DAYS = 28

export const cefrStages: Record<
  CefrLevel,
  { title: string; description: string }
> = {
  A2: {
    title: 'A2 · Elementary',
    description:
      'Everyday expressions, common grammar, and short descriptions.',
  },
  B1: {
    title: 'B1 · Intermediate',
    description:
      'Connected explanations, experiences, opinions, and familiar abstract topics.',
  },
  B2: {
    title: 'B2 · Upper intermediate',
    description:
      'Extended explanations, debate, nuanced opinions, and complex texts.',
  },
  C1: {
    title: 'C1 · Advanced',
    description:
      'Precise academic or professional communication, complex arguments, and register awareness.',
  },
}
