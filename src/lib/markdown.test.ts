import { describe, expect, it } from 'vitest'
import { parseBlocks, parseInline } from './markdown'

describe('parseBlocks', () => {
  it('parses paragraphs, lists, code, and tables', () => {
    const blocks = parseBlocks(
      [
        'First line',
        'continues here.',
        '',
        '- one',
        '- two',
        '',
        '1. first',
        '2. second',
        '',
        '```js',
        'const a = 1',
        '',
        'console.log(a)',
        '```',
        '',
        '| A | B |',
        '| --- | --- |',
        '| 1 | 2 |',
      ].join('\n'),
    )
    expect(blocks).toEqual([
      { type: 'paragraph', text: 'First line continues here.' },
      { type: 'list', ordered: false, items: ['one', 'two'] },
      { type: 'list', ordered: true, items: ['first', 'second'] },
      { type: 'code', language: 'js', code: 'const a = 1\n\nconsole.log(a)' },
      { type: 'table', header: ['A', 'B'], rows: [['1', '2']] },
    ])
  })

  it('rejects malformed content instead of rendering it wrongly', () => {
    expect(() => parseBlocks('```\nno end')).toThrow()
    expect(() => parseBlocks('| A |\n| 1 |')).toThrow()
  })
})

describe('parseInline', () => {
  it('splits bold, italic, and code spans', () => {
    expect(parseInline('A **bold** and *soft* `x < y` end')).toEqual([
      { type: 'text', text: 'A ' },
      { type: 'strong', text: 'bold' },
      { type: 'text', text: ' and ' },
      { type: 'em', text: 'soft' },
      { type: 'text', text: ' ' },
      { type: 'code', text: 'x < y' },
      { type: 'text', text: ' end' },
    ])
  })

  it('leaves a lone asterisk as text', () => {
    expect(parseInline('5 * 3')).toEqual([{ type: 'text', text: '5 * 3' }])
  })
})
