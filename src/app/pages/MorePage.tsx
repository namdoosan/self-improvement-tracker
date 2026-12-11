import { moreModules } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { ModuleList } from './ModuleList'

/** Mobile overflow menu: modules that do not have their own bottom-nav item. */
export function MorePage() {
  return (
    <>
      <PageHeader title="More" description="Your routine and settings." />
      <ModuleList modules={moreModules} />
    </>
  )
}
