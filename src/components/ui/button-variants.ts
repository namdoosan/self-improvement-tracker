import { cn } from '@/lib/utils'

const variants = {
  default: 'bg-primary text-primary-foreground shadow-soft hover:bg-primary/90',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  outline: 'border border-border bg-card hover:bg-muted',
  ghost: 'hover:bg-muted',
  destructive:
    'bg-destructive text-destructive-foreground shadow-soft hover:bg-destructive/90',
} as const

const sizes = {
  default: 'h-12 px-5', // 48px standard
  sm: 'h-11 px-4', // 44px minimum touch target
  icon: 'size-11',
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
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-bold whitespace-nowrap transition-[color,background-color,box-shadow,scale] duration-120 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
    variants[variant],
    sizes[size],
  )
}
