import {
  Droplet,
  Flower2,
  ListChecks,
  Moon,
  Plus,
  Settings2,
  Smile,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { getModule } from '@/app/navigation'
import { HabitRow } from '@/components/shared/HabitRow'
import { Mascot } from '@/components/shared/Mascot'
import { PageHeader } from '@/components/shared/PageHeader'
import { ProgressBar } from '@/components/shared/ProgressBar'
import { ErrorMessage, LoadingState } from '@/components/shared/StateMessages'
import { WeeklyCalendar } from '@/components/shared/WeeklyCalendar'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import * as habitRepo from '@/database/repositories/habitRepository'
import * as waterRepo from '@/database/repositories/waterRepository'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { addDays, daysBetween, formatLocalDate, weekDates } from '@/lib/date'
import { cn } from '@/lib/utils'
import { cycleDay } from '@/services/habits/cycle'
import { formatDuration } from '@/services/habits/sleep'
import { useTracker } from './hooks'
import { moodMeta, qualityLabels } from './labels'

const habitsModule = getModule('habits')

export function HabitTrackerPage() {
  const today = useToday()
  const data = useTracker(today)
  const { error, run } = useAction()
  const [selected, setSelected] = useState(today)

  const header = (
    <PageHeader
      title={habitsModule.label}
      description={formatLocalDate(today)}
    />
  )
  if (!data)
    return (
      <>
        {header}
        <LoadingState />
      </>
    )

  const todaySummary = data.day(today)
  const week = weekDates(today).map((date) => {
    const day = data.day(date)
    return {
      date,
      done: day.done > 0,
      detail: `${day.done} of ${day.total} done`,
    }
  })
  const selectedDay = data.day(selected)
  const water = data.water.find((w) => w.localDate === today)
  const glasses = water?.glasses ?? 0
  const goal = water?.goal ?? data.waterGoal
  const mood = data.moods.filter((m) => m.localDate === today).at(-1)
  const sleep = data.sleep.find((s) => s.localDate === today)
  const activeHabits = data.habits.filter((h) => h.enabled)
  const cycle = data.cycle
  const ongoing = data.periods.find((p) => !p.endDate)
  const day = cycleDay(cycle, today)
  const daysToNext = cycle ? daysBetween(today, cycle.nextStart) : undefined

  // This week's descriptive totals, from Monday to today.
  const pastWeek = weekDates(today).filter((d) => d <= today)
  const weekCount = (key: string) =>
    pastWeek.filter((d) => data.day(d).items.find((i) => i.key === key)?.done)
      .length

  return (
    <>
      {header}
      {error && <ErrorMessage>{error}</ErrorMessage>}

      <div className="grid gap-4 lg:grid-cols-[1fr_minmax(0,26rem)] lg:grid-rows-[auto_auto_1fr] lg:items-start">
        <Card className="space-y-4 lg:col-start-2 lg:row-start-1">
          <div className="flex items-center gap-3">
            <Mascot
              pose={
                todaySummary.total > 0 &&
                todaySummary.done === todaySummary.total
                  ? 'celebrate'
                  : data.streak === 0
                    ? 'encourage'
                    : 'welcome'
              }
              size={76}
            />
            <div>
              <h2 className="text-[22px] leading-[30px] font-extrabold">
                {data.streak} {data.streak === 1 ? 'day' : 'days'} streak
              </h2>
              <p className="text-[13px] font-semibold text-muted-foreground">
                {data.streak === 0
                  ? 'It’s okay. You can always begin again.'
                  : data.streak >= 7
                    ? 'Days of showing up. That’s something to celebrate!'
                    : 'Days in a row you did something for yourself.'}
              </p>
            </div>
          </div>
          <WeeklyCalendar
            label="This week"
            days={week}
            today={today}
            selected={selected}
            onSelect={setSelected}
          />
          <div
            className="rounded-md bg-muted px-4 py-3 text-sm"
            aria-live="polite"
          >
            <p className="font-bold">
              {selected === today
                ? 'Today'
                : formatLocalDate(selected, {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'short',
                  })}
              : {selectedDay.done} / {selectedDay.total} done
            </p>
            {selectedDay.done > 0 && (
              <p className="text-muted-foreground">
                {selectedDay.items
                  .filter((i) => i.done)
                  .map((i) => i.label)
                  .join(', ')}
              </p>
            )}
          </div>
        </Card>

        <div className="space-y-4 lg:col-start-1 lg:row-span-3 lg:row-start-1">
          <Card className="space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-bold">Today</h2>
              <output aria-live="polite" className="text-sm font-bold">
                {todaySummary.done} / {todaySummary.total} done
              </output>
            </div>
            <ProgressBar value={todaySummary.done} max={todaySummary.total} />
            <p className="text-[13px] font-semibold text-muted-foreground">
              {todaySummary.done === 0
                ? 'One small thing is a great place to start.'
                : todaySummary.done === todaySummary.total
                  ? 'Everything is done. Well done!'
                  : 'Look at you! You have made progress today.'}
            </p>
          </Card>

          <ul className="space-y-3" aria-label="Today's trackers">
            <li>
              <HabitRow
                category="water"
                icon={Droplet}
                title="Drink water"
                detail={`${glasses} / ${goal} glasses`}
                to="/habits/water"
                trailing={
                  <button
                    type="button"
                    aria-label="Add a glass of water"
                    onClick={() => run(() => waterRepo.addGlasses(today, 1))}
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-water-bg text-water-fg transition-transform duration-120 active:scale-95"
                  >
                    <Plus className="size-5" aria-hidden="true" />
                  </button>
                }
              >
                <ProgressBar
                  value={glasses}
                  max={goal}
                  className="mx-4 mb-3"
                  fillClassName="bg-water-fg"
                  trackClassName="bg-water-bg"
                />
              </HabitRow>
            </li>
            <li>
              <HabitRow
                category="mood"
                icon={Smile}
                title="Mood today"
                detail={
                  mood
                    ? `${moodMeta[mood.mood].emoji} ${moodMeta[mood.mood].label}`
                    : 'How are you feeling?'
                }
                to="/habits/mood"
              />
            </li>
            <li>
              <HabitRow
                category="period"
                icon={Flower2}
                title="Period tracker"
                detail={
                  !cycle
                    ? 'Log a period to see estimates'
                    : ongoing
                      ? `Period day ${daysBetween(ongoing.startDate, today) + 1}`
                      : daysToNext !== undefined && daysToNext >= 0
                        ? `Day ${day} · Next in about ${daysToNext} ${daysToNext === 1 ? 'day' : 'days'}`
                        : `Day ${day} · Expected around ${formatLocalDate(cycle.nextStart, { day: 'numeric', month: 'short' })}`
                }
                to="/habits/period"
              />
            </li>
            <li>
              <HabitRow
                category="sleep"
                icon={Moon}
                title="Sleep"
                detail={
                  sleep
                    ? `${formatDuration(sleep.durationMinutes)} · ${qualityLabels[sleep.quality]}`
                    : 'Log last night’s sleep'
                }
                to="/habits/sleep"
              />
            </li>
          </ul>

          <section aria-labelledby="my-habits" className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 id="my-habits" className="text-lg font-bold">
                My habits
              </h2>
              <Link
                to="/habits/manage"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                <Settings2 aria-hidden="true" /> Manage
              </Link>
            </div>
            {activeHabits.length === 0 ? (
              <Card className="flex items-center gap-3 text-sm">
                <ListChecks
                  className="size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <p className="flex-1">
                  Add a habit you want to keep, like reading or stretching.
                </p>
                <Link
                  to="/habits/manage"
                  className={buttonVariants({ size: 'sm' })}
                >
                  Add habit
                </Link>
              </Card>
            ) : (
              <ul className="space-y-3">
                {activeHabits.map((habit) => {
                  const log = data.habitLogs.find(
                    (l) => l.habitId === habit.id && l.localDate === today,
                  )
                  const done = log?.status === 'done'
                  return (
                    <li key={habit.id}>
                      <HabitRow
                        category="habit"
                        icon={Sparkles}
                        title={habit.name}
                        detail={
                          done
                            ? 'Done today'
                            : habit.description || 'Not yet today'
                        }
                        check={{
                          done,
                          label: `${habit.name}: done today`,
                          onToggle: () =>
                            run(() =>
                              done
                                ? habitRepo.deleteHabitLog(habit.id, today)
                                : habitRepo.setHabitLog(
                                    habit.id,
                                    today,
                                    'done',
                                    log?.note,
                                  ),
                            ),
                        }}
                      />
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
        <Card className="lg:col-start-2 lg:row-start-2">
          <h2 className="mb-3 text-lg font-bold">This week</h2>
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              ['water', 'Water goal', 'bg-water-bg text-water-fg'],
              ['mood', 'Mood check-ins', 'bg-mood-bg text-mood-fg'],
              ['sleep', 'Sleep logs', 'bg-sleep-bg text-sleep-fg'],
            ].map(([key, label, tint]) => (
              <div key={key} className={cn('rounded-md px-2 py-3', tint)}>
                <dt className="text-[13px] font-bold">{label}</dt>
                <dd className="text-[22px] font-extrabold tabular-nums">
                  {weekCount(key)}
                  <span className="text-[13px] font-bold">
                    {' '}
                    / {pastWeek.length}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[13px] font-semibold text-muted-foreground">
            Days since Monday,{' '}
            {formatLocalDate(addDays(today, -(pastWeek.length - 1)), {
              day: 'numeric',
              month: 'short',
            })}
            .
          </p>
        </Card>
      </div>
    </>
  )
}
