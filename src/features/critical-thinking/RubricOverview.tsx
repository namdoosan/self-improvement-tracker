import type { Rubric } from '@/content/types'

/** Read-only rubric, so learners can see the criteria before they write. */
export function RubricOverview({ rubric }: { rubric: Rubric }) {
  return (
    <details className="rounded-xl border border-border-subtle bg-card px-5 py-4">
      <summary className="cursor-pointer font-medium">
        How responses are reviewed: the {rubric.dimensions.length}-part rubric
      </summary>
      <p className="mt-3 text-sm text-muted-foreground">
        You score your own response from 1 to 4 on each dimension. Clarisca does
        not grade responses automatically, and scores are feedback for your next
        attempt, not a measure of ability.
      </p>
      <dl className="mt-4 space-y-4">
        {rubric.dimensions.map((d) => (
          <div key={d.id}>
            <dt className="font-semibold">{d.label}</dt>
            <dd className="text-sm text-muted-foreground">{d.question}</dd>
            <dd>
              <ol className="mt-1 space-y-0.5 text-sm">
                {d.descriptors.map((text, i) => (
                  <li key={i}>
                    <span className="font-medium tabular-nums">{i + 1}</span> —{' '}
                    {text}
                  </li>
                ))}
              </ol>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
