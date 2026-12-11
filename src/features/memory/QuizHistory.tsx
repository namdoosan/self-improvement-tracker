import { useState } from 'react'
import { getActivityTitle } from '@/content'
import { EmptyState, LoadingState } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { formatLocalDate } from '@/lib/date'
import { useAttempts } from './hooks'

const PAGE_SIZE = 20

function duration(seconds: number) {
  if (seconds < 60) return `${seconds}s`
  return `${Math.round(seconds / 60)} min`
}

export function QuizHistory() {
  const [limit, setLimit] = useState(PAGE_SIZE)
  const data = useAttempts(limit)
  if (!data) return <LoadingState />
  if (data.total === 0)
    return (
      <EmptyState title="No quizzes yet">
        Your submitted quizzes and scores will be listed here.
      </EmptyState>
    )

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-card">
        <table className="w-full text-sm">
          <caption className="sr-only">
            Submitted quizzes, most recent first
          </caption>
          <thead className="border-b border-border-subtle text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Date
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Quiz
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Score
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Time
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {data.items.map((attempt) => (
              <tr key={attempt.id}>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatLocalDate(attempt.localDate, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
                <td className="px-4 py-3">
                  {attempt.kind === 'daily'
                    ? 'Daily assessment'
                    : `Quiz: ${getActivityTitle(attempt.lessonId ?? '') ?? attempt.lessonId}`}
                </td>
                <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                  {attempt.score} / {attempt.maxScore}
                </td>
                <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                  {duration(attempt.durationSeconds)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          Showing {data.items.length} of {data.total}
        </span>
        {data.items.length < data.total && (
          <Button
            variant="outline"
            onClick={() => setLimit((n) => n + PAGE_SIZE)}
          >
            Show older quizzes
          </Button>
        )}
      </div>
    </div>
  )
}
