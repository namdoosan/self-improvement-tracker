import { isLocalDateKey } from '@/lib/date'

/** Lower-case, trimmed, de-duplicated tags from a comma-separated string. */
export function parseTags(input: string): string[] {
  return [
    ...new Set(
      input
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  ].slice(0, 20)
}

/**
 * Only http(s) links are accepted, so a saved note can never carry a
 * `javascript:` or `data:` URL into an href. Returns undefined when empty.
 */
export function normaliseSourceUrl(input: string): {
  url?: string
  error?: string
} {
  const trimmed = input.trim()
  if (!trimmed) return {}
  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'https:' && url.protocol !== 'http:')
      return { error: 'Use a link starting with https:// or http://.' }
    return { url: url.toString() }
  } catch {
    return {
      error: 'Enter a full link, for example https://example.com/article.',
    }
  }
}

/** Case-insensitive match of every search word against any of the fields. */
export function matchesSearch(
  query: string,
  fields: Array<string | undefined>,
): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const haystack = fields.filter(Boolean).join(' ').toLowerCase()
  return words.every((word) => haystack.includes(word))
}

/** Inclusive local-date range filter; empty bounds are open. */
export function inDateRange(date: string, from: string, to: string): boolean {
  if (from && isLocalDateKey(from) && date < from) return false
  if (to && isLocalDateKey(to) && date > to) return false
  return true
}
