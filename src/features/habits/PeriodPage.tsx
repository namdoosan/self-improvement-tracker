import { CalendarHeart, Info, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import {
  MonthlyCalendar,
  type DayAppearance,
} from '@/components/shared/MonthlyCalendar'
import { PageHeader } from '@/components/shared/PageHeader'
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
import { SegmentedControl } from '@/components/ui/segmented-control'
import * as periodRepo from '@/database/repositories/periodRepository'
import type { PeriodFlow, PeriodLog, PeriodSymptom } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import {
  daysBetween,
  formatLocalDate,
  monthOf,
  type LocalDateKey,
} from '@/lib/date'
import { cn } from '@/lib/utils'
import {
  cycleDay,
  cycleDayStatus,
  estimateCycle,
  periodLength,
  type CycleDayStatus,
} from '@/services/habits/cycle'
import { usePeriods } from './hooks'
import { flowLabels, symptomLabels } from './labels'

const looks: Record<CycleDayStatus, DayAppearance> = {
  period: { label: 'period (logged)', className: 'bg-period-fg text-card' },
  predicted: {
    label: 'predicted period (estimate)',
    className: 'border-2 border-dashed border-period-fg text-period-fg',
  },
  fertile: {
    label: 'fertile window (estimate)',
    className: 'bg-water-bg text-water-fg',
    mark: <span className="text-[8px]">◆</span>,
  },
}

const shortDate = (d: LocalDateKey) =>
  formatLocalDate(d, { day: 'numeric', month: 'short' })

type Editing = { period?: PeriodLog; startDate: LocalDateKey } | null

export function PeriodPage() {
  const today = useToday()
  const periods = usePeriods()
  const [month, setMonth] = useState(monthOf(today))
  const [editing, setEditing] = useState<Editing>(null)
  const [deleting, setDeleting] = useState<PeriodLog | null>(null)
  const { error, run } = useAction()

  const header = (
    <PageHeader
      title="Period tracker"
      description="Private to this device. Estimates come only from what you log."
      back={{ to: '/habits', label: 'My Habit Tracker' }}
    />
  )
  if (!periods)
    return (
      <>
        {header}
        <LoadingState />
      </>
    )

  const estimate = estimateCycle(periods)
  const ongoing = periods.find((p) => !p.endDate)
  const day = cycleDay(estimate, today)
  const daysToNext = estimate ? daysBetween(today, estimate.nextStart) : 0

  const openDay = (date: LocalDateKey) => {
    const period = periods.find(
      (p) => date >= p.startDate && date <= (p.endDate ?? today),
    )
    if (period) setEditing({ period, startDate: period.startDate })
    else if (date <= today) setEditing({ startDate: date })
  }

  return (
    <>
      {header}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className="space-y-4">
          <Card className="flex items-center gap-4 bg-period-bg text-period-fg">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-card">
              <CalendarHeart className="size-6" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              {!estimate ? (
                <>
                  <h2 className="text-lg font-extrabold">No periods logged</h2>
                  <p className="text-sm font-semibold">
                    Log your last period to see estimates.
                  </p>
                </>
              ) : ongoing ? (
                <>
                  <h2 className="text-lg font-extrabold">
                    Period day {daysBetween(ongoing.startDate, today) + 1}
                  </h2>
                  <p className="text-sm font-semibold">
                    Started {shortDate(ongoing.startDate)}. Add an end date when
                    it finishes.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold">Estimated next period</p>
                  <h2 className="text-lg font-extrabold">
                    {daysToNext > 0
                      ? `In about ${daysToNext} ${daysToNext === 1 ? 'day' : 'days'}`
                      : daysToNext === 0
                        ? 'Around today'
                        : 'May be late or not logged yet'}
                  </h2>
                  <p className="text-sm font-semibold">
                    Around {shortDate(estimate.nextStart)}
                    {day !== undefined && ` · Cycle day ${day}`}
                  </p>
                </>
              )}
            </div>
          </Card>

          <div className="flex flex-wrap gap-3">
            {ongoing ? (
              <Button
                onClick={() =>
                  run(() =>
                    periodRepo.updatePeriod(
                      ongoing.id,
                      { ...ongoing, endDate: today },
                      today,
                    ),
                  )
                }
              >
                End period today
              </Button>
            ) : (
              <Button onClick={() => setEditing({ startDate: today })}>
                <Plus aria-hidden="true" /> Log period
              </Button>
            )}
          </div>

          <Card>
            <MonthlyCalendar
              month={month}
              onMonthChange={setMonth}
              today={today}
              onSelect={openDay}
              appearance={(date) => {
                const status = cycleDayStatus(date, periods, estimate, today)
                return status ? looks[status] : null
              }}
            />
            <ul
              aria-label="Legend"
              className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[13px] font-semibold"
            >
              {(Object.keys(looks) as CycleDayStatus[]).map((key) => (
                <li key={key} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'relative grid size-5 place-items-center rounded-full',
                      looks[key].className,
                    )}
                  >
                    {looks[key].mark}
                  </span>
                  {key === 'period'
                    ? 'Period'
                    : key === 'fertile'
                      ? 'Fertile window (estimate)'
                      : 'Predicted (estimate)'}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[13px] text-muted-foreground">
              Tap a day to log a period that started then, or to edit one.
            </p>
          </Card>
        </div>

        <div className="space-y-4">
          {estimate && (
            <Card className="space-y-3">
              <h2 className="text-lg font-bold">Cycle summary</h2>
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-md bg-muted px-3 py-2.5">
                  <dt className="text-[13px] font-semibold text-muted-foreground">
                    Average cycle
                  </dt>
                  <dd className="text-[22px] font-extrabold">
                    {estimate.cycleDays} days
                  </dd>
                </div>
                <div className="rounded-md bg-muted px-3 py-2.5">
                  <dt className="text-[13px] font-semibold text-muted-foreground">
                    Average period
                  </dt>
                  <dd className="text-[22px] font-extrabold">
                    {estimate.periodDays} days
                  </dd>
                </div>
              </dl>
              <p className="flex gap-2 text-[13px] text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  {estimate.basedOnCycles === 0
                    ? 'Using a typical 28-day cycle until you log at least two periods.'
                    : `Based on your last ${estimate.basedOnCycles} ${estimate.basedOnCycles === 1 ? 'cycle' : 'cycles'}.`}{' '}
                  These dates are estimates, not medical advice, and must not be
                  used as contraception.
                </span>
              </p>
            </Card>
          )}

          <Card className="space-y-3">
            <h2 className="text-lg font-bold">History</h2>
            {periods.length === 0 ? (
              <EmptyState title="Nothing logged yet" className="shadow-none">
                Your periods will be listed here.
              </EmptyState>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {periods.map((p) => (
                  <li
                    key={p.id}
                    className="flex min-h-16 items-center gap-2 py-2"
                  >
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block font-bold">
                        {shortDate(p.startDate)}
                        {p.endDate
                          ? ` – ${shortDate(p.endDate)}`
                          : ' – ongoing'}
                      </span>
                      <span className="block text-[13px] text-muted-foreground">
                        {[
                          periodLength(p) && `${periodLength(p)} days`,
                          `${flowLabels[p.flow]} flow`,
                          p.symptoms.map((s) => symptomLabels[s]).join(', '),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit period from ${formatLocalDate(p.startDate)}`}
                      onClick={() =>
                        setEditing({ period: p, startDate: p.startDate })
                      }
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete period from ${formatLocalDate(p.startDate)}`}
                      onClick={() => setDeleting(p)}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.period ? 'Edit period' : 'Log period'}
      >
        {editing && (
          <PeriodForm
            initial={editing}
            today={today}
            onDone={() => setEditing(null)}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this period log?"
        description="It is removed from your history and estimates. This cannot be undone."
        confirmLabel="Delete"
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (deleting) await periodRepo.deletePeriod(deleting.id)
        }}
      />
    </>
  )
}

function PeriodForm({
  initial,
  today,
  onDone,
}: {
  initial: NonNullable<Editing>
  today: LocalDateKey
  onDone: () => void
}) {
  const { error, run } = useAction()
  const p = initial.period
  const [startDate, setStartDate] = useState(initial.startDate)
  const [endDate, setEndDate] = useState(p?.endDate ?? '')
  const [flow, setFlow] = useState<PeriodFlow>(p?.flow ?? 'medium')
  const [symptoms, setSymptoms] = useState<PeriodSymptom[]>(p?.symptoms ?? [])
  const [note, setNote] = useState(p?.note ?? '')

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const fields = {
          startDate,
          endDate: endDate || undefined,
          flow,
          symptoms,
          note,
        }
        const ok = await run(() =>
          p
            ? periodRepo.updatePeriod(p.id, fields, today)
            : periodRepo.createPeriod(fields, today),
        )
        if (ok) onDone()
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Start date" htmlFor="period-start">
          <input
            {...fieldProps('period-start')}
            type="date"
            required
            max={today}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={cn(inputClass, 'h-12')}
          />
        </Field>
        <Field label="End date" htmlFor="period-end" optional>
          <input
            {...fieldProps('period-end')}
            type="date"
            min={startDate}
            max={today}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={cn(inputClass, 'h-12')}
          />
        </Field>
      </div>
      <div className="space-y-1.5">
        <p className="text-sm font-medium">Flow</p>
        <SegmentedControl
          label="Flow"
          name="period-flow"
          value={flow}
          options={(Object.keys(flowLabels) as PeriodFlow[]).map((f) => ({
            value: f,
            label: flowLabels[f],
          }))}
          onChange={setFlow}
        />
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">
          Symptoms{' '}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(symptomLabels) as PeriodSymptom[]).map((s) => (
            <label
              key={s}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold has-checked:border-primary has-checked:bg-secondary has-checked:text-secondary-foreground has-focus-visible:outline-3 has-focus-visible:outline-ring"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={symptoms.includes(s)}
                onChange={(e) =>
                  setSymptoms((current) =>
                    e.target.checked
                      ? [...current, s]
                      : current.filter((x) => x !== s),
                  )
                }
              />
              {symptoms.includes(s) && <span aria-hidden="true">✓</span>}
              {symptomLabels[s]}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Note" htmlFor="period-note" optional>
        <textarea
          {...fieldProps('period-note')}
          rows={2}
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={cn(inputClass, 'py-3')}
        />
      </Field>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <div className="flex justify-end gap-3 pt-1">
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  )
}
