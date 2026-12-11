import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { getModule } from '@/app/navigation'
import { englishActivities } from '@/content'
import type { CefrLevel } from '@/content/types'
import { PageHeader } from '@/components/shared/PageHeader'
import { ErrorMessage, LoadingState } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { inputClass } from '@/components/ui/field-props'
import { setEnglishLevel } from '@/database/repositories/englishRepository'
import { useProgressMap } from '@/features/learning/hooks'
import { StatusBadge } from '@/features/learning/StatusBadge'
import { useAction } from '@/hooks/useAction'
import { formatLocalDate } from '@/lib/date'
import { cn } from '@/lib/utils'
import { activityStatus } from '@/services/learning/curriculum'
import { CEFR_LEVELS, cefrStages } from '@/services/english/placement'
import { useEnglishState } from './hooks'
import { skillLabels } from './labels'

const englishModule = getModule('english')

export function EnglishLab() {
  const state = useEnglishState()
  const progress = useProgressMap()
  if (!state || !progress) return <LoadingState />
  const current = state.level?.level
  const latest = state.assessments[0]
  const completedAtLevel = current
    ? englishActivities.filter(
        (a) =>
          a.level === current && progress.get(a.id)?.status === 'completed',
      ).length
    : 0

  return (
    <>
      <PageHeader
        title={englishModule.label}
        description={englishModule.description}
        mascot="welcome"
        back={{ to: '/learn', label: 'Learn' }}
      />

      <div className="space-y-8">
        <Card className="space-y-4">
          {current ? (
            <>
              <p className="text-sm text-muted-foreground">
                Your current stage
              </p>
              <h2 className="text-2xl">{cefrStages[current].title}</h2>
              <p className="text-sm">{cefrStages[current].description}</p>
              <p className="text-xs text-muted-foreground">
                {state.level!.source === 'placement'
                  ? 'Estimated from your placement assessment'
                  : 'Chosen by you'}
                {latest &&
                  ` · last assessment ${formatLocalDate(latest.localDate, { day: 'numeric', month: 'long', year: 'numeric' })}`}{' '}
                · {completedAtLevel}{' '}
                {completedAtLevel === 1 ? 'activity' : 'activities'} completed
                at this stage
              </p>
            </>
          ) : (
            <>
              <h2 className="text-xl">Find your starting point</h2>
              <p className="text-sm text-muted-foreground">
                A 22-question placement assessment covering grammar, vocabulary,
                reading, and practical use. It takes about 15 minutes and gives
                an estimated starting stage. You can also choose a stage
                yourself.
              </p>
            </>
          )}
          <p className="text-xs text-muted-foreground">
            Stages are informed by the CEFR (Common European Framework of
            Reference). Results here are estimates for choosing practice, not an
            official certificate. Your stage changes only through assessment
            results or your own choice, never because days have passed.
          </p>
          <div className="flex flex-wrap items-end gap-4">
            <Link
              to="/english/placement"
              className={buttonVariants({
                variant: current ? 'outline' : 'default',
              })}
            >
              {latest
                ? 'Placement assessment'
                : 'Take the placement assessment'}
              <ArrowRight aria-hidden="true" />
            </Link>
            <ManualStage current={current} />
          </div>
        </Card>

        <section aria-labelledby="stages-heading" className="space-y-3">
          <h2 id="stages-heading" className="text-2xl">
            Stages
          </h2>
          <ol className="grid gap-3 md:grid-cols-2">
            {CEFR_LEVELS.map((level) => (
              <li
                key={level}
                className={cn(
                  'rounded-xl border border-border-subtle bg-card px-4 py-3',
                  level === current && 'border-sage bg-sage/10',
                )}
                aria-current={level === current ? 'step' : undefined}
              >
                <p className="font-semibold">
                  {cefrStages[level].title}
                  {level === current && (
                    <span className="ml-2 text-xs font-medium">Current</span>
                  )}
                </p>
                <p className="text-sm text-muted-foreground">
                  {cefrStages[level].description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="practice-heading" className="space-y-3">
          <h2 id="practice-heading" className="text-2xl">
            Practice
          </h2>
          <p className="text-sm text-muted-foreground">
            The Day 5 lesson on self-introductions is in the Knowledge Academy.
            More activities are added in reviewed batches.
          </p>
          <ul className="space-y-2">
            {englishActivities.map((activity) => (
              <li key={activity.id}>
                <Link
                  to={`/english/${activity.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-card px-4 py-3 transition-colors hover:bg-muted/60"
                >
                  <span className="min-w-0">
                    <span className="block text-xs text-muted-foreground">
                      {skillLabels[activity.skill]} · {activity.level} · about{' '}
                      {activity.estimatedMinutes} min
                    </span>
                    <span className="block font-medium">{activity.title}</span>
                  </span>
                  <StatusBadge
                    status={activityStatus(true, progress.get(activity.id))}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

function ManualStage({ current }: { current?: CefrLevel }) {
  const [level, setLevel] = useState<CefrLevel>(current ?? 'A2')
  const { error, run } = useAction()
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        void run(() => setEnglishLevel(level, 'manual'))
      }}
    >
      <div className="space-y-1">
        <label htmlFor="manual-stage" className="block text-xs font-medium">
          Or choose a stage yourself
        </label>
        <select
          id="manual-stage"
          value={level}
          onChange={(e) => setLevel(e.target.value as CefrLevel)}
          className={cn(inputClass, 'h-12 w-auto')}
        >
          {CEFR_LEVELS.map((l) => (
            <option key={l} value={l}>
              {cefrStages[l].title}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" variant="ghost" disabled={level === current}>
        Set stage
      </Button>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </form>
  )
}
