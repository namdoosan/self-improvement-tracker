import type { WorkoutIntensity, WorkoutLog } from '@/database/schema'
import { isLocalDateKey } from '@/lib/date'
import type { DraftErrors } from './routine'

export interface WorkoutDraft {
  localDate: string
  exercise: string
  sets: string
  reps: string
  loadKg: string
  durationMinutes: string
  /** '' when not recorded. */
  intensity: WorkoutIntensity | ''
  notes: string
}

function checkNumber(
  value: string,
  max: number,
  integer: boolean,
): string | undefined {
  if (!value.trim()) return undefined
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0 || n > max)
    return `Use a number between 0 and ${max}.`
  if (integer && !Number.isInteger(n)) return 'Use a whole number.'
  return undefined
}

export function validateWorkoutDraft(
  draft: WorkoutDraft,
): DraftErrors<WorkoutDraft> {
  const errors: DraftErrors<WorkoutDraft> = {}
  if (!isLocalDateKey(draft.localDate))
    errors.localDate = 'Choose a valid date.'
  const exercise = draft.exercise.trim()
  if (!exercise) errors.exercise = 'Enter the exercise name.'
  else if (exercise.length > 100)
    errors.exercise = 'Keep the name under 100 characters.'
  const sets = checkNumber(draft.sets, 100, true)
  const reps = checkNumber(draft.reps, 1000, true)
  const load = checkNumber(draft.loadKg, 1000, false)
  const duration = checkNumber(draft.durationMinutes, 600, true)
  if (sets) errors.sets = sets
  if (reps) errors.reps = reps
  if (load) errors.loadKg = load
  if (duration) errors.durationMinutes = duration
  if (draft.notes.length > 1000)
    errors.notes = 'Keep notes under 1000 characters.'
  return errors
}

export const intensityLabels: Record<WorkoutIntensity, string> = {
  easy: 'Easy',
  moderate: 'Moderate',
  hard: 'Hard',
}

const optionalNumber = (value: string) =>
  value.trim() ? Number(value) : undefined

export function draftToWorkoutFields(
  draft: WorkoutDraft,
): Omit<WorkoutLog, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    localDate: draft.localDate,
    exercise: draft.exercise.trim(),
    sets: optionalNumber(draft.sets),
    reps: optionalNumber(draft.reps),
    loadKg: optionalNumber(draft.loadKg),
    durationMinutes: optionalNumber(draft.durationMinutes),
    intensity: draft.intensity || undefined,
    notes: draft.notes.trim() || undefined,
  }
}

export function workoutToDraft(
  log?: WorkoutLog,
  defaultDate = '',
): WorkoutDraft {
  const text = (n?: number) => (n === undefined ? '' : String(n))
  return {
    localDate: log?.localDate ?? defaultDate,
    exercise: log?.exercise ?? '',
    sets: text(log?.sets),
    reps: text(log?.reps),
    loadKg: text(log?.loadKg),
    durationMinutes: text(log?.durationMinutes),
    intensity: log?.intensity ?? '',
    notes: log?.notes ?? '',
  }
}

export function describeWorkout(
  log: Pick<
    WorkoutLog,
    'sets' | 'reps' | 'loadKg' | 'durationMinutes' | 'intensity'
  >,
): string {
  const parts: string[] = []
  if (log.sets && log.reps) parts.push(`${log.sets} × ${log.reps}`)
  else if (log.sets) parts.push(`${log.sets} sets`)
  else if (log.reps) parts.push(`${log.reps} reps`)
  if (log.loadKg !== undefined) parts.push(`${log.loadKg} kg`)
  if (log.durationMinutes) parts.push(`${log.durationMinutes} min`)
  if (log.intensity) parts.push(intensityLabels[log.intensity])
  return parts.join(' · ')
}
