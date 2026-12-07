import { Check, Minus, Pencil, Plus, Trash2 } from 'lucide-react'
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
import * as habitRepo from '@/database/repositories/habitRepository'
import type { HabitDefinition, HabitLog, HabitStatus } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { addDays, formatLocalDate, type LocalDateKey } from '@/lib/date'
import { cn } from '@/lib/utils'
import { summarizeHabit } from '@/services/routine/routine'
import { useHabits } from './hooks'

export function HabitsView() {
  const today = useToday()
  const from = addDays(today, -6)
  const dates = Array.from({ length: 7 }, (_, i) => addDays(from, i))
  const data = useHabits(from, today)
  const { error, run } = useAction()
  const [editing, setEditing] = useState<HabitDefinition | 'new' | null>(null)
  const [deleting, setDeleting] = useState<HabitDefinition | null>(null)
  const [logging, setLogging] = useState<{
    habit: HabitDefinition
    date: LocalDateKey
  } | null>(null)

  const logFor = (habitId: string, date: LocalDateKey) =>
    data?.logs.find((log) => log.habitId === habitId && log.localDate === date)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-sm text-muted-foreground">
          Weekly targets are descriptive. Missing a day never resets anything;
          the counts below simply show the last seven days.
        </p>
        <Button onClick={() => setEditing('new')}>
          <Plus aria-hidden="true" /> Add habit
        </Button>
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {!data ? (
        <LoadingState />
      ) : data.habits.length === 0 ? (
        <EmptyState
          title="No habits yet"
          action={<Button onClick={() => setEditing('new')}>Add habit</Button>}
        >
          Add a habit you want to keep track of, such as a workout, reading, or
          a learning session.
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {data.habits.map((habit) => {
            const summary = summarizeHabit(habit, data.logs, dates)
            const todayLog = logFor(habit.id, today)
            return (
              <li key={habit.id}>
                <Card
                  className={cn(
                    'space-y-4 p-4 md:p-5',
                    !habit.enabled && 'bg-muted/50',
                  )}
                >
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-sans text-base font-semibold">
                        {habit.name}
                        {!habit.enabled && (
                          <span className="ml-2 text-xs font-medium text-muted-foreground">
                            Paused
                          </span>
                        )}
                      </h3>
                      {habit.description && (
                        <p className="text-sm text-muted-foreground">
                          {habit.description}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-muted-foreground">
                        Done on {summary.done} of the last 7 days · target{' '}
                        {habit.targetPerWeek} per week
                      </p>
                    </div>
                    {habit.enabled && (
                      <Button
                        size="sm"
                        variant={
                          todayLog?.status === 'done' ? 'outline' : 'default'
                        }
                        onClick={() =>
                          run(() =>
                            todayLog?.status === 'done'
                              ? habitRepo.deleteHabitLog(habit.id, today)
                              : habitRepo.setHabitLog(
                                  habit.id,
                                  today,
                                  'done',
                                  todayLog?.note,
                                ),
                          )
                        }
                        aria-pressed={todayLog?.status === 'done'}
                      >
                        <Check aria-hidden="true" />
                        {/* Name stays in the accessible label while matching the visible text. */}
                        <span className="sr-only">{habit.name}: </span>{' '}
                        {todayLog?.status === 'done'
                          ? 'Done today'
                          : 'Mark done today'}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${habit.name}`}
                      onClick={() => setEditing(habit)}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${habit.name}`}
                      onClick={() => setDeleting(habit)}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                  <ol
                    className="grid grid-cols-7 gap-1.5"
                    aria-label={`${habit.name}, last 7 days`}
                  >
                    {dates.map((date) => {
                      const log = logFor(habit.id, date)
                      const state = log
                        ? log.status === 'done'
                          ? 'done'
                          : 'skipped'
                        : 'no record'
                      return (
                        <li key={date}>
                          <button
                            type="button"
                            onClick={() => setLogging({ habit, date })}
                            aria-label={`${formatLocalDate(date)}: ${state}${log?.note ? ', has note' : ''}. Edit log`}
                            className={cn(
                              'flex h-14 w-full flex-col items-center justify-center gap-0.5 rounded-md border border-border text-xs transition-colors hover:bg-muted',
                              log?.status === 'done' &&
                                'border-sage bg-accent text-accent-foreground',
                              date === today && 'ring-1 ring-ring',
                            )}
                          >
                            <span aria-hidden="true">
                              {formatLocalDate(date, { weekday: 'narrow' })}
                            </span>
                            <span
                              aria-hidden="true"
                              className="grid h-4 place-items-center"
                            >
                              {log?.status === 'done' && (
                                <Check className="size-4" />
                              )}
                              {log?.status === 'skipped' && (
                                <Minus className="size-4 text-muted-foreground" />
                              )}
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ol>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add habit' : 'Edit habit'}
      >
        {editing !== null && (
          <HabitForm
            habit={editing === 'new' ? undefined : editing}
            onCancel={() => setEditing(null)}
            onSubmit={async (fields) => {
              const ok = await run(() =>
                editing === 'new'
                  ? habitRepo.createHabit(fields)
                  : habitRepo.updateHabit(editing.id, fields),
              )
              if (ok) setEditing(null)
            }}
          />
        )}
      </Dialog>

      <Dialog
        open={logging !== null}
        onClose={() => setLogging(null)}
        title={logging ? logging.habit.name : 'Habit log'}
        description={logging ? formatLocalDate(logging.date) : undefined}
      >
        {logging && (
          <HabitLogForm
            log={logFor(logging.habit.id, logging.date)}
            onCancel={() => setLogging(null)}
            onRemove={async () => {
              if (
                await run(() =>
                  habitRepo.deleteHabitLog(logging.habit.id, logging.date),
                )
              )
                setLogging(null)
            }}
            onSubmit={async (status, note) => {
              if (
                await run(() =>
                  habitRepo.setHabitLog(
                    logging.habit.id,
                    logging.date,
                    status,
                    note,
                  ),
                )
              )
                setLogging(null)
            }}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting?.name ?? 'habit'}?`}
        description="This also removes all of its logs. To keep them, edit the habit and pause it instead."
        confirmLabel="Delete habit"
        onConfirm={() => habitRepo.deleteHabit(deleting!.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  )
}

type HabitFields = Pick<
  HabitDefinition,
  'name' | 'description' | 'targetPerWeek' | 'enabled'
>

function HabitForm({
  habit,
  onSubmit,
  onCancel,
}: {
  habit?: HabitDefinition
  onSubmit: (fields: HabitFields) => Promise<void>
  onCancel: () => void
}) {
  const [name, setName] = useState(habit?.name ?? '')
  const [description, setDescription] = useState(habit?.description ?? '')
  const [target, setTarget] = useState(habit?.targetPerWeek ?? 5)
  const [enabled, setEnabled] = useState(habit?.enabled ?? true)
  const [error, setError] = useState<string>()

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault()
        const trimmed = name.trim()
        if (!trimmed) return setError('Enter a name.')
        if (trimmed.length > 60)
          return setError('Keep the name under 60 characters.')
        setError(undefined)
        await onSubmit({
          name: trimmed,
          description: description.trim(),
          targetPerWeek: target,
          enabled,
        })
      }}
    >
      <Field label="Name" htmlFor="habit-name" error={error}>
        <input
          className={cn(inputClass, 'h-10')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          {...fieldProps('habit-name', error)}
        />
      </Field>
      <Field label="Description" htmlFor="habit-description" optional>
        <input
          className={cn(inputClass, 'h-10')}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          {...fieldProps('habit-description')}
        />
      </Field>
      <Field
        label="Weekly target"
        htmlFor="habit-target"
        hint="Used only as a reference point, never to reset progress."
      >
        <select
          className={cn(inputClass, 'h-10')}
          value={target}
          onChange={(e) => setTarget(Number(e.target.value))}
          {...fieldProps(
            'habit-target',
            undefined,
            'Used only as a reference point.',
          )}
        >
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'day' : 'days'} per week
            </option>
          ))}
        </select>
      </Field>
      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
        />
        Active (uncheck to pause)
      </label>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{habit ? 'Save changes' : 'Add habit'}</Button>
      </div>
    </form>
  )
}

function HabitLogForm({
  log,
  onSubmit,
  onRemove,
  onCancel,
}: {
  log?: HabitLog
  onSubmit: (status: HabitStatus, note: string) => Promise<void>
  onRemove: () => Promise<void>
  onCancel: () => void
}) {
  const [status, setStatus] = useState<HabitStatus>(log?.status ?? 'done')
  const [note, setNote] = useState(log?.note ?? '')

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault()
        await onSubmit(status, note)
      }}
    >
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Status</legend>
        <div className="flex gap-4">
          {(['done', 'skipped'] as const).map((value) => (
            <label key={value} className="flex h-10 items-center gap-2 text-sm">
              <input
                type="radio"
                name="habit-status"
                className="size-4 accent-primary"
                checked={status === value}
                onChange={() => setStatus(value)}
              />
              {value === 'done' ? 'Done' : 'Skipped'}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Note" htmlFor="habit-note" optional>
        <textarea
          rows={3}
          className={cn(inputClass, 'py-2')}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          {...fieldProps('habit-note')}
        />
      </Field>
      <div className="flex flex-wrap justify-between gap-3 pt-2">
        {log ? (
          <Button variant="ghost" onClick={onRemove}>
            Remove log
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">Save</Button>
        </div>
      </div>
    </form>
  )
}
