import { getModule } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { HabitsView } from '@/features/routine/HabitsView'

const habitsModule = getModule('habits')

// shortcut: Phase 1 shows the existing custom habits; water, mood, sleep, and period arrive in Phase 2.
export function HabitTrackerPage() {
  return (
    <>
      <PageHeader
        title={habitsModule.label}
        description="Small promises to yourself. Missing a day never erases your progress."
        mascot="welcome"
      />
      <HabitsView />
    </>
  )
}
