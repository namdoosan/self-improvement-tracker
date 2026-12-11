import { NavLink } from 'react-router'
import {
  navGroups,
  primaryModules,
  settingsModule,
  type AppModule,
} from '@/app/navigation'
import { Mascot } from '@/components/shared/Mascot'
import { cn } from '@/lib/utils'

/** Desktop (≥1024px): persistent, always-labelled sidebar (§5.12). Below that, the bottom nav. */
export function Sidebar() {
  return (
    <nav
      aria-label="Primary"
      className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col border-r border-border-subtle bg-card/80 backdrop-blur-[16px] lg:flex"
    >
      <div className="flex items-center gap-2 px-4 pt-5 pb-6">
        <Mascot size={44} />
        <div className="leading-tight">
          <p className="text-xl font-extrabold text-primary">Clarisca</p>
          <p className="text-xs text-muted-foreground">
            Grow a little every day
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {navGroups.map((group) => (
          <div key={group.id}>
            <p className="px-3 pb-1.5 text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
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

      <div className="border-t border-border-subtle px-3 py-3">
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
          'group flex h-11 items-center gap-3 rounded-full px-3 text-sm font-semibold transition-colors duration-150',
          isActive
            ? 'bg-secondary font-extrabold text-secondary-foreground'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              'grid size-7 shrink-0 place-items-center rounded-full transition-colors',
              isActive
                ? 'bg-card text-primary shadow-soft'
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
