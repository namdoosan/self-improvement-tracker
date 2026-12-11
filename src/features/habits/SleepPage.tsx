import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { BarChart } from '@/components/shared/BarChart'
import { Mascot } from '@/components/shared/Mascot'
import { PageHeader } from '@/components/shared/PageHeader'
import { ErrorMessage, LoadingState } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { fieldProps, inputClass } from '@/components/ui/field-props'
import { SegmentedControl } from '@/components/ui/segmented-control'
import * as sleepRepo from '@/database/repositories/sleepRepository'
import type { SleepLog, SleepQuality } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { addDays, formatLocalDate, isLocalDateKey } from '@/lib/date'
import { cn } from '@/lib/utils'
import {
  formatDuration,
  sleepMinutes,
  validateSleepTimes,
} from '@/services/habits/sleep'
import { useSleep } from './hooks'
import { qualityLabels } from './labels'

const QUALITIES = [1, 2, 3, 4, 5] as const

export function SleepPage() {
  const today = useToday()
  const from = addDays(today, -13)
  const logs = useSleep(from, today)
  const [date, setDate] = useState(today)
  const { error, run } = useAction()

  const header = (
    <PageHeader
      title="Sleep"
      description="Log the night you woke up from."
      back={{ to: '/habits', label: 'My Habit Tracker' }}
    />
  )
  if (!logs)
    return (
      <>
        {header}
        <LoadingState />
      </>
    )

  const last = logs.find((l) => l.localDate === today)
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6)
    const log = logs.find((l) => l.localDate === day)
    return {
      key: day,
      label: formatLocalDate(day, { weekday: 'narrow' }),
      longLabel: formatLocalDate(day),
      value: log?.durationMinutes ?? 0,
      display: log
        ? `${formatDuration(log.durationMinutes)}, ${qualityLabels[log.quality]}`
        : 'Not logged',
      highlight: day === today,
    }
  })
  const logged = week.filter((d) => d.value > 0)
  const average = logged.length
    ? Math.round(logged.reduce((s, d) => s + d.value, 0) / logged.length)
    : 0

  return (
    <>
      {header}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className="space-y-4">
          <Card className="flex items-center gap-4">
            <Mascot pose="sleepy" size={96} />
            <div>
              <h2 className="text-[13px] font-bold text-muted-foreground">
                Last night
              </h2>
              {last ? (
                <>
                  <p className="text-[30px] leading-9 font-extrabold">
                    {formatDuration(last.durationMinutes)}
                  </p>
                  <p className="text-sm font-semibold">
                    {qualityLabels[last.quality]} sleep · {last.bedtime}–
                    {last.wakeTime}
                  </p>
                </>
              ) : (
                <p className="text-lg font-bold">Not logged yet</p>
              )}
            </div>
          </Card>
          <SleepForm
            key={date}
            date={date}
            today={today}
            onDateChange={setDate}
            existing={logs.find((l) => l.localDate === date)}
          />
        </div>

        <Card className="space-y-3">
          <h2 className="text-lg font-bold">Last 7 days</h2>
          <p className="text-sm text-muted-foreground">
            {logged.length
              ? `Average ${formatDuration(average)} over ${logged.length} logged ${logged.length === 1 ? 'night' : 'nights'}.`
              : 'No nights logged this week yet.'}
          </p>
          <BarChart
            data={week}
            max={Math.max(...week.map((d) => d.value))}
            goal={8 * 60}
            caption="Hours of sleep per night, last 7 days"
            barClassName="bg-sleep-fg"
          />
          <p className="text-[13px] text-muted-foreground">
            Dashed line: 8 hours, for reference.
          </p>
          <ul className="divide-y divide-border-subtle">
            {logs
              .slice()
              .reverse()
              .map((log) => (
                <li
                  key={log.localDate}
                  className="flex min-h-14 items-center gap-3 py-1"
                >
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="font-bold">
                      {formatLocalDate(log.localDate, {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>{' '}
                    · {formatDuration(log.durationMinutes)} ·{' '}
                    {qualityLabels[log.quality]}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete sleep log for ${formatLocalDate(log.localDate)}`}
                    onClick={() =>
                      run(() => sleepRepo.deleteSleep(log.localDate))
                    }
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </>
  )
}

function SleepForm({
  date,
  today,
  onDateChange,
  existing,
}: {
  date: string
  today: string
  onDateChange: (date: string) => void
  existing?: SleepLog
}) {
  const { error, run } = useAction()
  const [bedtime, setBedtime] = useState(existing?.bedtime ?? '23:00')
  const [wakeTime, setWakeTime] = useState(existing?.wakeTime ?? '07:00')
  const [quality, setQuality] = useState<SleepQuality>(existing?.quality ?? 3)
  const [note, setNote] = useState(existing?.note ?? '')
  const [status, setStatus] = useState<string | null>(null)
  const timeError = validateSleepTimes(bedtime, wakeTime)

  return (
    <Card>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault()
          if (timeError) return
          if (
            await run(() =>
              sleepRepo.saveSleep(date, { bedtime, wakeTime, quality, note }),
            )
          )
            setStatus('Sleep log saved.')
        }}
      >
        <h2 className="text-lg font-bold">
          {existing ? 'Edit sleep log' : 'Log sleep'}
        </h2>
        <Field label="Woke up on" htmlFor="sleep-date">
          <input
            {...fieldProps('sleep-date')}
            type="date"
            max={today}
            value={date}
            onChange={(e) => {
              if (isLocalDateKey(e.target.value) && e.target.value <= today)
                onDateChange(e.target.value)
            }}
            className={cn(inputClass, 'h-12')}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Bedtime" htmlFor="sleep-bed">
            <input
              {...fieldProps('sleep-bed')}
              type="time"
              required
              value={bedtime}
              onChange={(e) => {
                setBedtime(e.target.value)
                setStatus(null)
              }}
              className={cn(inputClass, 'h-12')}
            />
          </Field>
          <Field label="Wake-up time" htmlFor="sleep-wake">
            <input
              {...fieldProps('sleep-wake', timeError ?? undefined)}
              type="time"
              required
              value={wakeTime}
              onChange={(e) => {
                setWakeTime(e.target.value)
                setStatus(null)
              }}
              className={cn(inputClass, 'h-12')}
            />
          </Field>
        </div>
        <p aria-live="polite" className="text-sm font-bold">
          {timeError ? (
            <span id="sleep-wake-error" className="text-destructive">
              {timeError}
            </span>
          ) : (
            <>Duration: {formatDuration(sleepMinutes(bedtime, wakeTime))}</>
          )}
        </p>
        <div className="space-y-1.5">
          <p className="text-sm font-medium" id="sleep-quality-label">
            Sleep quality: {qualityLabels[quality]}
          </p>
          <SegmentedControl
            label="Sleep quality, 1 (very poor) to 5 (great)"
            name="sleep-quality"
            value={String(quality)}
            options={QUALITIES.map((q) => ({
              value: String(q),
              label: String(q),
            }))}
            onChange={(v) => {
              setQuality(Number(v) as SleepQuality)
              setStatus(null)
            }}
          />
        </div>
        <Field label="Note" htmlFor="sleep-note" optional>
          <textarea
            {...fieldProps('sleep-note')}
            rows={2}
            maxLength={500}
            value={note}
            onChange={(e) => {
              setNote(e.target.value)
              setStatus(null)
            }}
            className={cn(inputClass, 'py-3')}
          />
        </Field>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <Button type="submit" className="w-full" disabled={Boolean(timeError)}>
          Save sleep log
        </Button>
        <output
          aria-live="polite"
          className="block text-center text-sm font-bold text-sage"
        >
          {status}
        </output>
      </form>
    </Card>
  )
}
