import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, Star } from 'lucide-react'
import { Link } from 'react-router'
import { HeroProgressCard } from '@/components/shared/HeroProgressCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { db } from '@/database/db'
import { useTracker } from '@/features/habits/hooks'
import { useNow } from '@/hooks/useNow'
import { useToday } from '@/hooks/useToday'
import { BackupReminder } from './BackupReminder'
import { TodayLessonCard } from './TodayLessonCard'
import { TodayReviewCard } from './TodayReviewCard'
import { TodayRoutineCard } from './TodayRoutineCard'
import { WeekSummary } from './WeekSummary'

function greetingFor(date: Date): string {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function DashboardPage() {
  const now = useNow()
  const today = useToday()
  const tracker = useTracker(today)
  const xpToday = useLiveQuery(
    async () =>
      (
        await db.xpTransactions.where('localDate').equals(today).toArray()
      ).reduce((sum, t) => sum + t.amount, 0),
    [today],
  )
  const day = tracker?.day(today)
  const left = day ? day.total - day.done : 0

  return (
    <>
      <PageHeader
        title={`${greetingFor(now)}, Clarisca!`}
        documentTitle="Home"
        description="Let’s make today meaningful."
        mascot="welcome"
      />
      {/* Mobile follows §7.1 (progress, routine, lesson, review); desktop puts routine beside them. */}
      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        <HeroProgressCard
          className="lg:col-span-7"
          title="Today’s progress"
          done={day?.done ?? 0}
          total={day?.total ?? 0}
          mascot={day && day.total > 0 && left === 0 ? 'celebrate' : 'welcome'}
          caption={
            !day
              ? 'Loading…'
              : left === 0
                ? 'Everything is done. Well done!'
                : `${left} ${left === 1 ? 'habit' : 'habits'} left today`
          }
          badge={
            xpToday ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-foreground px-2.5 py-0.5 text-[13px] font-extrabold text-primary">
                <Star className="size-3.5" aria-hidden="true" />+{xpToday} XP
              </span>
            ) : null
          }
          footer={
            <Link
              to="/habits"
              className="mt-3 flex min-h-11 items-center justify-center gap-1 rounded-full bg-primary-foreground/15 text-sm font-bold hover:bg-primary-foreground/25"
            >
              Open My Habit Tracker
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
        <TodayRoutineCard className="lg:col-span-5 lg:row-span-2" />
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <TodayLessonCard />
          <TodayReviewCard />
        </div>
      </div>
      <WeekSummary />
      <BackupReminder />
    </>
  )
}
