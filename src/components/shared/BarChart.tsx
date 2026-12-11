import { cn } from '@/lib/utils'

export interface BarDatum {
  key: string
  /** Short axis label, e.g. "Mon". */
  label: string
  /** Full label for the text table, e.g. "Monday 7 December". */
  longLabel: string
  value: number
  /** Value as text, e.g. "7h 30m" or "6 glasses". */
  display: string
  highlight?: boolean
}

/**
 * Simple vertical bar chart (§5.10) in one hue. Bars are decorative: the same data is in a
 * visually hidden table, and the caller adds a one-line text summary.
 */
export function BarChart({
  data,
  max,
  caption,
  barClassName = 'bg-primary',
  goal,
}: {
  data: BarDatum[]
  max: number
  caption: string
  barClassName?: string
  /** Optional dashed goal line, in data units. */
  goal?: number
}) {
  const top = Math.max(max, goal ?? 0, 1)
  return (
    <figure>
      <div aria-hidden="true" className="relative flex h-36 items-end gap-2">
        {goal !== undefined && (
          <div
            className="absolute inset-x-0 border-t-2 border-dashed border-border"
            style={{ bottom: `${(goal / top) * 100}%` }}
          />
        )}
        {data.map((d) => (
          <div
            key={d.key}
            className="flex h-full flex-1 flex-col items-center justify-end"
          >
            <div
              className={cn(
                'w-full max-w-9 rounded-t-[10px] rounded-b-[4px] transition-[height] duration-180',
                d.value > 0 ? barClassName : 'bg-muted',
                !d.highlight && d.value > 0 && 'opacity-70',
              )}
              style={{
                height: `${Math.max(d.value > 0 ? 6 : 4, (d.value / top) * 100)}%`,
              }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1.5 flex gap-2">
        {data.map((d) => (
          <span
            key={d.key}
            className={cn(
              'flex-1 text-center text-[11px] font-bold text-muted-foreground',
              d.highlight && 'text-foreground',
            )}
          >
            {d.label}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{caption}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th scope="row">{d.longLabel}</th>
              <td>{d.display}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
