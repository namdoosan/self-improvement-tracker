import { groupModules } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { ModuleList } from './ModuleList'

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
