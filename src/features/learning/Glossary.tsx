import type { GlossaryTerm } from '@/content/types'

export function Glossary({ terms }: { terms: GlossaryTerm[] }) {
  return (
    <section aria-labelledby="glossary-heading" className="space-y-3">
      <h2 id="glossary-heading" className="text-xl">
        Glossary
      </h2>
      <dl className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-card">
        {terms.map((term) => (
          <div
            key={term.term}
            className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4"
          >
            <dt className="font-semibold">{term.term}</dt>
            <dd className="space-y-1 text-sm">
              <p>{term.definition}</p>
              {term.indonesianNote && (
                <p className="text-muted-foreground">
                  <span className="font-medium">ID: </span>
                  <span lang="id">{term.indonesianNote}</span>
                </p>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
