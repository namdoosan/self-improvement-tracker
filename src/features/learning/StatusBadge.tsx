import { CheckCircle2, Circle, CircleDashed, CircleDot } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ActivityStatus } from '@/services/learning/curriculum'

const config: Record<
  ActivityStatus,
  { label: string; icon: typeof Circle; className: string }
> = {
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    className: 'bg-accent text-accent-foreground',
  },
  'in-progress': {
    label: 'In progress',
    icon: CircleDot,
    className: 'bg-secondary text-secondary-foreground',
  },
  available: {
    label: 'Available',
    icon: Circle,
    className: 'border border-border text-foreground',
  },
  planned: {
    label: 'Planned',
    icon: CircleDashed,
    className: 'text-muted-foreground border border-dashed border-border',
  },
}

/** Status is always shown as text plus an icon, never by colour alone. */
export function StatusBadge({
  status,
  className,
}: {
  status: ActivityStatus
  className?: string
}) {
  const { label, icon: Icon, className: tone } = config[status]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        tone,
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
