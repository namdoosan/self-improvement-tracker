import { Outlet } from 'react-router'
import { getModule } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { SectionNav } from '@/components/shared/SectionNav'

const memoryModule = getModule('memory')

export function MemoryLayout() {
  return (
    <>
      <PageHeader
        title={memoryModule.label}
        description={memoryModule.description}
        mascot="thinking"
        back={{ to: '/learn', label: 'Learn' }}
      />
      <SectionNav
        label="Memory Training sections"
        items={[
          { to: '/memory', label: 'Review', end: true },
          { to: '/memory/assessment', label: 'Daily assessment' },
          { to: '/memory/flashcards', label: 'Flashcards' },
          { to: '/memory/history', label: 'History' },
        ]}
      />
      <Outlet />
    </>
  )
}
