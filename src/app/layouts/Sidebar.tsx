import { NavLink } from 'react-router'
import {
  navGroups,
  primaryModules,
  settingsModule,
  type AppModule,
} from '@/app/navigation'
import { BrandMark } from '@/components/shared/BrandMark'
import { cn } from '@/lib/utils'

/** Tablet and desktop: persistent, always-labelled sidebar. Hidden on mobile (bottom nav). */
export function Sidebar() {
  return (
    <nav
      aria-label="Primary"
      className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-border/70 bg-card/70 backdrop-blur md:flex lg:w-64"
    >
      <div className="flex items-center gap-3 px-5 pt-5 pb-6">
        <BrandMark />
        <div className="leading-tight">
          <p className="font-serif text-xl">Clarisca</p>
          <p className="text-xs text-muted-foreground">
            Grow a little every day
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {navGroups.map((group) => (
          <div key={group.id}>
            <p className="px-3 pb-1.5 text-[0.7rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {primaryModules
                .filter((m) => m.group === group.id)
                .map((module) => (
                  <li key={module.id}>
                    <SidebarLink module={module} />
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border/70 px-3 py-3">
        <SidebarLink module={settingsModule} />
      </div>
    </nav>
  )
}

function SidebarLink({ module }: { module: AppModule }) {
  const Icon = module.icon
  return (
    <NavLink
      to={module.path}
      end={module.path === '/'}
      className={({ isActive }) =>
        cn(
          'group flex h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors',
          isActive
            ? 'bg-accent font-semibold text-accent-foreground shadow-xs'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              'grid size-7 shrink-0 place-items-center rounded-md transition-colors',
              isActive
                ? 'bg-card text-sage shadow-xs'
                : 'text-muted-foreground group-hover:text-foreground',
            )}
          >
            <Icon className="size-[1.05rem]" aria-hidden="true" />
          </span>
          <span className="truncate">{module.label}</span>
        </>
      )}
    </NavLink>
  )
}
