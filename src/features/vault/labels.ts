import type { NoteKind } from '@/database/schema'

export const noteKindLabels: Record<NoteKind, string> = {
  'lesson-note': 'Lesson note',
  concept: 'Important concept',
  'fact-to-verify': 'Fact to verify',
  vocabulary: 'Vocabulary',
  question: 'Unanswered question',
  insight: 'Personal insight',
  reference: 'Reference link',
}

export const NOTE_KINDS = Object.keys(noteKindLabels) as NoteKind[]
