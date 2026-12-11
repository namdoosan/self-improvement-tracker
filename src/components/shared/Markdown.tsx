import { Fragment } from 'react'
import { parseBlocks, parseInline } from '@/lib/markdown'

function InlineText({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, index) => {
        if (part.type === 'strong')
          return <strong key={index}>{part.text}</strong>
        if (part.type === 'em') return <em key={index}>{part.text}</em>
        if (part.type === 'code')
          return (
            <code
              key={index}
              className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]"
            >
              {part.text}
            </code>
          )
        return <Fragment key={index}>{part.text}</Fragment>
      })}
    </>
  )
}

/** Renders the lesson markdown subset as React elements (no raw HTML). */
export function Markdown({ source }: { source: string }) {
  return (
    <div className="space-y-4 leading-relaxed">
      {parseBlocks(source).map((block, index) => {
        switch (block.type) {
          case 'paragraph':
            return (
              <p key={index}>
                <InlineText text={block.text} />
              </p>
            )
          case 'list': {
            const List = block.ordered ? 'ol' : 'ul'
            return (
              <List
                key={index}
                className={`space-y-1.5 pl-5 ${block.ordered ? 'list-decimal' : 'list-disc'} marker:text-sage`}
              >
                {block.items.map((item, i) => (
                  <li key={i}>
                    <InlineText text={item} />
                  </li>
                ))}
              </List>
            )
          }
          case 'code':
            return (
              <pre
                key={index}
                className="overflow-x-auto rounded-lg border border-border-subtle bg-muted p-4 font-mono text-sm leading-normal"
                // Scrollable region must be keyboard reachable.
                tabIndex={0}
                aria-label={
                  block.language
                    ? `${block.language} code example`
                    : 'Code example'
                }
              >
                <code>{block.code}</code>
              </pre>
            )
          case 'table':
            return (
              // Scrollable on narrow screens, so it must be keyboard reachable.
              <section
                key={index}
                className="overflow-x-auto"
                tabIndex={0}
                aria-label="Table"
              >
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr>
                      {block.header.map((cell, i) => (
                        <th
                          key={i}
                          scope="col"
                          className="border border-border-subtle bg-muted px-3 py-2 text-left font-semibold"
                        >
                          <InlineText text={cell} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) => {
                          const Cell = c === 0 ? 'th' : 'td'
                          return (
                            <Cell
                              key={c}
                              scope={c === 0 ? 'row' : undefined}
                              className={`border border-border px-3 py-2 text-left ${c === 0 ? 'font-semibold' : ''}`}
                            >
                              <InlineText text={cell} />
                            </Cell>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )
        }
      })}
    </div>
  )
}
