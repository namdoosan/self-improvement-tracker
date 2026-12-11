import { useLiveQuery } from 'dexie-react-hooks'
import { Award, CircleDashed } from 'lucide-react'
import { getModule } from '@/app/navigation'
import { englishActivities, lessons, reviewActivities } from '@/content'
import type { LearningTrack } from '@/content/types'
import { Mascot } from '@/components/shared/Mascot'
import { MeterList, type MeterRow } from '@/components/shared/MeterList'
import { ProgressBar } from '@/components/shared/ProgressBar'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatTile } from '@/components/shared/StatTile'
import { EmptyState, LoadingState } from '@/components/shared/StateMessages'
import { Card } from '@/components/ui/card'
import {
  collectStats,
  loadProgressDetails,
} from '@/database/repositories/progressRepository'
import type { EnglishLevelSetting, XpTransaction } from '@/database/schema'
import { trackLabels } from '@/features/learning/labels'
import { distractionLabels } from '@/features/journal/labels'
import { useToday } from '@/hooks/useToday'
import { formatLocalDate } from '@/lib/date'
import {
  lastNDays,
  lastNWeeks,
  quizAccuracyByWeek,
  routineCompletion,
  sumByDay,
  sumByWeek,
} from '@/services/analytics/analytics'
import { cefrStages } from '@/services/english/placement'
import { achievements } from '@/services/gamification/achievements'
import { levelFor, XP_RULES } from '@/services/gamification/xp'
import { HabitConsistency } from './HabitConsistency'

const progressModule = getModule('progress')

const percent = (n: number | null) =>
  n === null ? '—' : `${Math.round(n * 100)}%`
const shortDate = (d: string) =>
  formatLocalDate(d, { day: 'numeric', month: 'short' })

export function ProgressPage() {
  const today = useToday()
  const data = useLiveQuery(
    async () => ({
      stats: await collectStats(),
      details: await loadProgressDetails(today),
    }),
    [today],
  )
  const header = (
    <PageHeader
      title={progressModule.label}
      description={progressModule.description}
      mascot="celebrate"
      back={{ to: '/reflect', label: 'Reflect' }}
    />
  )
  if (!data)
    return (
      <>
        {header}
        <LoadingState />
      </>
    )

  const { stats, details } = data
  const totalXp = details.xp.reduce((s, t) => s + t.amount, 0)
  const nothingYet =
    totalXp === 0 &&
    stats.activeLearningDays === 0 &&
    stats.workoutsLogged === 0 &&
    details.focus.length === 0

  return (
    <>
      {header}
      <p className="-mt-4 mb-6 max-w-2xl text-sm text-muted-foreground">
        Everything here is calculated from what you have recorded on this
        device. XP, levels, and scores describe completed activity; they are not
        measures of intelligence or ability. Self-reported figures are labelled.
      </p>

      {nothingYet ? (
        <div className="space-y-10">
          <EmptyState title="No learning activity recorded yet">
            Complete a routine item, open a lesson, or take a quiz. Your
            progress will appear here as you go.
          </EmptyState>
          <HabitConsistency today={today} />
        </div>
      ) : (
        <div className="space-y-10">
          <section aria-labelledby="overview" className="space-y-3">
            <h2 id="overview" className="sr-only">
              Overview
            </h2>
            <LevelProgress totalXp={totalXp} />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
              <StatTile
                label="Active learning days"
                value={stats.activeLearningDays}
                hint="Days with recorded learning"
              />
              <StatTile
                label="Lessons completed"
                value={stats.lessonsCompleted}
              />
              <StatTile
                label="Items recalled"
                value={stats.reviewsCompleted}
                hint={`${details.reviews30} in 30 days · ${details.due} due now`}
              />
              <StatTile
                label="Focus minutes"
                value={stats.focusMinutes}
                hint="All time"
              />
              <StatTile label="Notes saved" value={stats.notesSaved} />
            </div>
          </section>

          <HabitConsistency today={today} />

          <LessonsByTrack
            completedIds={new Set(details.progress.map((p) => p.lessonId))}
          />
          <QuizAccuracy attempts={details.attempts} today={today} />
          <RoutineSection details={details} today={today} />
          <FocusAndDistractions details={details} today={today} />
          <EnglishSection
            assessments={details.assessments}
            level={
              details.englishLevel?.value as EnglishLevelSetting | undefined
            }
          />
          <AchievementsSection
            unlocked={
              new Map(
                details.unlocks.map((u) => [u.achievementId, u.unlockedAt]),
              )
            }
          />
          <XpHistory xp={details.xp} />
        </div>
      )}
    </>
  )
}

