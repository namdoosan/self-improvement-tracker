import { PageHeader } from '@/components/shared/PageHeader'
import { HabitsView } from './HabitsView'

export function ManageHabitsPage() {
  return (
    <>
      <PageHeader
        title="Manage habits"
        description="Weekly targets are descriptive. Missing a day never resets anything."
        back={{ to: '/habits', label: 'My Habit Tracker' }}
      />
      <HabitsView />
    </>
  )
}
