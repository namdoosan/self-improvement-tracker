import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'

interface SectionNavProps {
  label: string
  items: Array<{ to: string; label: string; end?: boolean }>
}

/** Secondary navigation between views of one module. */
export function SectionNav({ label, items }: SectionNavProps) {
  return (
    <nav
      aria-label={label}
      className="-mx-4 mb-6 overflow-x-auto px-4 lg:mx-0 lg:px-0"
    >
      <ul className="flex min-w-max gap-1 rounded-full bg-muted p-1">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-150',
                  isActive
                    ? 'bg-primary font-bold text-primary-foreground shadow-soft'
                    : 'text-muted-foreground hover:bg-card hover:text-foreground',
                )
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
