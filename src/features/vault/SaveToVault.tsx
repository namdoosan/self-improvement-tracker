import { BookmarkPlus } from 'lucide-react'
import { useState } from 'react'
import { ErrorMessage } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { createNote } from '@/database/repositories/noteRepository'
import { useAction } from '@/hooks/useAction'
import { NoteForm } from './NoteForm'

/** "Save a note" button for lessons: opens the vault note form linked to the lesson. */
export function SaveToVault({
  lessonId,
  lessonTitle,
}: {
  lessonId: string
  lessonTitle: string
}) {
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const { error, run } = useAction()
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={() => setOpen(true)}>
          <BookmarkPlus aria-hidden="true" /> Save a note to the Vault
        </Button>
        {saved && (
          <output className="text-sm text-muted-foreground">
            Note saved to your Knowledge Vault.
          </output>
        )}
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Save a note">
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {open && (
          <NoteForm
            defaults={{ kind: 'lesson-note', title: lessonTitle, lessonId }}
            onCancel={() => setOpen(false)}
            onSubmit={async (fields) => {
              if (await run(() => createNote(fields))) {
                setOpen(false)
                setSaved(true)
              }
            }}
          />
        )}
      </Dialog>
    </>
  )
}
