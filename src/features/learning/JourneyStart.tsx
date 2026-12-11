import { useState } from 'react'
import { ErrorMessage } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { inputClass } from '@/components/ui/field-props'
import {
  setSetting,
  SETTING_KEYS,
} from '@/database/repositories/settingsRepository'
import { useAction } from '@/hooks/useAction'
import { isLocalDateKey, type LocalDateKey } from '@/lib/date'
import { cn } from '@/lib/utils'

interface JourneyStartProps {
  current: LocalDateKey | null
  today: LocalDateKey
  submitLabel: string
}

/** Choose or change the date of Day 1. Progress is stored per lesson, so changing it loses nothing. */
export function JourneyStart({
  current,
  today,
  submitLabel,
}: JourneyStartProps) {
  const [date, setDate] = useState(current ?? today)
  const [invalid, setInvalid] = useState(false)
  const { error, run } = useAction()

  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (!isLocalDateKey(date)) return setInvalid(true)
        setInvalid(false)
        void run(() => setSetting(SETTING_KEYS.curriculumStartDate, date))
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="journey-start" className="block text-sm font-medium">
          Day 1 starts on
        </label>
        <input
          id="journey-start"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? 'journey-start-error' : undefined}
          className={cn(inputClass, 'h-12 w-auto')}
        />
      </div>
      <Button type="submit">{submitLabel}</Button>
      {invalid && (
        <p id="journey-start-error" className="w-full text-sm text-destructive">
          Choose a valid date.
        </p>
      )}
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </form>
  )
}
