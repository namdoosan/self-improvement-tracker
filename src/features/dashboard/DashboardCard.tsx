import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

/** Dashboard section card: icon, title, "see all" link, and content. */
export function DashboardCard({
  icon: Icon,
  title,
  link,
  children,
  className,
}: {
  icon: LucideIcon
  title: string
  link: { to: string; label: string }
  children: ReactNode
  className?: string
}) {
  return (
    <Card className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <h2 className="min-w-0 flex-1 text-lg font-bold">{title}</h2>
      </div>
      <div className="flex-1 space-y-1 text-sm">{children}</div>
      <Link
        to={link.to}
        className="-mx-2 inline-flex min-h-11 items-center gap-1 self-start rounded-full px-2 text-sm font-bold text-primary hover:underline"
      >
        {link.label}
        <ChevronRight className="size-4" aria-hidden="true" />
      </Link>
    </Card>
  )
}
