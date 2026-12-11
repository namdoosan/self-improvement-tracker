import { useEffect, type ReactNode } from 'react'
import { Mascot, type MascotPose } from './Mascot'

export const PAGE_TITLE_ID = 'page-title'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  eyebrow?: string
  /** Small Clo beside the title (§5.13); keep it off dense pages. */
  mascot?: MascotPose
  /** Optional trailing action, e.g. an "Add" button. */
  action?: ReactNode
}

/** Page <h1>. The layout focuses it on navigation so screen readers announce the new page. */
export function PageHeader({
  title,
  description,
  eyebrow,
  mascot,
  action,
}: PageHeaderProps) {
  useEffect(() => {
    document.title = `${title} · Clarisca`
  }, [title])

  return (
    <header className="mb-6 flex items-center gap-4 lg:mb-8">
      <div className="min-w-0 flex-1 space-y-1">
        {eyebrow && (
          <p className="text-[13px] font-bold tracking-[0.08em] text-primary uppercase">
            {eyebrow}
          </p>
        )}
        <h1
          id={PAGE_TITLE_ID}
          tabIndex={-1}
          className="text-[28px] leading-9 font-extrabold tracking-tight focus:outline-none"
        >
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
      {mascot && <Mascot pose={mascot} size={84} />}
    </header>
  )
}
