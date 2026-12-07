import type { Rubric } from '@/content/types'

export type RubricScores = Record<string, 1 | 2 | 3 | 4>

export function isRubricComplete(
  rubric: Rubric,
  scores: RubricScores,
): boolean {
  return rubric.dimensions.every((d) => scores[d.id] !== undefined)
}

/** Total out of 4 × dimensions. Learning feedback only. */
export function rubricTotal(
  rubric: Rubric,
  scores: RubricScores,
): { total: number; max: number } {
  return {
    total: rubric.dimensions.reduce((sum, d) => sum + (scores[d.id] ?? 0), 0),
    max: rubric.dimensions.length * 4,
  }
}

/** The lowest-scored dimensions: the most useful focus for the next attempt. */
export function focusAreas(rubric: Rubric, scores: RubricScores): string[] {
  if (!isRubricComplete(rubric, scores)) return []
  const lowest = Math.min(...rubric.dimensions.map((d) => scores[d.id]))
  if (lowest === 4) return []
  return rubric.dimensions
    .filter((d) => scores[d.id] === lowest)
    .map((d) => d.label)
}