function LevelProgress({ totalXp }: { totalXp: number }) {
  const level = levelFor(totalXp)
  return (
    <section
      aria-label="Level and XP"
      className="flex items-center gap-3 rounded-xl bg-primary p-5 text-primary-foreground shadow-card"
    >
      <Mascot pose="celebrate" size={80} className="-my-2 -ml-1" />
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-bold opacity-90">
          Level {level.level} · {level.name}
        </p>
        <p className="text-[30px] leading-9 font-extrabold tabular-nums">
          {totalXp} <span className="text-lg font-bold opacity-80">XP</span>
        </p>
        <ProgressBar
          value={Math.round(level.progress * 100)}
          max={100}
          fillClassName="bg-primary-foreground"
          trackClassName="bg-primary-foreground/25"
        />
        <p className="text-[13px] font-semibold opacity-90">
          {level.nextXp === null
            ? 'Highest level reached'
            : `${level.nextXp - totalXp} XP to level ${level.level + 1}`}
        </p>
      </div>
    </section>
  )
}

function Section({
  id,
  title,
  children,
  note,
}: {
  id: string
  title: string
  note?: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <h2 id={id} className="text-2xl">
        {title}
      </h2>
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
      {children}
    </section>
  )
}

function LessonsByTrack({ completedIds }: { completedIds: Set<string> }) {
  const tracks = [...new Set(lessons.map((l) => l.track))] as LearningTrack[]
  const rows: MeterRow[] = tracks.map((track) => {
    const inTrack = lessons.filter((l) => l.track === track)
    const done = inTrack.filter((l) => completedIds.has(l.id)).length
    return {
      key: track,
      label: trackLabels[track],
      value: done,
      max: inTrack.length,
      display: `${done} of ${inTrack.length}`,
    }
  })
  const englishDone = englishActivities.filter((a) =>
    completedIds.has(a.id),
  ).length
  const reviewsDone = reviewActivities.filter((r) =>
    completedIds.has(r.id),
  ).length
  rows.push(
    {
      key: 'english-lab',
      label: 'English Lab activities',
      value: englishDone,
      max: englishActivities.length,
      display: `${englishDone} of ${englishActivities.length}`,
    },
    {
      key: 'reviews',
      label: 'Weekly reviews',
      value: reviewsDone,
      max: reviewActivities.length,
      display: `${reviewsDone} of ${reviewActivities.length}`,
    },
  )
  return (
    <Section
      id="by-track"
      title="Lessons completed by track"
      note="Out of the lessons written so far; planned lessons are not counted."
    >
      <MeterList
        caption="Completed lessons per track"
        nameHeader="Track"
        valueHeader="Completed"
        rows={rows}
      />
    </Section>
  )
}

function QuizAccuracy({
  attempts,
  today,
}: {
  attempts: Array<{ localDate: string; score: number; maxScore: number }>
  today: string
}) {
  const weeks = quizAccuracyByWeek(attempts, lastNWeeks(today, 8)).filter(
    (w) => w.total > 0,
  )
  return (
    <Section
      id="quiz-accuracy"
      title="Quiz accuracy by week"
      note="Correct answers out of questions answered, per week (last 8 weeks). Feedback for learning, not a score of ability."
    >
      {weeks.length === 0 ? (
        <EmptyState title="No quizzes in the last 8 weeks" />
      ) : (
        <MeterList
          caption="Quiz accuracy per week"
          nameHeader="Week starting"
          valueHeader="Accuracy"
          rows={weeks.map((w) => ({
            key: w.weekStart,
            label: `Week of ${shortDate(w.weekStart)}`,
            value: w.correct,
            max: w.total,
            display: `${percent(w.correct / w.total)} (${w.correct}/${w.total})`,
          }))}
        />
      )}
    </Section>
  )
}

type Details = Awaited<ReturnType<typeof loadProgressDetails>>

function RoutineSection({
  details,
  today,
}: {
  details: Details
  today: string
}) {
  // Only days since the first recorded routine activity count; earlier days are not "missed".
  const since = (days: string[]) =>
    details.routineStart ? days.filter((d) => d >= details.routineStart!) : []
  const week = routineCompletion(
    details.templates,
    details.routineLogs,
    details.modes,
    since(lastNDays(today, 7)),
  )
  const month = routineCompletion(
    details.templates,
    details.routineLogs,
    details.modes,
    since(lastNDays(today, 30)),
  )
  return (
    <Section
      id="routine"
      title="Routine and workouts"
      note="Counted from your first recorded routine day. Skipped items are not counted against you."
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile
          label="Routine completion, 7 days"
          value={percent(week.rate)}
          hint={`${week.completed} of ${week.counted} items`}
        />
        <StatTile
          label="Routine completion, 30 days"
          value={percent(month.rate)}
          hint={`${month.completed} of ${month.counted} items`}
        />
        <StatTile label="Workouts logged, 30 days" value={details.workouts30} />
        <StatTile
          label="Minimum Mode days"
          value={
            details.xp.filter((t) => t.sourceType === 'minimum-mode').length
          }
          hint="Completed in full"
        />
      </div>
    </Section>
  )
}

