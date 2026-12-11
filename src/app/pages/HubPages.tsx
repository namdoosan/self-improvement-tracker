import { groupModules } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { ModuleList } from './ModuleList'

// shortcut: plain module lists; search, filters, and per-module progress arrive with Phase 3/4.
export function LearnHubPage() {
  return (
    <>
      <PageHeader
        title="Learn"
        description="Learn something new today, one small piece at a time."
        mascot="thinking"
      />
      <ModuleList modules={groupModules('learn')} />
    </>
  )
}

export function ReflectHubPage() {
  return (
    <>
      <PageHeader
        title="Reflect"
        description="Write, focus, keep what you learn, and see how far you've come."
        mascot="encourage"
      />
      <ModuleList modules={groupModules('reflect')} />
    </>
  )
}
