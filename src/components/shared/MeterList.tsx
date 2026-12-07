export interface MeterRow {
  key: string
  label: string
  value: number
  max: number
  /** The figure shown as text; the bar is decorative and hidden from assistive tech. */
  display: string
}

/**
 * Name, bar, and figure per row. One hue (sage) on a neutral track; every value
 * is printed, so nothing depends on reading the bar or its colour. Rendered as a
 * table so it has a built-in accessible structure.
 */
export function MeterList({
  caption,
  rows,
  nameHeader,
  valueHeader,
}: {
  caption: string
  rows: MeterRow[]
  nameHeader: string
  valueHeader: string
}) {
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">{nameHeader}</th>
          <th scope="col">{valueHeader}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <th
              scope="row"
              className="w-2/5 py-1.5 pr-3 text-left align-middle font-normal"
            >
              {row.label}
            </th>
            <td className="py-1.5 align-middle">
              {/* Figure first in reading order; shown visually after the bar. */}
              <div className="flex flex-row-reverse items-center gap-3">
                {row.display}
                <div
                  className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
                  aria-hidden="true"
                >
                  <div
                    className="h-2 rounded-full bg-sage"
                    style={{
                      width: `${row.max > 0 ? Math.min(100, (row.value / row.max) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
