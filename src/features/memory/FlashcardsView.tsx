import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { getLesson, lessons } from '@/content'
import { bundledFlashcards } from '@/content/flashcards'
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
import * as cardRepo from '@/database/repositories/flashcardRepository'
import type { Flashcard, ReviewSchedule } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { formatLocalDate } from '@/lib/date'
import { cn } from '@/lib/utils'
import {
  useFlashcardSchedules,
  useStartedLessonIds,
  useUserCards,
} from './hooks'

function dueLabel(schedule: ReviewSchedule | undefined, today: string) {
  if (!schedule) return 'Not scheduled'
  if (schedule.dueAt <= today) return 'Due now'
  return `Next review ${formatLocalDate(schedule.dueAt, { day: 'numeric', month: 'short' })}`
}

export function FlashcardsView() {
  const today = useToday()
  const userCards = useUserCards()
  const schedules = useFlashcardSchedules()
  const started = useStartedLessonIds()
  const { error, run } = useAction()
  const [editing, setEditing] = useState<Flashcard | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Flashcard | null>(null)

  if (!userCards || !schedules || !started) return <LoadingState />
  const unlocked = bundledFlashcards.filter((card) =>
    started.has(card.lessonId),
  )

  return (
    <div className="space-y-8">
      <section aria-labelledby="own-cards" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="own-cards" className="text-xl">
            Your cards
          </h2>
          <Button onClick={() => setEditing('new')}>
            <Plus aria-hidden="true" /> New card
          </Button>
        </div>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {userCards.length === 0 ? (
          <EmptyState title="No cards of your own yet">
            Create a card for anything you want to remember. New cards are due
            for review today.
          </EmptyState>
        ) : (
          <ul className="space-y-2">
            {userCards.map((card) => (
              <li key={card.id}>
                <Card className="flex items-start gap-3 p-3 md:p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{card.front}</p>
                    <p className="text-sm text-muted-foreground">{card.back}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {dueLabel(schedules.get(card.id), today)}
                      {card.lessonId &&
                        ` · ${getLesson(card.lessonId)?.title ?? ''}`}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit card ${card.front}`}
                    onClick={() => setEditing(card)}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete card ${card.front}`}
                    onClick={() => setDeleting(card)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="lesson-cards" className="space-y-4">
        <h2 id="lesson-cards" className="text-xl">
          Cards from lessons
        </h2>
        <p className="text-sm text-muted-foreground">
          Glossary terms become cards when you open their lesson (
          {unlocked.length} of {bundledFlashcards.length} unlocked).
        </p>
        {unlocked.length === 0 ? (
          <EmptyState title="No lesson cards yet">
            Open a lesson to unlock its glossary cards.
          </EmptyState>
        ) : (
          <ul className="grid gap-2 md:grid-cols-2">
            {unlocked.map((card) => (
              <li key={card.id}>
                <Card className="h-full p-3 md:p-4">
                  <p className="font-semibold">{card.front}</p>
                  <p className="text-sm text-muted-foreground">{card.back}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {dueLabel(schedules.get(card.id), today)}
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'New card' : 'Edit card'}
      >
        {editing !== null && (
          <CardForm
            card={editing === 'new' ? undefined : editing}
            onCancel={() => setEditing(null)}
            onSubmit={async (fields) => {
              const ok = await run(() =>
                editing === 'new'
                  ? cardRepo.createCard(fields, today)
                  : cardRepo.updateCard(editing.id, fields),
              )
              if (ok) setEditing(null)
            }}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this card?"
        description="The card and its review schedule will be removed."
        confirmLabel="Delete card"
        onConfirm={() => cardRepo.deleteCard(deleting!.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  )
}

type CardFields = Pick<Flashcard, 'front' | 'back' | 'tags' | 'lessonId'>

function CardForm({
  card,
  onSubmit,
  onCancel,
}: {
  card?: Flashcard
  onSubmit: (f: CardFields) => Promise<void>
  onCancel: () => void
}) {
  const [front, setFront] = useState(card?.front ?? '')
  const [back, setBack] = useState(card?.back ?? '')
  const [lessonId, setLessonId] = useState(card?.lessonId ?? '')
  const [errors, setErrors] = useState<{ front?: string; back?: string }>({})

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault()
        const found = {
          front: !front.trim()
            ? 'Enter the front of the card.'
            : front.length > 200
              ? 'Keep it under 200 characters.'
              : undefined,
          back: !back.trim()
            ? 'Enter the back of the card.'
            : back.length > 1000
              ? 'Keep it under 1000 characters.'
              : undefined,
        }
        setErrors(found)
        if (found.front || found.back) return
        await onSubmit({
          front: front.trim(),
          back: back.trim(),
          tags: card?.tags ?? [],
          lessonId: lessonId || undefined,
        })
      }}
    >
      <Field
        label="Front (question or term)"
        htmlFor="card-front"
        error={errors.front}
      >
        <input
          className={cn(inputClass, 'h-12')}
          value={front}
          onChange={(e) => setFront(e.target.value)}
          {...fieldProps('card-front', errors.front)}
        />
      </Field>
      <Field label="Back (answer)" htmlFor="card-back" error={errors.back}>
        <textarea
          rows={3}
          className={cn(inputClass, 'py-3')}
          value={back}
          onChange={(e) => setBack(e.target.value)}
          {...fieldProps('card-back', errors.back)}
        />
      </Field>
      <Field label="Related lesson" htmlFor="card-lesson" optional>
        <select
          className={cn(inputClass, 'h-12')}
          value={lessonId}
          onChange={(e) => setLessonId(e.target.value)}
          {...fieldProps('card-lesson')}
        >
          <option value="">None</option>
          {lessons.map((lesson) => (
            <option key={lesson.id} value={lesson.id}>
              {lesson.title}
            </option>
          ))}
        </select>
      </Field>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{card ? 'Save changes' : 'Create card'}</Button>
      </div>
    </form>
  )
}
