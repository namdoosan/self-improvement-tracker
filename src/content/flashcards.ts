import { englishActivities, lessons } from './index'

export interface BundledFlashcard {
  id: string
  front: string
  back: string
  note?: string
  lessonId: string
}

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/**
 * Bundled cards derived from lesson glossaries and English vocabulary
 * activities. IDs are stable while terms are unchanged. `lessonId` is the
 * owning lesson or activity; cards unlock when it is opened.
 */
export const bundledFlashcards: BundledFlashcard[] = [
  ...lessons.flatMap((lesson) =>
    (lesson.glossary ?? []).map((term) => ({
      id: `glossary:${lesson.id}:${slug(term.term)}`,
      front: term.term,
      back: term.definition,
      note: term.indonesianNote,
      lessonId: lesson.id,
    })),
  ),
  ...englishActivities.flatMap((activity) =>
    activity.skill === 'vocabulary'
      ? activity.items.map((item) => ({
          id: `vocab:${activity.id}:${slug(item.term)}`,
          front: item.term,
          back: `${item.definition} Example: “${item.example}”`,
          note: item.indonesianNote,
          lessonId: activity.id,
        }))
      : [],
  ),
]

const byId = new Map(bundledFlashcards.map((card) => [card.id, card]))

export function getBundledFlashcard(id: string): BundledFlashcard | undefined {
  return byId.get(id)
}

export function bundledFlashcardsForLesson(
  lessonId: string,
): BundledFlashcard[] {
  return bundledFlashcards.filter((card) => card.lessonId === lessonId)
}
