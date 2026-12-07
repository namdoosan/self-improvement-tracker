import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative grid size-9 shrink-0 place-items-center rounded-lg bg-primary font-serif text-lg text-primary-foreground',
        className,
      )}
    >
      C
      <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-gold" />
    </span>
  )
}
