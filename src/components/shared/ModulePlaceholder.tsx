import { ArrowLeft, Hammer } from 'lucide-react'
import { Link } from 'react-router'
import type { AppModule } from '@/app/navigation'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { PageHeader } from './PageHeader'

/** Honest "not built yet" state for a module scheduled in a later build phase. */
export function ModulePlaceholder({ module }: { module: AppModule }) {
  const { planned } = module

  return (
    <>
      <PageHeader title={module.label} description={module.description} />
      <Card className="space-y-4">
        <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          <Hammer className="size-3.5" aria-hidden="true" />
          {planned ? `Planned for build phase ${planned.phase}` : 'Planned'}
        </p>
        <h2 className="text-xl">Coming in a later build phase</h2>
        <p className="text-muted-foreground">
          This module is not functional yet, and nothing is being recorded here.
        </p>
        {planned && (
          <>
            <h3 className="font-sans text-sm font-semibold">
              What it will include
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground marker:text-sage">
              {planned.scope.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}
      </Card>
      <Link
        to="/"
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          'mt-6 -ml-3',
        )}
      >
        <ArrowLeft aria-hidden="true" />
        Back to dashboard
      </Link>
    </>
  )
}
