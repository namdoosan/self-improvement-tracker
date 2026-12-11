import { cn } from '@/lib/utils'

const MAX_SEGMENTS = 12

/**
 * Segmented progress (§5.6): one segment per unit of the goal, continuous past 12.
 * Decorative: the caller always shows the numbers as text next to it.
 */
export function ProgressBar({
  value,
  max,
  className,
  fillClassName = 'bg-primary',
  trackClassName = 'bg-muted',
}: {
  value: number
  max: number
  className?: string
  fillClassName?: string
  trackClassName?: string
}) {
  const ratio = max > 0 ? Math.min(1, value / max) : 0
  if (max > 0 && max <= MAX_SEGMENTS)
    return (
      <div aria-hidden="true" className={cn('flex h-2.5 gap-1', className)}>
        {Array.from({ length: max }, (_, i) => (
          <span
            key={i}
            className={cn(
              'flex-1 rounded-full transition-colors duration-180',
              i < value ? fillClassName : trackClassName,
            )}
          />
        ))}
      </div>
    )
  return (
    <div
      aria-hidden="true"
      className={cn(
        'h-2.5 overflow-hidden rounded-full',
        trackClassName,
        className,
      )}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-180',
          fillClassName,
        )}
        style={{ width: `${ratio * 100}%` }}
      />
    </div>
  )
}
