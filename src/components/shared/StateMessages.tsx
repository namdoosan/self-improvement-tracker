import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <output className="block py-10 text-center text-sm text-muted-foreground">
      {label}
    </output>
  )
}

export function EmptyState({
  title,
  children,
  action,
  className,
}: {
  title: string
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-dashed border-border bg-card/50 px-5 py-10 text-center',
        className,
      )}
    >
      <h2 className="text-lg">{title}</h2>
      {children && (
        <div className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          {children}
        </div>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm"
    >
      {children}
    </p>
  )
}
