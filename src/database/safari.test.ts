import { describe, expect, it } from 'vitest'

// Safari/WebKit fails IndexedDB "nextunique"/"prevunique" cursors with
// "UnknownError: Unable to open cursor", which broke every page on iPhone.
// fake-indexeddb supports them, so only a source check can catch a regression.
const sources = import.meta.glob(['/src/**/*.{ts,tsx}', '!/src/**/*.test.*'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

describe('Safari IndexedDB compatibility', () => {
  it('never opens unique cursors', () => {
    const offenders = Object.entries(sources)
      .filter(([, code]) =>
        /\.(uniqueKeys|eachUniqueKey)\(|nextunique|prevunique/.test(
          code.replace(/\/\/.*$/gm, ''),
        ),
      )
      .map(([path]) => path)
    expect(Object.keys(sources).length).toBeGreaterThan(50)
    expect(offenders).toEqual([])
  })
})
