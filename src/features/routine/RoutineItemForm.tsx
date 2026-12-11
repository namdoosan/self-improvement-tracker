import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { fieldProps, inputClass } from '@/components/ui/field-props'
import type {
  RoutineCategory,
  RoutineMode,
  RoutineTemplate,
} from '@/database/schema'
import {
  WEEKDAYS_MONDAY_FIRST,
  weekdayShortName,
  type Weekday,
} from '@/lib/date'
import { cn } from '@/lib/utils'
import {
  validateRoutineDraft,
  type DraftErrors,
  type RoutineDraft,
} from '@/services/routine/routine'
import { categoryLabels } from './labels'

interface RoutineItemFormProps {
  item?: RoutineTemplate
  mode: RoutineMode
  onSubmit: (draft: RoutineDraft) => Promise<boolean>
  onCancel: () => void
}

function toDraft(
  item: RoutineTemplate | undefined,
  mode: RoutineMode,
): RoutineDraft {
  return {
    title: item?.title ?? '',
    description: item?.description ?? '',
    category: item?.category ?? 'other',
    daysOfWeek: item?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6],
    enabled: item?.enabled ?? true,
    mode: item?.mode ?? mode,
    startTime: item?.startTime ?? '',
    endTime: item?.endTime ?? '',
    targetMinutes: item?.targetMinutes ? String(item.targetMinutes) : '',
  }
}

export function RoutineItemForm({
  item,
  mode,
  onSubmit,
  onCancel,
}: RoutineItemFormProps) {
  const [draft, setDraft] = useState(() => toDraft(item, mode))
  const [errors, setErrors] = useState<DraftErrors<RoutineDraft>>({})
  const set = <K extends keyof RoutineDraft>(key: K, value: RoutineDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))

  function toggleDay(day: Weekday) {
    set(
      'daysOfWeek',
      draft.daysOfWeek.includes(day)
        ? draft.daysOfWeek.filter((d) => d !== day)
        : [...draft.daysOfWeek, day],
    )
  }

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault()
        const found = validateRoutineDraft(draft)
        setErrors(found)
        if (Object.keys(found).length === 0) await onSubmit(draft)
      }}
    >
      <Field label="Title" htmlFor="routine-title" error={errors.title}>
        <input
          className={cn(inputClass, 'h-12')}
          value={draft.title}
          onChange={(e) => set('title', e.target.value)}
          {...fieldProps('routine-title', errors.title)}
        />
      </Field>
      <Field label="Description" htmlFor="routine-description" optional>
        <textarea
          rows={2}
          className={cn(inputClass, 'py-3')}
          value={draft.description}
          onChange={(e) => set('description', e.target.value)}
          {...fieldProps('routine-description')}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field
          label="Start"
          htmlFor="routine-start"
          error={errors.startTime}
          optional
        >
          <input
            type="time"
            className={cn(inputClass, 'h-12')}
            value={draft.startTime}
            onChange={(e) => set('startTime', e.target.value)}
            {...fieldProps('routine-start', errors.startTime)}
          />
        </Field>
        <Field
          label="End"
          htmlFor="routine-end"
          error={errors.endTime}
          optional
        >
          <input
            type="time"
            className={cn(inputClass, 'h-12')}
            value={draft.endTime}
            onChange={(e) => set('endTime', e.target.value)}
            {...fieldProps('routine-end', errors.endTime)}
          />
        </Field>
        <Field
          label="Target minutes"
          htmlFor="routine-minutes"
          error={errors.targetMinutes}
          optional
        >
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={600}
            className={cn(inputClass, 'h-12')}
            value={draft.targetMinutes}
            onChange={(e) => set('targetMinutes', e.target.value)}
            {...fieldProps('routine-minutes', errors.targetMinutes)}
          />
        </Field>
      </div>
      <Field label="Category" htmlFor="routine-category">
        <select
          className={cn(inputClass, 'h-12')}
          value={draft.category}
          onChange={(e) => set('category', e.target.value as RoutineCategory)}
          {...fieldProps('routine-category')}
        >
          {(Object.keys(categoryLabels) as RoutineCategory[]).map(
            (category) => (
              <option key={category} value={category}>
                {categoryLabels[category]}
              </option>
            ),
          )}
        </select>
      </Field>
      <fieldset
        aria-describedby={errors.daysOfWeek ? 'routine-days-error' : undefined}
      >
        <legend className="mb-1.5 text-sm font-medium">Days</legend>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS_MONDAY_FIRST.map((day) => (
            <label
              key={day}
              className="flex h-10 min-w-12 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-border px-2 text-sm has-checked:border-primary has-checked:bg-secondary has-checked:font-semibold has-checked:text-secondary-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={draft.daysOfWeek.includes(day)}
                onChange={() => toggleDay(day)}
              />
              {weekdayShortName(day)}
            </label>
          ))}
        </div>
        {errors.daysOfWeek && (
          <p
            id="routine-days-error"
            className="mt-1.5 text-sm text-destructive"
          >
            {errors.daysOfWeek}
          </p>
        )}
      </fieldset>
      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          checked={draft.enabled}
          onChange={(e) => set('enabled', e.target.checked)}
        />
        Enabled
      </label>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{item ? 'Save changes' : 'Add item'}</Button>
      </div>
    </form>
  )
}
