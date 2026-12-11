import { ArrowLeft, CircleDashed } from 'lucide-react'
import { Link } from 'react-router'
import { themeLabels } from '@/content/curriculum/days'
import type { CurriculumDay } from '@/content/types'
import { PageHeader } from '@/components/shared/PageHeader'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function PlannedActivity({ day }: { day: CurriculumDay }) {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow={`Day ${day.day} · ${themeLabels[day.theme]}`}
        title={day.topic}
        back={{ to: '/knowledge', label: 'Knowledge Academy' }}
      />
      <Card className="space-y-3">
        <p className="inline-flex items-center gap-2 font-medium">
          <CircleDashed className="size-4" aria-hidden="true" /> Planned
        </p>
        <p className="text-muted-foreground">
          This {day.kind === 'review' ? 'review' : 'lesson'} is part of the
          90-day map but has not been written yet. Lessons are added in reviewed
          batches, so nothing is shown here until real content exists. You can
          continue with any available lesson in the meantime; your progress is
          never tied to dates.
        </p>
      </Card>
      <Link
        to="/knowledge"
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          'mt-6 -ml-3',
        )}
      >
        <ArrowLeft aria-hidden="true" /> Back to the 90-day map
      </Link>
    </div>
  )
}
