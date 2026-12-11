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
import * as workoutRepo from '@/database/repositories/workoutRepository'
import type { WorkoutIntensity, WorkoutLog } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { formatLocalDate } from '@/lib/date'
import { cn } from '@/lib/utils'
import type { DraftErrors } from '@/services/routine/routine'
import {
  describeWorkout,
  draftToWorkoutFields,
  intensityLabels,
  validateWorkoutDraft,
  workoutToDraft,
  type WorkoutDraft,
} from '@/services/routine/workout'
import { useRecentWorkouts } from './hooks'

const PAGE_SIZE = 20

export function WorkoutsView() {
  const today = useToday()
  const [limit, setLimit] = useState(PAGE_SIZE)
  const data = useRecentWorkouts(limit)
  const { error, run } = useAction()
  const [editing, setEditing] = useState<WorkoutLog | 'new' | null>(null)
  const [deleting, setDeleting] = useState<WorkoutLog | null>(null)

  const groups = new Map<string, WorkoutLog[]>()
  for (const log of data?.items ?? [])
    groups.set(log.localDate, [...(groups.get(log.localDate) ?? []), log])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-sm text-muted-foreground">
          Log the exercises you chose. Clarisca does not prescribe training,
          medical, or rehabilitation programmes.
        </p>
        <Button onClick={() => setEditing('new')}>
          <Plus aria-hidden="true" /> Log workout
        </Button>
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {!data ? (
        <LoadingState />
      ) : data.total === 0 ? (
        <EmptyState
          title="No workouts logged yet"
          action={
            <Button onClick={() => setEditing('new')}>Log workout</Button>
          }
        >
          Record an exercise with optional sets, reps, load, and duration.
        </EmptyState>
      ) : (
        <>
          {[...groups].map(([date, logs]) => (
            <section key={date} aria-labelledby={`workouts-${date}`}>
              <h3
                id={`workouts-${date}`}
                className="mb-2 font-sans text-sm font-semibold text-muted-foreground"
              >
                {formatLocalDate(date, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </h3>
              <ul className="space-y-2">
                {logs.map((log) => (
                  <li key={log.id}>
                    <Card className="flex items-start gap-3 p-3 md:p-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{log.exercise}</p>
                        {describeWorkout(log) && (
                          <p className="text-sm text-muted-foreground">
                            {describeWorkout(log)}
                          </p>
                        )}
                        {log.notes && (
                          <p className="mt-1 text-sm whitespace-pre-line">
                            {log.notes}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${log.exercise}`}
                        onClick={() => setEditing(log)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${log.exercise}`}
                        onClick={() => setDeleting(log)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>
              Showing {data.items.length} of {data.total}
            </span>
            {data.items.length < data.total && (
              <Button
                variant="outline"
                onClick={() => setLimit((n) => n + PAGE_SIZE)}
              >
                Show older workouts
              </Button>
            )}
          </div>
        </>
      )}

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Log workout' : 'Edit workout'}
      >
        {editing !== null && (
          <WorkoutForm
            initial={workoutToDraft(
              editing === 'new' ? undefined : editing,
              today,
            )}
            submitLabel={editing === 'new' ? 'Save workout' : 'Save changes'}
            onCancel={() => setEditing(null)}
            onSubmit={async (draft) => {
              const fields = draftToWorkoutFields(draft)
              const ok = await run(() =>
                editing === 'new'
                  ? workoutRepo.createWorkout(fields)
                  : workoutRepo.updateWorkout(editing.id, fields),
              )
              if (ok) setEditing(null)
            }}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting?.exercise ?? 'workout'}?`}
        description="This workout entry will be removed from your history."
        confirmLabel="Delete workout"
        onConfirm={() => workoutRepo.deleteWorkout(deleting!.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  )
}

function WorkoutForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial: WorkoutDraft
  submitLabel: string
  onSubmit: (draft: WorkoutDraft) => Promise<void>
  onCancel: () => void
}) {
  const [draft, setDraft] = useState(initial)
  const [errors, setErrors] = useState<DraftErrors<WorkoutDraft>>({})
  const input = (
    key: keyof WorkoutDraft,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
    optional = true,
  ) => (
    <Field
      label={label}
      htmlFor={`workout-${key}`}
      error={errors[key]}
      optional={optional}
    >
      <input
        className={cn(inputClass, 'h-12')}
        value={draft[key]}
        onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
        {...props}
        {...fieldProps(`workout-${key}`, errors[key])}
      />
    </Field>
  )

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault()
        const found = validateWorkoutDraft(draft)
        setErrors(found)
        if (Object.keys(found).length === 0) await onSubmit(draft)
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {input('exercise', 'Exercise', { autoComplete: 'off' }, false)}
        {input('localDate', 'Date', { type: 'date' }, false)}
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {input('sets', 'Sets', {
          type: 'number',
          inputMode: 'numeric',
          min: 0,
        })}
        {input('reps', 'Reps', {
          type: 'number',
          inputMode: 'numeric',
          min: 0,
        })}
        {input('loadKg', 'Load (kg)', {
          type: 'number',
          inputMode: 'decimal',
          min: 0,
          step: 0.5,
        })}
        {input('durationMinutes', 'Minutes', {
          type: 'number',
          inputMode: 'numeric',
          min: 0,
        })}
      </div>
      <Field label="Intensity" htmlFor="workout-intensity" optional>
        <select
          {...fieldProps('workout-intensity')}
          className={cn(inputClass, 'h-12')}
          value={draft.intensity}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              intensity: e.target.value as WorkoutDraft['intensity'],
            }))
          }
        >
          <option value="">Not recorded</option>
          {(Object.keys(intensityLabels) as WorkoutIntensity[]).map((k) => (
            <option key={k} value={k}>
              {intensityLabels[k]}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="Notes"
        htmlFor="workout-notes"
        error={errors.notes}
        optional
      >
        <textarea
          rows={3}
          className={cn(inputClass, 'py-3')}
          value={draft.notes}
          onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
          {...fieldProps('workout-notes', errors.notes)}
        />
      </Field>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  )
}
