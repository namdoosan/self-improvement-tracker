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
      className="-mx-4 mb-6 overflow-x-auto px-4 md:mx-0 md:px-0"
    >
      <ul className="flex min-w-max gap-1 border-b border-border">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  '-mb-px inline-flex h-11 items-center border-b-2 px-3 text-sm whitespace-nowrap transition-colors',
                  isActive
                    ? 'border-sage font-semibold text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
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