function FocusAndDistractions({
  details,
  today,
}: {
  details: Details
  today: string
}) {
  const focusDays = sumByDay(
    details.focus,
    (f) => f.localDate,
    (f) => f.durationSeconds / 60,
    lastNDays(today, 7),
  )
  const maxFocus = Math.max(1, ...focusDays.map((d) => d.value))
  const weeks = sumByWeek(
    details.distractions,
    (d) => d.localDate,
    (d) => d.durationMinutes,
    lastNWeeks(today, 4),
  )
  const maxDistraction = Math.max(1, ...weeks.map((w) => w.value))
  const byCategory = Object.entries(distractionLabels)
    .map(([key, label]) => ({
      key,
      label,
      value: details.distractions
        .filter((d) => d.category === key)
        .reduce((s, d) => s + d.durationMinutes, 0),
    }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value)

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <Section id="focus" title="Focus minutes, last 7 days">
        {details.focus.length === 0 ? (
          <EmptyState title="No focus sessions in the last 30 days" />
        ) : (
          <MeterList
            caption="Focused minutes per day"
            nameHeader="Day"
            valueHeader="Minutes"
            rows={focusDays.map((d) => ({
              key: d.date,
              label: formatLocalDate(d.date, {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              }),
              value: d.value,
              max: maxFocus,
              display: `${Math.round(d.value)} min`,
            }))}
          />
        )}
      </Section>
      <Section
        id="distractions"
        title="Distraction minutes (self-reported)"
        note="Only what you recorded; a browser app cannot measure other apps."
      >
        {details.distractions.length === 0 ? (
          <EmptyState title="Nothing recorded in the last 4 weeks" />
        ) : (
          <>
            <MeterList
              caption="Self-reported distraction minutes per week"
              nameHeader="Week starting"
              valueHeader="Minutes"
              rows={weeks.map((w) => ({
                key: w.weekStart,
                label: `Week of ${shortDate(w.weekStart)}`,
                value: w.value,
                max: maxDistraction,
                display: `${w.value} min`,
              }))}
            />
            <p className="text-sm text-muted-foreground">
              By type, 4 weeks:{' '}
              {byCategory.map((c) => `${c.label} ${c.value} min`).join(' · ')}
            </p>
          </>
        )}
      </Section>
    </div>
  )
}

function EnglishSection({
  assessments,
  level,
}: {
  assessments: Details['assessments']
  level?: EnglishLevelSetting
}) {
  return (
    <Section
      id="english"
      title="English"
      note="Placement results are estimates for choosing practice, not certificates."
    >
      {!level && assessments.length === 0 ? (
        <EmptyState title="No English stage set yet" />
      ) : (
        <Card className="space-y-2 p-4 text-sm">
          {level && (
            <p>
              Current stage:{' '}
              <span className="font-semibold">
                {cefrStages[level.level].title}
              </span>{' '}
              <span className="text-muted-foreground">
                (
                {level.source === 'placement'
                  ? 'from placement'
                  : 'chosen by you'}
                )
              </span>
            </p>
          )}
          {assessments.length > 0 && (
            <ul className="space-y-1">
              {assessments.map((a) => (
                <li key={a.id} className="text-muted-foreground">
                  {formatLocalDate(a.localDate, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                  : estimated {a.estimatedLevel}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </Section>
  )
}

function AchievementsSection({ unlocked }: { unlocked: Map<string, string> }) {
  return (
    <Section
      id="achievements"
      title="Achievements"
      note={`${unlocked.size} of ${achievements.length} unlocked. None depend on consecutive days.`}
    >
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((a) => {
          const at = unlocked.get(a.id)
          return (
            <li
              key={a.id}
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${at ? 'border-sage bg-sage/10' : 'border-dashed border-border'}`}
            >
              {at ? (
                <Award
                  className="mt-0.5 size-5 shrink-0 text-sage"
                  aria-hidden="true"
                />
              ) : (
                <CircleDashed
                  className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
              <span>
                <span className="block font-medium">{a.title}</span>
                <span className="block text-xs text-muted-foreground">
                  {a.description}{' '}
                  {at
                    ? `Unlocked ${new Date(at).toLocaleDateString()}.`
                    : 'Not yet.'}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

function XpHistory({ xp }: { xp: XpTransaction[] }) {
  return (
    <Section id="xp" title="How XP is earned">
      <Card className="space-y-4 p-4 text-sm">
        <ul className="space-y-1">
          {Object.values(XP_RULES).map((rule) => (
            <li key={rule.label} className="flex justify-between gap-4">
              <span>{rule.label}</span>
              <span className="shrink-0 font-semibold tabular-nums">
                +{rule.amount}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">
          Full Mode and Minimum Mode follow the same rule for each completed
          item; Minimum Mode adds one bonus when every Minimum Mode item of the
          day is done. Undoing a routine item removes its XP. Nothing is ever
          taken away for a missed day.
        </p>
        {xp.length > 0 && (
          <div>
            <h3 className="mb-1 font-sans text-sm font-semibold">Recent XP</h3>
            <ul className="space-y-0.5 text-muted-foreground">
              {xp.slice(0, 10).map((t) => (
                <li key={t.id} className="flex justify-between gap-4">
                  <span>
                    {shortDate(t.localDate)} ·{' '}
                    {XP_RULES[t.sourceType].label.split(' (')[0]}
                  </span>
                  <span className="tabular-nums">+{t.amount}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </Section>
  )
}
