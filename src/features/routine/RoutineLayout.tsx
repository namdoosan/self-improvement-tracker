import { Outlet } from 'react-router'
import { getModule } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { SectionNav } from '@/components/shared/SectionNav'

const routineModule = getModule('routine')

export function RoutineLayout() {
  return (
    <>
      <PageHeader
        title={routineModule.label}
        description={routineModule.description}
      />
      <SectionNav
        label="Daily Routine sections"
        items={[
          { to: '/routine', label: 'Today', end: true },
          { to: '/routine/week', label: 'Week' },
          { to: '/routine/manage', label: 'Edit routine' },
          { to: '/routine/habits', label: 'Habits' },
          { to: '/routine/workouts', label: 'Workouts' },
        ]}
      />
      <Outlet />
    </>
  )
}
