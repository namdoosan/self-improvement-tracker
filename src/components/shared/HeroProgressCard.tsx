import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Mascot, type MascotPose } from './Mascot'
import { ProgressBar } from './ProgressBar'

/** Primary-surface summary with Clo, a count, and a segmented bar (§5.5). */
export function HeroProgressCard({
  title,
  done,
  total,
  caption,
  badge,
  mascot = 'welcome',
  footer,
  className,
}: {
  title: string
  done: number
  total: number
  caption: ReactNode
  badge?: ReactNode
  mascot?: MascotPose
  footer?: ReactNode
  className?: string
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        'relative overflow-hidden rounded-xl bg-primary p-5 text-primary-foreground shadow-card',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <Mascot pose={mascot} size={88} className="-my-2 -ml-1" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-base font-bold opacity-90">{title}</h2>
            {badge}
          </div>
          <p className="text-[30px] leading-9 font-extrabold tabular-nums">
            {done}
            <span className="text-lg font-bold opacity-80"> / {total}</span>
          </p>
          <ProgressBar
            value={done}
            max={total}
            className="mt-2"
            fillClassName="bg-primary-foreground"
            trackClassName="bg-primary-foreground/25"
          />
          <p className="mt-2 text-[13px] font-semibold opacity-90">{caption}</p>
        </div>
      </div>
      {footer}
    </section>
  )
}
