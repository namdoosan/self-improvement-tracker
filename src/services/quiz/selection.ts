import type { QuizQuestion } from '@/content/types'
import type { LocalDateKey } from '@/lib/date'

export interface SelectionInput {
  /** Questions from lessons the learner has opened. */
  eligible: QuizQuestion[]
  /** Due date per question ID, for questions already scheduled. */
  dueByQuestion: Map<string, LocalDateKey>
  /** Questions in the previous daily assessment, avoided when enough others exist. */
  previous: Set<string>
  today: LocalDateKey
  target?: number
  random?: () => number
}

/**
 * Picks up to `target` questions: due reviews first (oldest due first), then
 * questions never attempted, then those scheduled later (soonest first).
 * The final order is shuffled so lessons are mixed.
 */
export function selectDailyQuestions({
  eligible,
  dueByQuestion,
  previous,
  today,
  target = 10,
  random = Math.random,
}: SelectionInput): QuizQuestion[] {
  const fresh = eligible.filter((q) => !previous.has(q.id))
  const pool = fresh.length >= target ? fresh : eligible

  const tiebreak = new Map(pool.map((q) => [q.id, random()]))
  const rank = (q: QuizQuestion): [number, string] => {
    const due = dueByQuestion.get(q.id)
    if (due === undefined) return [1, '']
    return due <= today ? [0, due] : [2, due]
  }
  const ordered = [...pool].sort((a, b) => {
    const [ra, da] = rank(a)
    const [rb, db] = rank(b)
    if (ra !== rb) return ra - rb
    if (da !== db) return da < db ? -1 : 1
    return tiebreak.get(a.id)! - tiebreak.get(b.id)!
  })
  return shuffle(ordered.slice(0, target), random)
}

export function shuffle<T>(
  items: T[],
  random: () => number = Math.random,
): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Deterministic pseudo-random generator for tests (mulberry32). */
export function seededRandom(seed: number): () => number {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}
