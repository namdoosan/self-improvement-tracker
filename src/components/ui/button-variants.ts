import { cn } from '@/lib/utils'

const variants = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/90',
  outline: 'border border-border bg-card hover:bg-muted',
  ghost: 'hover:bg-muted',
} as const

const sizes = {
  default: 'h-10 px-4',
  sm: 'h-9 px-3',
  icon: 'size-11', // 44px touch target
} as const

export interface ButtonVariantProps {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
}

/** Shared button classes, also used to style links as buttons. */
export function buttonVariants({
  variant = 'default',
  size = 'default',
}: ButtonVariantProps = {}) {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
    variants[variant],
    sizes[size],
  )
}
