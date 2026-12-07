import { useState } from 'react'
import { englishActivities, lessons } from '@/content'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { fieldProps, inputClass } from '@/components/ui/field-props'
import type { NoteKind, SavedNote } from '@/database/schema'
import { cn } from '@/lib/utils'
import { normaliseSourceUrl, parseTags } from '@/services/notes/notes'
import { NOTE_KINDS, noteKindLabels } from './labels'

export type NoteFields = Omit<SavedNote, 'id' | 'createdAt' | 'updatedAt'>

interface NoteFormProps {
  note?: SavedNote
  /** Prefill for a new note, e.g. from a lesson. */
  defaults?: Partial<NoteFields>
  onSubmit: (fields: NoteFields) => Promise<void>
  onCancel: () => void
}

const relatable = [...lessons, ...englishActivities].map((item) => ({
  id: item.id,
  title: item.title,
}))

export function NoteForm({
  note,
  defaults,
  onSubmit,
  onCancel,
}: NoteFormProps) {
  const [kind, setKind] = useState<NoteKind>(
    note?.kind ?? defaults?.kind ?? 'concept',
  )
  const [title, setTitle] = useState(note?.title ?? defaults?.title ?? '')
  const [content, setContent] = useState(
    note?.content ?? defaults?.content ?? '',
  )
  const [tags, setTags] = useState(
    (note?.tags ?? defaults?.tags ?? []).join(', '),
  )
  const [lessonId, setLessonId] = useState(
    note?.lessonId ?? defaults?.lessonId ?? '',
  )
  const [sourceUrl, setSourceUrl] = useState(note?.sourceUrl ?? '')
  const [errors, setErrors] = useState<{
    title?: string
    content?: string
    sourceUrl?: string
  }>({})

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault()
        const link = normaliseSourceUrl(sourceUrl)
        const found = {
          title: !title.trim()
            ? 'Enter a title.'
            : title.length > 120
              ? 'Keep the title under 120 characters.'
              : undefined,
          content:
            content.length > 10_000
              ? 'Keep the note under 10,000 characters.'
              : undefined,
          sourceUrl: link.error,
        }
        setErrors(found)
        if (found.title || found.content || found.sourceUrl) return
        await onSubmit({
          kind,
          title: title.trim(),
          content: content.trim(),
          tags: parseTags(tags),
          lessonId: lessonId || undefined,
          sourceUrl: link.url,
        })
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type" htmlFor="note-kind">
          <select
            className={cn(inputClass, 'h-10')}
            value={kind}
            onChange={(e) => setKind(e.target.value as NoteKind)}
            {...fieldProps('note-kind')}
          >
            {NOTE_KINDS.map((k) => (
              <option key={k} value={k}>
                {noteKindLabels[k]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Title" htmlFor="note-title" error={errors.title}>
          <input
            className={cn(inputClass, 'h-10')}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            {...fieldProps('note-title', errors.title)}
          />
        </Field>
      </div>
      <Field
        label="Note"
        htmlFor="note-content"
        error={errors.content}
        optional
      >
        <textarea
          rows={6}
          className={cn(inputClass, 'py-2 leading-relaxed')}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          {...fieldProps('note-content', errors.content)}
        />
      </Field>
      <Field
        label="Tags"
        htmlFor="note-tags"
        hint="Separate tags with commas."
        optional
      >
        <input
          className={cn(inputClass, 'h-10')}
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          {...fieldProps('note-tags', undefined, 'Separate tags with commas.')}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Related lesson" htmlFor="note-lesson" optional>
          <select
            className={cn(inputClass, 'h-10')}
            value={lessonId}
            onChange={(e) => setLessonId(e.target.value)}
            {...fieldProps('note-lesson')}
          >
            <option value="">None</option>
            {relatable.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Source link"
          htmlFor="note-url"
          error={errors.sourceUrl}
          optional
        >
          <input
            type="url"
            inputMode="url"
            placeholder="https://"
            className={cn(inputClass, 'h-10')}
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            {...fieldProps('note-url', errors.sourceUrl)}
          />
        </Field>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{note ? 'Save changes' : 'Save note'}</Button>
      </div>
    </form>
  )
}
