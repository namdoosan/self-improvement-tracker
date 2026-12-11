import { useLiveQuery } from 'dexie-react-hooks'
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { getModule } from '@/app/navigation'
import { getActivityTitle } from '@/content'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { PageHeader } from '@/components/shared/PageHeader'
import {
  EmptyState,
  ErrorMessage,
  LoadingState,
} from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { inputClass } from '@/components/ui/field-props'
import * as noteRepo from '@/database/repositories/noteRepository'
import type { NoteKind, SavedNote } from '@/database/schema'
import { activityPath } from '@/features/learning/paths'
import { useAction } from '@/hooks/useAction'
import { cn } from '@/lib/utils'
import { matchesSearch } from '@/services/notes/notes'
import { NOTE_KINDS, noteKindLabels } from './labels'
import { NoteForm } from './NoteForm'

const vaultModule = getModule('vault')
const PAGE_SIZE = 20

export function VaultPage() {
  const notes = useLiveQuery(noteRepo.listNotes, [])
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<NoteKind | ''>('')
  const [tag, setTag] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [editing, setEditing] = useState<SavedNote | 'new' | null>(null)
  const [deleting, setDeleting] = useState<SavedNote | null>(null)
  const { error, run } = useAction()

  const header = (
    <PageHeader
      title={vaultModule.label}
      description={vaultModule.description}
      mascot="thinking"
      back={{ to: '/reflect', label: 'Reflect' }}
    />
  )
  if (!notes)
    return (
      <>
        {header}
        <LoadingState />
      </>
    )

  const allTags = [...new Set(notes.flatMap((n) => n.tags))].sort()
  const filtered = notes.filter(
    (n) =>
      (!kind || n.kind === kind) &&
      (!tag || n.tags.includes(tag)) &&
      matchesSearch(query, [n.title, n.content, n.tags.join(' ')]),
  )
  const filtering = Boolean(query || kind || tag)

  return (
    <>
      {header}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'}, stored only
            in this browser.
          </p>
          <Button onClick={() => setEditing('new')}>
            <Plus aria-hidden="true" /> New note
          </Button>
        </div>
        {error && <ErrorMessage>{error}</ErrorMessage>}

        {notes.length > 0 && (
          <search className="grid gap-3 rounded-xl border border-border-subtle bg-card p-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
            <div className="space-y-1">
              <label
                htmlFor="vault-search"
                className="block text-xs font-medium"
              >
                Search
              </label>
              <input
                id="vault-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={cn(inputClass, 'h-12')}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="vault-kind" className="block text-xs font-medium">
                Type
              </label>
              <select
                id="vault-kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as NoteKind | '')}
                className={cn(inputClass, 'h-12')}
              >
                <option value="">All types</option>
                {NOTE_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {noteKindLabels[k]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="vault-tag" className="block text-xs font-medium">
                Tag
              </label>
              <select
                id="vault-tag"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className={cn(inputClass, 'h-12')}
              >
                <option value="">All tags</option>
                {allTags.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <Button
              variant="ghost"
              disabled={!filtering}
              onClick={() => {
                setQuery('')
                setKind('')
                setTag('')
              }}
            >
              Clear
            </Button>
          </search>
        )}

        {notes.length === 0 ? (
          <EmptyState
            title="Your vault is empty"
            action={
              <Button onClick={() => setEditing('new')}>
                Create your first note
              </Button>
            }
          >
            Save concepts, facts to verify, vocabulary, open questions,
            insights, and links. You can also save notes from inside any lesson.
          </EmptyState>
        ) : filtered.length === 0 ? (
          <EmptyState title="No notes match these filters" />
        ) : (
          <>
            <ul className="grid gap-3 md:grid-cols-2">
              {filtered.slice(0, limit).map((note) => {
                const lessonTitle = note.lessonId
                  ? getActivityTitle(note.lessonId)
                  : undefined
                return (
                  <li key={note.id}>
                    <Card className="flex h-full flex-col gap-2 p-4 md:p-5">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-muted-foreground">
                            {noteKindLabels[note.kind]}
                          </p>
                          <h2 className="font-sans text-base font-semibold">
                            {note.title}
                          </h2>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-9"
                          aria-label={`Edit note ${note.title}`}
                          onClick={() => setEditing(note)}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-9"
                          aria-label={`Delete note ${note.title}`}
                          onClick={() => setDeleting(note)}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                      {note.content && (
                        <p className="line-clamp-5 flex-1 text-sm whitespace-pre-line">
                          {note.content}
                        </p>
                      )}
                      {note.tags.length > 0 && (
                        <ul
                          className="flex flex-wrap gap-1.5"
                          aria-label="Tags"
                        >
                          {note.tags.map((t) => (
                            <li
                              key={t}
                              className="rounded-full bg-muted px-2 py-0.5 text-xs"
                            >
                              {t}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        {note.lessonId && lessonTitle && (
                          <Link
                            to={activityPath(note.lessonId)}
                            className="font-medium underline underline-offset-4"
                          >
                            {lessonTitle}
                          </Link>
                        )}
                        {note.sourceUrl && (
                          <a
                            href={note.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
                          >
                            Source{' '}
                            <ExternalLink
                              className="size-3"
                              aria-hidden="true"
                            />
                            <span className="sr-only">
                              (opens in a new tab)
                            </span>
                          </a>
                        )}
                        <span className="text-muted-foreground">
                          Updated{' '}
                          {new Date(note.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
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
                Show more notes
              </Button>
            )}
          </>
        )}
      </div>

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'New note' : 'Edit note'}
      >
        {editing !== null && (
          <NoteForm
            note={editing === 'new' ? undefined : editing}
            onCancel={() => setEditing(null)}
            onSubmit={async (fields) => {
              const ok = await run(() =>
                editing === 'new'
                  ? noteRepo.createNote(fields)
                  : noteRepo.updateNote(editing.id, fields),
              )
              if (ok) setEditing(null)
            }}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete “${deleting?.title ?? ''}”?`}
        description="The note will be removed from this device. This cannot be undone."
        confirmLabel="Delete note"
        onConfirm={() => noteRepo.deleteNote(deleting!.id)}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}
