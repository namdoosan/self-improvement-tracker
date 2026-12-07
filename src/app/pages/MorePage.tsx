import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { moreModules } from '@/app/navigation'
import { PageHeader } from '@/components/shared/PageHeader'

/** Mobile overflow menu: modules that do not fit in the bottom navigation. */
export function MorePage() {
  return (
    <>
      <PageHeader title="More" description="All other areas of Clarisca." />
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {moreModules.map((module) => {
          const Icon = module.icon
          return (
            <li key={module.id}>
              <Link
                to={module.path}
                className="flex min-h-16 items-center gap-4 px-4 py-3 transition-colors hover:bg-muted"
              >
                <Icon
                  className="size-5 shrink-0 text-sage"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{module.label}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {module.description}
                  </span>
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}
