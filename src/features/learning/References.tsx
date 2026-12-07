import { ExternalLink } from 'lucide-react'
import type { ContentReference } from '@/content/types'

const sourceTypeLabels: Record<ContentReference['sourceType'], string> = {
  'academic-paper': 'Research paper',
  book: 'Book',
  'official-docs': 'Official documentation',
  'primary-source': 'Primary source',
  reference: 'Reference work',
  other: 'Source',
}

export function References({ references }: { references: ContentReference[] }) {
  return (
    <section aria-labelledby="references-heading" className="space-y-3">
      <h2 id="references-heading" className="text-xl">
        References
      </h2>
      <p className="text-sm text-muted-foreground">
        The lesson is complete without opening these; links need an internet
        connection.
      </p>
      <ol className="list-decimal space-y-2 pl-5 text-sm">
        {references.map((ref) => (
          <li key={ref.id}>
            {ref.authorOrOrganization}
            {ref.publicationYear ? ` (${ref.publicationYear})` : ''}.{' '}
            <cite className="italic">{ref.title}</cite>
            {ref.publishedIn ? `. ${ref.publishedIn}` : ''}.{' '}
            <span className="text-muted-foreground">
              {sourceTypeLabels[ref.sourceType]}.
            </span>
            {ref.doi && (
              <span className="text-muted-foreground"> DOI: {ref.doi}.</span>
            )}
            {ref.url && (
              <>
                {' '}
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
                >
                  Open source
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
