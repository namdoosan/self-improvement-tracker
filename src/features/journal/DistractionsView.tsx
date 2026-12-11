import { useLiveQuery } from 'dexie-react-hooks'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
  EmptyState,
  ErrorMessage,
  LoadingState,
} from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { fieldProps, inputClass } from '@/components/ui/field-props'
import * as focusRepo from '@/database/repositories/focusRepository'
import type { DistractionCategory } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { addDays, formatLocalDate } from '@/lib/date'
import { nowIso } from '@/lib/id'
import { cn } from '@/lib/utils'
import { distractionLabels } from './labels'

export function DistractionsView() {
  const today = useToday()
  const from = addDays(today, -6)
  const data = useLiveQuery(async () => {
    const [logs, intention] = await Promise.all([
      focusRepo.listDistractionsBetween(from, today),
      focusRepo.getDistractionIntention(),
    ])
    return { logs, intention: intention ?? null }
  }, [from, today])
  const { error, run } = useAction()

  if (!data) return <LoadingState />
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i))
  const totals = days.map((d) => ({
    date: d,
    minutes: data.logs
      .filter((l) => l.localDate === d)
      .reduce((s, l) => s + l.durationMinutes, 0),
  }))
  const todayTotal = totals[6].minutes
  const max = Math.max(1, data.intention ?? 0, ...totals.map((t) => t.minutes))

  return (
    <div className="space-y-6">
      <p className="max-w-2xl rounded-lg bg-secondary px-4 py-3 text-sm text-secondary-foreground">
        A browser app cannot see or block your other apps. These numbers are
        only what you choose to record, which can still help you notice
        patterns.
      </p>
      {error && <ErrorMessage>{error}</ErrorMessage>}

      <div className="grid gap-4 md:grid-cols-2">
        <LogForm
          today={today}
          onSubmit={(fields) => run(() => focusRepo.addDistraction(fields))}
        />
        <Card className="space-y-3">
          <h2 className="text-xl">Today</h2>
          <p>
            <span className="font-semibold">{todayTotal} minutes</span> recorded
            {data.intention !== null && (
              <span className="text-muted-foreground">
                {' '}
                · your intention: at most {data.intention} minutes
              </span>
            )}
          </p>
          <IntentionForm
            current={data.intention}
            onSave={(m) => run(() => focusRepo.setDistractionIntention(m))}
          />
        </Card>
      </div>

      <section aria-labelledby="week-trend" className="space-y-3">
        <h2 id="week-trend" className="text-xl">
          Last 7 days
        </h2>
        <table className="w-full text-sm">
          <caption className="sr-only">
            Self-reported distraction minutes per day
          </caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Minutes</th>
            </tr>
          </thead>
          <tbody>
            {totals.map((t) => (
              <tr key={t.date}>
                <th
                  scope="row"
                  className="w-28 py-1.5 pr-3 text-left font-normal text-muted-foreground"
                >
                  {formatLocalDate(t.date, {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}
                </th>
                <td className="py-1.5">
                  <div className="flex flex-row-reverse items-center gap-3">
                    {t.minutes} min
                    <div
                      className="h-3 flex-1 rounded-full bg-muted"
                      aria-hidden="true"
                    >
                      <div
                        className="h-3 rounded-full bg-sage"
                        style={{ width: `${(t.minutes / max) * 100}%` }}
                      />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="distraction-log" className="space-y-3">
        <h2 id="distraction-log" className="text-xl">
          Entries this week
        </h2>
        {data.logs.length === 0 ? (
          <EmptyState title="Nothing recorded this week" />
        ) : (
          <ul className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-card">
            {data.logs.map((log) => (
              <li
                key={log.id}
                className="flex items-center gap-3 px-4 py-2.5 text-sm"
              >
                <span className="w-28 shrink-0 text-muted-foreground">
                  {formatLocalDate(log.localDate, {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
                <span className="min-w-0 flex-1 truncate">
                  {distractionLabels[log.category]} · {log.durationMinutes} min
                  {log.note ? ` · ${log.note}` : ''}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9"
                  aria-label="Delete this entry"
                  onClick={() => run(() => focusRepo.deleteDistraction(log.id))}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function LogForm({
  today,
  onSubmit,
}: {
  today: string
  onSubmit: (f: {
    localDate: string
    occurredAt: string
    category: DistractionCategory
    durationMinutes: number
    note?: string
  }) => Promise<boolean>
}) {
  const [category, setCategory] = useState<DistractionCategory>('social-media')
  const [minutes, setMinutes] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string>()

  return (
    <Card>
      <form
        noValidate
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault()
          const value = Number(minutes)
          if (!Number.isInteger(value) || value < 1 || value > 1440)
            return setError('Enter whole minutes from 1 to 1440.')
          setError(undefined)
          if (
            await onSubmit({
              localDate: today,
              occurredAt: nowIso(),
              category,
              durationMinutes: value,
              note,
            })
          ) {
            setMinutes('')
            setNote('')
          }
        }}
      >
        <h2 className="text-xl">Record a distraction</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type" htmlFor="distraction-category">
            <select
              className={cn(inputClass, 'h-12')}
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as DistractionCategory)
              }
              {...fieldProps('distraction-category')}
            >
              {(Object.keys(distractionLabels) as DistractionCategory[]).map(
                (c) => (
                  <option key={c} value={c}>
                    {distractionLabels[c]}
                  </option>
                ),
              )}
            </select>
          </Field>
          <Field label="Minutes" htmlFor="distraction-minutes" error={error}>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              className={cn(inputClass, 'h-12')}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              {...fieldProps('distraction-minutes', error)}
            />
          </Field>
        </div>
        <Field label="Note" htmlFor="distraction-note" optional>
          <input
            className={cn(inputClass, 'h-12')}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            {...fieldProps('distraction-note')}
          />
        </Field>
        <Button type="submit">Add entry</Button>
      </form>
    </Card>
  )
}

function IntentionForm({
  current,
  onSave,
}: {
  current: number | null
  onSave: (m: number | null) => Promise<boolean>
}) {
  const [value, setValue] = useState(current === null ? '' : String(current))
  const minutes = Number(value)
  const valid =
    value === '' ||
    (Number.isInteger(minutes) && minutes >= 0 && minutes <= 1440)
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) void onSave(value === '' ? null : minutes)
      }}
    >
      <div className="space-y-1">
        <label
          htmlFor="distraction-intention"
          className="block text-xs font-medium"
        >
          Daily intention (minutes, optional)
        </label>
        <input
          id="distraction-intention"
          type="number"
          inputMode="numeric"
          min={0}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={!valid || undefined}
          className={cn(inputClass, 'h-12 w-32')}
        />
      </div>
      <Button type="submit" variant="outline" disabled={!valid}>
        Save intention
      </Button>
    </form>
  )
}
