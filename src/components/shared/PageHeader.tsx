import { ChevronLeft } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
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
  /** Back link for detail screens. */
  back?: { to: string; label: string }
  /** Browser tab title when it should differ from the heading. */
  documentTitle?: string
}

/** Page <h1>. The layout focuses it on navigation so screen readers announce the new page. */
export function PageHeader({
  title,
  description,
  eyebrow,
  mascot,
  action,
  back,
  documentTitle,
}: PageHeaderProps) {
  useEffect(() => {
    document.title = `${documentTitle ?? title} · Clarisca`
  }, [title, documentTitle])

  return (
    <header className="mb-6 lg:mb-8">
      {back && (
        <Link
          to={back.to}
          className="-ml-2 mb-1 inline-flex min-h-11 items-center gap-1 rounded-full pr-3 pl-1 text-sm font-bold text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
          {back.label}
        </Link>
      )}
      <div className="flex items-center gap-4">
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
      </div>
    </header>
  )
}
