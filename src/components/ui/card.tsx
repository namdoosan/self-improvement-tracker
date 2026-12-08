import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border/80 bg-card p-5 text-card-foreground shadow-card md:p-6',
        className,
      )}
      {...props}
    />
  )
}
