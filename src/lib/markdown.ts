/*
 * Tiny markdown subset parser for bundled lesson content. It produces data,
 * not HTML, so rendering never uses dangerouslySetInnerHTML.
 * Supported: paragraphs, "- " and "1. " lists, ``` fenced code, | tables |,
 * and inline **bold**, *italic*, `code`.
 */

export type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'code'; language?: string; code: string }
  | { type: 'table'; header: string[]; rows: string[][] }

export type Inline = { type: 'text' | 'strong' | 'em' | 'code'; text: string }

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim())

export function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }

    const fence = /^```(\w*)\s*$/.exec(line.trim())
    if (fence) {
      const code: string[] = []
      i++
      while (i < lines.length && lines[i].trim() !== '```')
        code.push(lines[i++])
      if (i >= lines.length)
        throw new Error('Unclosed code fence in lesson content')
      i++ // closing fence
      blocks.push({
        type: 'code',
        language: fence[1] || undefined,
        code: code.join('\n'),
      })
      continue
    }

    if (line.trim().startsWith('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().startsWith('|'))
        rows.push(splitRow(lines[i++]))
      const [header, divider, ...body] = rows
      if (!divider || !divider.every((cell) => /^:?-{3,}:?$/.test(cell)))
        throw new Error('Table needs a header row and a --- divider row')
      blocks.push({ type: 'table', header, rows: body })
      continue
    }

    const listMatch = /^(\s*)([-*]|\d+\.)\s+/.exec(line)
    if (listMatch) {
      const ordered = /\d/.test(listMatch[2])
      const items: string[] = []
      while (i < lines.length) {
        const item = /^\s*([-*]|\d+\.)\s+(.*)$/.exec(lines[i])
        if (item && /\d/.test(item[1]) === ordered) items.push(item[2])
        else if (lines[i].trim() && !item && items.length)
          items[items.length - 1] += ` ${lines[i].trim()}`
        else break
        i++
      }
      blocks.push({ type: 'list', ordered, items })
      continue
    }

    const paragraph: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*([-*]|\d+\.)\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('|')
    )
      paragraph.push(lines[i++].trim())
    blocks.push({ type: 'paragraph', text: paragraph.join(' ') })
  }
  return blocks
}

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = []
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g
  let last = 0
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0
    if (index > last)
      parts.push({ type: 'text', text: text.slice(last, index) })
    const token = match[0]
    if (token.startsWith('**'))
      parts.push({ type: 'strong', text: token.slice(2, -2) })
    else if (token.startsWith('`'))
      parts.push({ type: 'code', text: token.slice(1, -1) })
    else parts.push({ type: 'em', text: token.slice(1, -1) })
    last = index + token.length
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) })
  return parts
}
