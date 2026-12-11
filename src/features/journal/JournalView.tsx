import { useLiveQuery } from 'dexie-react-hooks'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import {
  EmptyState,
  ErrorMessage,
  LoadingState,
} from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { fieldProps, inputClass } from '@/components/ui/field-props'
import * as journalRepo from '@/database/repositories/journalRepository'
import type { JournalEntry } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { formatLocalDate, isLocalDateKey } from '@/lib/date'
import { cn } from '@/lib/utils'
import { inDateRange, matchesSearch } from '@/services/notes/notes'
import { moodMeta } from '@/features/habits/labels'
import { REFLECTION_TEMPLATE } from './labels'

const PAGE_SIZE = 20

export function JournalView() {
  const today = useToday()
  const entries = useLiveQuery(journalRepo.listEntries, [])
  // The mood checked in on an entry's day is shown as its tag (latest check-in wins).
  const moodByDate = useLiveQuery(
    async () =>
      new Map(
        (await journalRepo.listMoodsBetween('0000-01-01', '9999-12-31')).map(
          (m) => [m.localDate, moodMeta[m.mood]],
        ),
      ),
    [],
  )
  const [query, setQuery] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [editing, setEditing] = useState<JournalEntry | 'new' | null>(null)
  const [deleting, setDeleting] = useState<JournalEntry | null>(null)
  const { error, run } = useAction()

  if (!entries || !moodByDate) return <LoadingState />
  const filtered = entries.filter(
    (e) =>
      matchesSearch(query, [
        e.title,
        e.content,
        moodByDate.get(e.localDate)?.label ?? '',
      ]) && inDateRange(e.localDate, from, to),
  )
  const filtering = Boolean(query || from || to)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-sm text-muted-foreground">
          Private reflections, stored only in this browser. Nothing here is sent
          anywhere.
        </p>
        <Button onClick={() => setEditing('new')}>
          <Plus aria-hidden="true" /> New entry
        </Button>
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {entries.length > 0 && (
        <search className="grid gap-3 rounded-xl border border-border-subtle bg-card p-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
          <div className="space-y-1">
            <label
              htmlFor="journal-search"
              className="block text-xs font-medium"
            >
              Search
            </label>
            <input
              id="journal-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={cn(inputClass, 'h-12')}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="journal-from" className="block text-xs font-medium">
              From
            </label>
            <input
              id="journal-from"
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) => setFrom(e.target.value)}
              className={cn(inputClass, 'h-12')}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="journal-to" className="block text-xs font-medium">
              To
            </label>
            <input
              id="journal-to"
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => setTo(e.target.value)}
              className={cn(inputClass, 'h-12')}
            />
          </div>
          <Button
            variant="ghost"
            disabled={!filtering}
            onClick={() => {
              setQuery('')
              setFrom('')
              setTo('')
            }}
          >
            Clear
          </Button>
        </search>
      )}

      {entries.length === 0 ? (
        <EmptyState
          title="No journal entries yet"
          action={
            <Button onClick={() => setEditing('new')}>
              Write today’s reflection
            </Button>
          }
        >
          A few sentences about what you learned, what is unclear, and what you
          will try tomorrow is enough.
        </EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState title="No entries match these filters" />
      ) : (
        <>
          {filtering && (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {filtered.length}{' '}
              {filtered.length === 1 ? 'entry matches' : 'entries match'}
            </p>
          )}
          <ul className="space-y-3">
            {filtered.slice(0, limit).map((entry) => {
              const mood = moodByDate.get(entry.localDate)
              return (
                <li key={entry.id}>
                  <Card className="space-y-2 p-4 md:p-5">
                    <div className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-muted-foreground">
                          {formatLocalDate(entry.localDate, {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                        <h3 className="text-base font-bold">
                          {entry.title || 'Untitled entry'}
                        </h3>
                        {mood && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-mood-bg px-2.5 py-0.5 text-xs font-bold text-mood-fg">
                            <span aria-hidden="true">{mood.emoji}</span> Mood:{' '}
                            {mood.label}
                          </span>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit entry ${entry.title || formatLocalDate(entry.localDate)}`}
                        onClick={() => setEditing(entry)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete entry ${entry.title || formatLocalDate(entry.localDate)}`}
                        onClick={() => setDeleting(entry)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                    <p className="line-clamp-6 text-sm whitespace-pre-line">
                      {entry.content}
                    </p>
                  </Card>
                </li>
              )
            })}
          </ul>
          {filtered.length > limit && (
            <Button
              variant="outline"
              onClick={() => setLimit((n) => n + PAGE_SIZE)}
            >
              Show older entries
            </Button>
          )}
        </>
      )}

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'New journal entry' : 'Edit journal entry'}
      >
        {editing !== null && (
          <EntryForm
            entry={editing === 'new' ? undefined : editing}
            today={today}
            onCancel={() => setEditing(null)}
            onSubmit={async (fields) => {
              const ok = await run(() =>
                editing === 'new'
                  ? journalRepo.createEntry(fields)
                  : journalRepo.updateEntry(editing.id, fields),
              )
              if (ok) setEditing(null)
            }}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this journal entry?"
        description="The entry will be removed from this device. This cannot be undone."
        confirmLabel="Delete entry"
        onConfirm={() => journalRepo.deleteEntry(deleting!.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  )
}

type EntryFields = Pick<JournalEntry, 'localDate' | 'title' | 'content'>

function EntryForm({
  entry,
  today,
  onSubmit,
  onCancel,
}: {
  entry?: JournalEntry
  today: string
  onSubmit: (f: EntryFields) => Promise<void>
  onCancel: () => void
}) {
  const [localDate, setLocalDate] = useState(entry?.localDate ?? today)
  const [title, setTitle] = useState(entry?.title ?? '')
  const [content, setContent] = useState(entry?.content ?? '')
  const [errors, setErrors] = useState<{
    localDate?: string
    content?: string
  }>({})

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault()
        const found = {
          localDate: isLocalDateKey(localDate)
            ? undefined
            : 'Choose a valid date.',
          content: content.trim()
            ? undefined
            : 'Write something before saving.',
        }
        setErrors(found)
        if (found.localDate || found.content) return
        await onSubmit({
          localDate,
          title: title.trim(),
          content: content.trim(),
        })
      }}
    >
      <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
        <Field label="Date" htmlFor="entry-date" error={errors.localDate}>
          <input
            type="date"
            className={cn(inputClass, 'h-12')}
            value={localDate}
            onChange={(e) => setLocalDate(e.target.value)}
            {...fieldProps('entry-date', errors.localDate)}
          />
        </Field>
        <Field label="Title" htmlFor="entry-title" optional>
          <input
            className={cn(inputClass, 'h-12')}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            {...fieldProps('entry-title')}
          />
        </Field>
      </div>
      <Field label="Entry" htmlFor="entry-content" error={errors.content}>
        <textarea
          rows={10}
          className={cn(inputClass, 'py-3 leading-relaxed')}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          {...fieldProps('entry-content', errors.content)}
        />
      </Field>
      {!content.trim() && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setContent(REFLECTION_TEMPLATE)}
        >
          Use reflection prompts
        </Button>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{entry ? 'Save changes' : 'Save entry'}</Button>
      </div>
    </form>
  )
}
