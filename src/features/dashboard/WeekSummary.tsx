import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { StatTile } from '@/components/shared/StatTile'
import { weekSummary } from '@/database/repositories/weekRepository'
import { useToday } from '@/hooks/useToday'
import { levelFor } from '@/services/gamification/xp'

export function WeekSummary() {
  const today = useToday()
  const week = useLiveQuery(() => weekSummary(today), [today])
  if (!week) return null
  const level = levelFor(week.totalXp)
  const empty =
    week.activeDays === 0 &&
    week.lessonsCompleted === 0 &&
    week.reviews === 0 &&
    week.focusMinutes === 0

  return (
    <section aria-labelledby="this-week" className="mt-8 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="this-week" className="text-xl">
          This week
        </h2>
        <Link
          to="/progress"
          className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
        >
          All progress <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      {empty ? (
        <p className="rounded-xl border border-dashed border-border px-5 py-4 text-sm text-muted-foreground">
          Your weekly summary appears here once you record learning activity
          this week. Level {level.level} · {level.name} · {week.totalXp} XP so
          far.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <StatTile label="Learning days" value={week.activeDays} />
          <StatTile label="Lessons completed" value={week.lessonsCompleted} />
          <StatTile label="Items recalled" value={week.reviews} />
          <StatTile label="Focus minutes" value={week.focusMinutes} />
          <StatTile
            label="Level"
            value={level.level}
            hint={`${level.name} · ${week.totalXp} XP`}
          />
        </div>
      )}
    </section>
  )
}
