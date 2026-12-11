import { Outlet } from 'react-router'
import { getModule } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { SectionNav } from '@/components/shared/SectionNav'

const journalModule = getModule('journal')

export function JournalLayout() {
  return (
    <>
      <PageHeader
        title={journalModule.label}
        description={journalModule.description}
        mascot="encourage"
        back={{ to: '/reflect', label: 'Reflect' }}
      />
      <SectionNav
        label="Journal & Focus sections"
        items={[
          { to: '/journal', label: 'Journal', end: true },
          { to: '/journal/focus', label: 'Focus timer' },
          { to: '/journal/distractions', label: 'Distractions' },
        ]}
      />
      <Outlet />
    </>
  )
}
