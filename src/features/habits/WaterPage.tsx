import { Lightbulb, Plus, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { BarChart } from '@/components/shared/BarChart'
import { Mascot } from '@/components/shared/Mascot'
import { PageHeader } from '@/components/shared/PageHeader'
import { ProgressBar } from '@/components/shared/ProgressBar'
import { ErrorMessage, LoadingState } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { fieldProps, inputClass } from '@/components/ui/field-props'
import * as waterRepo from '@/database/repositories/waterRepository'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { addDays, formatLocalDate } from '@/lib/date'
import { cn } from '@/lib/utils'
import { useWater } from './hooks'

const TIPS = [
  'Keep a glass or bottle where you can see it.',
  'A glass with each meal is an easy rhythm to keep.',
  'Feeling tired or foggy? A drink of water is a gentle first step.',
  'Warm days and workouts call for a little extra.',
]

const BACK = { to: '/habits', label: 'My Habit Tracker' }

export function WaterPage() {
  const today = useToday()
  const from = addDays(today, -6)
  const data = useWater(from, today)
  const { error, run } = useAction()
  const [busy, setBusy] = useState(false)
  const [goalDraft, setGoalDraft] = useState<string | null>(null)
  const [goalError, setGoalError] = useState<string>()

  if (!data)
    return (
      <>
        <PageHeader title="Drink water" back={BACK} />
        <LoadingState />
      </>
    )

  const todayLog = data.logs.find((l) => l.localDate === today)
  const glasses = todayLog?.glasses ?? 0
  const goal = todayLog?.goal ?? data.goal
  const reached = glasses >= goal
  const tip = TIPS[Number(today.slice(8)) % TIPS.length] // a different tip each day

  // One write at a time: a double tap cannot add two glasses by accident.
  const change = async (delta: number) => {
    if (busy) return
    setBusy(true)
    await run(() => waterRepo.addGlasses(today, delta))
    setBusy(false)
  }

  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(from, i)
    const log = data.logs.find((l) => l.localDate === date)
    const value = log?.glasses ?? 0
    return {
      key: date,
      label: formatLocalDate(date, { weekday: 'narrow' }),
      longLabel: formatLocalDate(date),
      value,
      display: `${value} of ${log?.goal ?? data.goal} glasses`,
      highlight: date === today,
    }
  })
  const daysReached = data.logs.filter((l) => l.glasses >= l.goal).length

  const saveGoal = async () => {
    const value = Number(goalDraft)
    if (
      !Number.isInteger(value) ||
      value < 1 ||
      value > waterRepo.MAX_WATER_GOAL
    ) {
      setGoalError(
        `Enter a whole number from 1 to ${waterRepo.MAX_WATER_GOAL}.`,
      )
      return
    }
    if (await run(() => waterRepo.setWaterGoal(today, value))) {
      setGoalDraft(null)
      setGoalError(undefined)
    }
  }

  return (
    <>
      <PageHeader title="Drink water" back={BACK} />
      {error && <ErrorMessage>{error}</ErrorMessage>}

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <Card className="space-y-4 text-center">
          <Mascot
            pose={reached ? 'celebrate' : 'water'}
            size={132}
            className="mx-auto"
          />
          <div>
            <p className="text-lg font-extrabold">
              {reached
                ? 'Goal reached. Well done!'
                : glasses === 0
                  ? 'Let’s start with one glass.'
                  : 'You’re doing great!'}
            </p>
            <output
              aria-live="polite"
              className="block text-[30px] leading-9 font-extrabold tabular-nums"
            >
              {glasses}
              <span className="text-lg font-bold text-muted-foreground">
                {' '}
                / {goal} glasses today
              </span>
            </output>
          </div>
          <ProgressBar
            value={glasses}
            max={goal}
            fillClassName="bg-water-fg"
            trackClassName="bg-water-bg"
          />
          <Button className="w-full" onClick={() => change(1)} disabled={busy}>
            <Plus aria-hidden="true" /> 1 Glass
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => change(-1)}
            disabled={busy || glasses === 0}
          >
            <Undo2 aria-hidden="true" /> Undo last glass
          </Button>
        </Card>

        <div className="space-y-4">
          <Card className="space-y-3">
            <h2 className="text-lg font-bold">Last 7 days</h2>
            <p className="text-sm text-muted-foreground">
              Goal reached on {daysReached} of the last 7 days.
            </p>
            <BarChart
              data={week}
              max={Math.max(...week.map((d) => d.value))}
              goal={goal}
              caption="Glasses of water per day, last 7 days"
              barClassName="bg-water-fg"
            />
          </Card>

          <Card className="space-y-3">
            <h2 className="text-lg font-bold">Daily goal</h2>
            {goalDraft === null ? (
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm">
                  <span className="font-bold">{goal} glasses</span> a day
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setGoalDraft(String(goal))}
                >
                  Change goal
                </Button>
              </div>
            ) : (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  void saveGoal()
                }}
              >
                <Field
                  label="Glasses per day"
                  htmlFor="water-goal"
                  error={goalError}
                  hint="Changes today and future days; past days keep their goal."
                >
                  <input
                    {...fieldProps('water-goal', goalError, 'hint')}
                    type="number"
                    inputMode="numeric"
                    value={goalDraft}
                    onChange={(e) => setGoalDraft(e.target.value)}
                    className={cn(inputClass, 'h-12')}
                  />
                </Field>
                <div className="flex gap-2">
                  <Button type="submit" size="sm">
                    Save goal
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setGoalDraft(null)
                      setGoalError(undefined)
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </Card>

          <Card className="flex gap-3 bg-water-bg text-water-fg">
            <Lightbulb className="size-5 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-[15px] font-bold">Quick tip</h2>
              <p className="text-sm">{tip}</p>
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
