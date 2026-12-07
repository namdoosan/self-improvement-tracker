import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NavLink } from 'react-router'
import {
  primaryModules,
  settingsModule,
  type AppModule,
} from '@/app/navigation'
import { BrandMark } from '@/components/shared/BrandMark'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface SidebarProps {
  /** Tablet only: the sidebar is always expanded on desktop (lg+). */
  expanded: boolean
  onToggle: () => void
}

/** Desktop: persistent sidebar. Tablet: collapsible icon rail. Hidden on mobile. */
export function Sidebar({ expanded, onToggle }: SidebarProps) {
  // Collapsed labels stay in the accessibility tree via sr-only.
  const labelClass = expanded ? '' : 'sr-only lg:not-sr-only'

  return (
    <nav
      id="primary-sidebar"
      aria-label="Primary"
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-card/60 py-4 transition-[width] duration-200 md:flex lg:w-64',
        expanded ? 'w-64' : 'w-[4.5rem]',
      )}
    >
      <div className="mb-6 flex items-center gap-3 px-4">
        <BrandMark />
        <span className={cn('font-serif text-xl', labelClass)}>Clarisca</span>
      </div>

      <ul className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
        {primaryModules.map((module) => (
          <li key={module.id}>
            <SidebarLink module={module} labelClass={labelClass} />
          </li>
        ))}
      </ul>

      <div className="mt-4 space-y-1 border-t border-border px-3 pt-4">
        <SidebarLink module={settingsModule} labelClass={labelClass} />
        <Button
          variant="ghost"
          className="h-11 w-full justify-start gap-3 px-3 text-muted-foreground lg:hidden"
          aria-expanded={expanded}
          aria-controls="primary-sidebar"
          onClick={onToggle}
        >
          {expanded ? (
            <PanelLeftClose aria-hidden="true" />
          ) : (
            <PanelLeftOpen aria-hidden="true" />
          )}
          <span className={labelClass}>
            {expanded ? 'Collapse navigation' : 'Expand navigation'}
          </span>
        </Button>
      </div>
    </nav>
  )
}

function SidebarLink({
  module,
  labelClass,
}: {
  module: AppModule
  labelClass: string
}) {
  const Icon = module.icon
  return (
    <NavLink
      to={module.path}
      end={module.path === '/'}
      title={module.label}
      className={({ isActive }) =>
        cn(
          'relative flex h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors',
          isActive
            ? 'bg-accent font-semibold text-accent-foreground before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-sage'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )
      }
    >
      <Icon className="size-[1.125rem] shrink-0" aria-hidden="true" />
      <span className={cn('truncate', labelClass)}>{module.label}</span>
    </NavLink>
  )
}
