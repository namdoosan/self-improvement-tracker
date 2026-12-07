import { createId, nowIso } from '@/lib/id'
import { db } from '../db'
import type { Flashcard } from '../schema'
import { scheduleId } from './reviewRepository'

type CardFields = Pick<Flashcard, 'front' | 'back' | 'tags' | 'lessonId'>

export function listUserCards(): Promise<Flashcard[]> {
  return db.flashcards.orderBy('createdAt').reverse().toArray()
}

export function getUserCard(id: string): Promise<Flashcard | undefined> {
  return db.flashcards.get(id)
}

/** Creates the card and makes it due today. */
export async function createCard(
  fields: CardFields,
  today: string,
): Promise<string> {
  const id = `user:${createId()}`
  const now = nowIso()
  await db.transaction('rw', db.flashcards, db.reviewSchedules, async () => {
    await db.flashcards.add({ ...fields, id, createdAt: now, updatedAt: now })
    await db.reviewSchedules.add({
      id: scheduleId('flashcard', id),
      itemType: 'flashcard',
      itemId: id,
      dueAt: today,
      intervalDays: 0,
      easeFactor: 2.5,
      repetitions: 0,
      lapses: 0,
    })
  })
  return id
}

export async function updateCard(id: string, fields: CardFields) {
  await db.flashcards.update(id, { ...fields, updatedAt: nowIso() })
}

export async function deleteCard(id: string) {
  await db.transaction('rw', db.flashcards, db.reviewSchedules, async () => {
    await db.flashcards.delete(id)
    await db.reviewSchedules.delete(scheduleId('flashcard', id))
  })
}
