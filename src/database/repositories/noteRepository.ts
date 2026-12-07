import { createId, nowIso } from '@/lib/id'
import { db } from '../db'
import type { SavedNote } from '../schema'

type NoteFields = Omit<SavedNote, 'id' | 'createdAt' | 'updatedAt'>

export function listNotes(): Promise<SavedNote[]> {
  return db.savedNotes.orderBy('updatedAt').reverse().toArray()
}

export async function createNote(fields: NoteFields): Promise<string> {
  const id = createId()
  const now = nowIso()
  await db.savedNotes.add({ ...fields, id, createdAt: now, updatedAt: now })
  return id
}

export async function updateNote(id: string, fields: NoteFields) {
  const existing = await db.savedNotes.get(id)
  if (!existing) throw new Error('This note no longer exists.')
  // put, so cleared optional fields (lesson, link) are removed.
  await db.savedNotes.put({
    ...fields,
    id,
    createdAt: existing.createdAt,
    updatedAt: nowIso(),
  })
}

export async function deleteNote(id: string) {
  await db.savedNotes.delete(id)
}
