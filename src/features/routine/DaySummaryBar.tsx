import { describeSummary, type DaySummary } from '@/services/routine/routine'

export function DaySummaryBar({ summary }: { summary: DaySummary }) {
  const percent = Math.round((summary.completionRate ?? 0) * 100)
  return (
    <div className="space-y-2">
      <p className="text-sm">
        <span className="font-medium">{describeSummary(summary)}</span>
        {summary.completionRate !== null && (
          <span className="text-muted-foreground"> ({percent}%)</span>
        )}
      </p>
      <progress
        aria-label="Routine progress"
        max={100}
        value={percent}
        className="block h-2 w-full appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-sage [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-sage"
      />
    </div>
  )
}
