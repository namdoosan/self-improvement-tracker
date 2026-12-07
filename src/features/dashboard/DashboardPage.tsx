import { PageHeader } from '@/components/shared/PageHeader'
import { BackupReminder } from './BackupReminder'
import { TodayLessonCard } from './TodayLessonCard'
import { TodayReviewCard } from './TodayReviewCard'
import { TodayRoutineCard } from './TodayRoutineCard'
import { WeekSummary } from './WeekSummary'

export function DashboardPage() {
  return (
    <>
      <PageHeader
        eyebrow="Learn something. Think about something. Remember something."
        title="Dashboard"
        description="Your daily starting point: what to do, what to learn, and what to review."
      />
      <BackupReminder />
      <section aria-label="Today" className="grid gap-4 md:grid-cols-3">
        <TodayRoutineCard />
        <TodayLessonCard />
        <TodayReviewCard />
      </section>
      <WeekSummary />
    </>
  )
}
