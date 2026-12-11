import { Check, ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

export type HabitCategory =
  'water' | 'mood' | 'period' | 'sleep' | 'exercise' | 'habit'

const iconTint: Record<HabitCategory, string> = {
  water: 'bg-water-bg text-water-fg',
  mood: 'bg-mood-bg text-mood-fg',
  period: 'bg-period-bg text-period-fg',
  sleep: 'bg-sleep-bg text-sleep-fg',
  exercise: 'bg-exercise-bg text-exercise-fg',
  habit: 'bg-secondary text-secondary-foreground',
}

interface HabitRowProps {
  category: HabitCategory
  icon: LucideIcon
  title: string
  detail: ReactNode
  /** Row link to a detail page. */
  to?: string
  /** Extra control at the end (e.g. a +1 button), outside the link. */
  trailing?: ReactNode
  /** Check toggle: when set, the row shows a round check button. */
  check?: { done: boolean; onToggle: () => void; label: string }
  children?: ReactNode
}

/** Category icon, title, detail, and a link and/or check control (§5.5, §5.19). */
export function HabitRow({
  category,
  icon: Icon,
  title,
  detail,
  to,
  trailing,
  check,
  children,
}: HabitRowProps) {
  const body = (
    <>
      <span
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-md',
          iconTint[category],
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-5 font-bold">{title}</span>
        <span className="block text-[13px] leading-[19px] font-semibold text-muted-foreground">
          {detail}
        </span>
      </span>
    </>
  )
  return (
    <div className="rounded-lg border border-border-subtle bg-card shadow-card">
      <div className="flex min-h-16 items-center gap-2 py-2 pr-2 pl-3">
        {to ? (
          <Link
            to={to}
            className="flex min-w-0 flex-1 items-center gap-3 self-stretch rounded-md py-1"
          >
            {body}
            {!trailing && !check && (
              <ChevronRight
                className="size-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            )}
          </Link>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-3">{body}</div>
        )}
        {trailing}
        {check && (
          <button
            type="button"
            onClick={check.onToggle}
            aria-pressed={check.done}
            aria-label={check.label}
            className={cn(
              'grid size-11 shrink-0 place-items-center rounded-full border-2 transition-colors duration-150',
              check.done
                ? 'border-sage bg-sage text-card'
                : 'border-border text-transparent hover:bg-muted',
            )}
          >
            <Check className="size-5" strokeWidth={3} aria-hidden="true" />
          </button>
        )}
      </div>
      {children}
    </div>
  )
}
