import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { AppModule } from '@/app/navigation'

/** Tappable card rows linking to modules: used by the Learn, Reflect, and More hubs. */
export function ModuleList({ modules }: { modules: AppModule[] }) {
  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {modules.map((module) => {
        const Icon = module.icon
        return (
          <li key={module.id}>
            <Link
              to={module.path}
              className="flex min-h-16 items-center gap-3 rounded-lg border border-border-subtle bg-card px-4 py-3.5 shadow-card transition-shadow duration-180 hover:shadow-card-hover"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{module.label}</span>
                <span className="line-clamp-2 block text-[13px] leading-[19px] text-muted-foreground">
                  {module.description}
                </span>
              </span>
              <ChevronRight
                className="size-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
