import { useState } from 'react'
import { Link } from 'react-router'
import { BarChart, type BarDatum } from '@/components/shared/BarChart'
import { MeterList } from '@/components/shared/MeterList'
import { EmptyState, LoadingState } from '@/components/shared/StateMessages'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { useTracker } from '@/features/habits/hooks'
import {
  formatLocalDate,
  monthOf,
  shiftMonth,
  startOfWeek,
  type LocalDateKey,
} from '@/lib/date'
import { lastNDays, lastNWeeks } from '@/services/analytics/analytics'
import { trackerConsistency, type TrackerDay } from '@/services/habits/daily'

type Range = '7' | '30' | '90' | '365'

const rangeLabels: Record<Range, string> = {
  '7': 'last 7 days',
  '30': 'last 30 days',
  '90': 'last 3 months',
  '365': 'last year',
}

/** Daily bars for a week, weekly bars up to 3 months, monthly bars for a year. */
function trendBars(
  range: Range,
  today: LocalDateKey,
  perDay: TrackerDay[],
): BarDatum[] {
  const bar = (
    key: string,
    label: string,
    longLabel: string,
    value: number,
  ) => ({
    key,
    label,
    longLabel,
    value,
    display: `${value} ${value === 1 ? 'item' : 'items'} done`,
  })
  const sum = (match: (d: LocalDateKey) => boolean) =>
    perDay.filter((d) => match(d.date)).reduce((s, d) => s + d.done, 0)

  if (range === '7')
    return lastNDays(today, 7).map((d) =>
      bar(
        d,
        formatLocalDate(d, { weekday: 'narrow' }),
        formatLocalDate(d, { weekday: 'long', day: 'numeric', month: 'long' }),
        sum((x) => x === d),
      ),
    )
  if (range === '365') {
    const current = monthOf(today)
    return Array.from({ length: 12 }, (_, i) => {
      const month = shiftMonth(current, i - 11)
      return bar(
        month,
        formatLocalDate(`${month}-01`, { month: 'narrow' }),
        formatLocalDate(`${month}-01`, { month: 'long', year: 'numeric' }),
        sum((x) => x.startsWith(month)),
      )
    })
  }
  return lastNWeeks(today, range === '30' ? 5 : 13).map((w) =>
    bar(
      w,
      formatLocalDate(w, { day: 'numeric' }),
      `Week of ${formatLocalDate(w, { day: 'numeric', month: 'long' })}`,
      sum((x) => startOfWeek(x) === w),
    ),
  )
}

export function HabitConsistency({ today }: { today: LocalDateKey }) {
  const tracker = useTracker(today)
  const [range, setRange] = useState<Range>('30')

  const body = () => {
    if (!tracker) return <LoadingState />
    const result = trackerConsistency(lastNDays(today, Number(range)), tracker)
    if (result.counted === 0)
      return (
        <EmptyState
          title="Nothing tracked yet"
          mascot="water"
          action={
            <Link to="/habits" className={buttonVariants()}>
              Open My Habit Tracker
            </Link>
          }
        >
          Log water, mood, sleep, or a habit and your consistency will show
          here.
        </EmptyState>
      )
    const bars = trendBars(range, today, result.perDay)
    const best = bars.reduce((a, b) => (b.value > a.value ? b : a))
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h3 className="text-base">Each item</h3>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Active on {result.activeDays} of {result.counted} tracked{' '}
            {result.counted === 1 ? 'day' : 'days'}.
          </p>
          <MeterList
            caption={`Days each item was done, ${rangeLabels[range]}`}
            nameHeader="Item"
            valueHeader="Days done"
            rows={result.items.map((item) => ({
              key: item.key,
              label: item.label,
              value: item.done,
              max: result.counted,
              display: `${item.done}/${result.counted}`,
            }))}
          />
        </Card>
        <Card className="space-y-3">
          <h3 className="text-base">Items done over time</h3>
          <p className="text-sm text-muted-foreground">
            {best.value > 0
              ? `Busiest: ${best.longLabel}, ${best.display}.`
              : 'No items done in this range yet.'}
          </p>
          <BarChart
            data={bars}
            max={Math.max(...bars.map((b) => b.value))}
            caption={`Self-care items done, ${rangeLabels[range]}`}
          />
        </Card>
      </div>
    )
  }

  return (
    <section aria-labelledby="consistency" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="consistency" className="text-2xl">
          Habit consistency
        </h2>
        <SegmentedControl
          label="Range"
          name="consistency-range"
          value={range}
          options={[
            { value: '7', label: '7D' },
            { value: '30', label: '30D' },
            { value: '90', label: '3M' },
            { value: '365', label: '1Y' },
          ]}
          onChange={setRange}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        From My Habit Tracker, counted from your first tracked day. Missed days
        are not held against you.
      </p>
      {body()}
    </section>
  )
}
