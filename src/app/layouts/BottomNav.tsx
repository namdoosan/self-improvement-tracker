import { Link, useLocation } from 'react-router'
import { bottomNavItems, isWithin } from '@/app/navigation'
import { cn } from '@/lib/utils'

/** Mobile-only floating pill navigation (§5.11). Desktop uses the sidebar. */
export function BottomNav() {
  const { pathname } = useLocation()

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 rounded-full border border-border-subtle bg-card/95 shadow-float supports-backdrop-filter:bg-card/80 supports-backdrop-filter:backdrop-blur-[16px] lg:hidden"
    >
      <ul className="grid h-[68px] grid-cols-5 px-1.5">
        {bottomNavItems.map((item) => {
          const Icon = item.icon
          const active =
            isWithin(pathname, item.path) ||
            item.owns.some((path) => isWithin(pathname, path))
          return (
            <li key={item.path} className="flex items-center justify-center">
              <Link
                to={item.path}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-14 w-full max-w-[4.75rem] flex-col items-center justify-center gap-0.5 rounded-full text-[11px] leading-4 transition-colors duration-150',
                  active
                    ? 'bg-secondary font-extrabold text-secondary-foreground'
                    : 'font-semibold text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="size-[21px]" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
