import { Link } from 'react-router'
import { getModule } from '@/app/navigation'
import { getLesson } from '@/content'
import { techRoadmap } from '@/content/tech/roadmap'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingState } from '@/components/shared/StateMessages'
import { Card } from '@/components/ui/card'
import { activityStatus } from '@/services/learning/curriculum'
import { useProgressMap } from './hooks'
import { StatusBadge } from './StatusBadge'

const techModule = getModule('tech')

export function TechAcademyPage() {
  const progress = useProgressMap()
  if (!progress) return <LoadingState />

  return (
    <>
      <PageHeader
        title={techModule.label}
        description={techModule.description}
      />
      <p className="mb-6 max-w-2xl rounded-lg bg-secondary px-4 py-3 text-sm text-secondary-foreground">
        Optional workday learning: up to two flexible hours when your workload
        allows. Work comes first, and nothing here assumes you completed every
        session.
      </p>
      <ol className="space-y-3">
        {techRoadmap.map((week) => (
          <li key={week.week}>
            <Card className="space-y-3 p-4 md:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="font-sans text-base font-semibold">
                  <span className="text-muted-foreground">
                    Week {week.week}:
                  </span>{' '}
                  {week.focus}
                </h2>
                {week.lessonIds.length === 0 && (
                  <StatusBadge status="planned" />
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">
                  Practical output:
                </span>{' '}
                {week.practicalOutput}
              </p>
              {week.lessonIds.length > 0 && (
                <ul className="space-y-2">
                  {week.lessonIds.map((id) => {
                    const lesson = getLesson(id)!
                    return (
                      <li key={id}>
                        <Link
                          to={`/tech/${id}`}
                          className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 transition-colors hover:bg-muted/60"
                        >
                          <span>
                            <span className="block font-medium">
                              {lesson.title}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              About {lesson.estimatedMinutes} minutes
                            </span>
                          </span>
                          <StatusBadge
                            status={activityStatus(true, progress.get(id))}
                          />
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>
          </li>
        ))}
      </ol>
    </>
  )
}
