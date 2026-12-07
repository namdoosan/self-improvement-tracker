import { useEffect, type ReactNode } from 'react'

export const PAGE_TITLE_ID = 'page-title'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  eyebrow?: string
}

/** Page <h1>. The layout focuses it on navigation so screen readers announce the new page. */
export function PageHeader({ title, description, eyebrow }: PageHeaderProps) {
  useEffect(() => {
    document.title = `${title} · Clarisca`
  }, [title])

  return (
    <header className="mb-8 space-y-2">
      {eyebrow && (
        <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
          {eyebrow}
        </p>
      )}
      <h1
        id={PAGE_TITLE_ID}
        tabIndex={-1}
        className="text-3xl tracking-tight focus:outline-none md:text-4xl"
      >
        {title}
      </h1>
      {description && (
        <p className="max-w-2xl text-pretty text-muted-foreground">
          {description}
        </p>
      )}
    </header>
  )
}
