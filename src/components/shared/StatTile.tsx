import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** A single headline number with its label (§5.5 stat tile). */
export function StatTile({
  label,
  value,
  hint,
  className,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-lg border border-border-subtle bg-card px-4 py-3.5 shadow-card',
        className,
      )}
    >
      <p className="text-[13px] font-semibold text-muted-foreground">{label}</p>
      <p className="text-[30px] leading-9 font-extrabold tabular-nums">
        {value}
      </p>
      {hint && (
        <p className="text-[13px] font-semibold text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}
