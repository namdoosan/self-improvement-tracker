import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight } from 'lucide-react'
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
        <h2
          id="this-week"
          className="text-[22px] leading-[30px] font-extrabold"
        >
          This week
        </h2>
        <Link
          to="/progress"
          className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary hover:underline"
        >
          All progress <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      {empty ? (
        <p className="rounded-lg border border-border-subtle bg-card px-5 py-4 text-sm text-muted-foreground shadow-card">
          Your weekly summary appears here once you record learning activity
          this week. Level {level.level} · {level.name} · {week.totalXp} XP so
          far.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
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
