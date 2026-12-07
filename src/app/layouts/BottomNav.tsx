import { Ellipsis } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router'
import { mobilePrimaryModules, moreModules } from '@/app/navigation'
import { cn } from '@/lib/utils'

const itemClass = (isActive: boolean) =>
  cn(
    'flex h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem] transition-colors',
    isActive ? 'font-semibold text-foreground' : 'text-muted-foreground',
  )

const indicator = (isActive: boolean) =>
  cn(
    'flex h-7 w-12 items-center justify-center rounded-full',
    isActive && 'bg-accent text-accent-foreground',
  )

/** Mobile-only bottom navigation; the remaining modules live on the More screen. */
export function BottomNav() {
  const { pathname } = useLocation()
  const inMore =
    pathname === '/more' ||
    moreModules.some(
      (m) => pathname === m.path || pathname.startsWith(`${m.path}/`),
    )

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {mobilePrimaryModules.map((module) => {
          const Icon = module.icon
          return (
            <li key={module.id}>
              <NavLink
                to={module.path}
                end={module.path === '/'}
                className={({ isActive }) => itemClass(isActive)}
              >
                {({ isActive }) => (
                  <>
                    <span className={indicator(isActive)}>
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    {module.shortLabel ?? module.label}
                  </>
                )}
              </NavLink>
            </li>
          )
        })}
        <li>
          <Link
            to="/more"
            aria-current={inMore ? 'page' : undefined}
            className={itemClass(inMore)}
          >
            <span className={indicator(inMore)}>
              <Ellipsis className="size-5" aria-hidden="true" />
            </span>
            More
          </Link>
        </li>
      </ul>
    </nav>
  )
}
