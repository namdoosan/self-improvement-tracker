import { describe, expect, it } from 'vitest'
import { backupFilename, validateBackup } from './backup'

const keys = { journalEntries: 'id', settings: 'key' }
const valid = {
  format: 'clarisca-backup',
  formatVersion: 1,
  exportedAt: '2026-12-07T12:00:00.000Z',
  appVersion: '0.1.0',
  schemaVersion: 6,
  tables: {
    journalEntries: [
      { id: 'j1', localDate: '2026-12-07', title: '', content: 'x' },
    ],
    settings: [{ key: 'theme', value: 'dark' }],
  },
}

describe('backup validation', () => {
  it('accepts a valid backup and counts records', () => {
    const result = validateBackup(valid, keys, 6)
    expect(result).toMatchObject({
      ok: true,
      counts: { journalEntries: 1, settings: 1 },
      warnings: [],
    })
  })

  it('rejects files that are not Clarisca backups', () => {
    for (const bad of [null, [], 'text', { format: 'other' }])
      expect(validateBackup(bad, keys, 6).ok).toBe(false)
  })

  it('rejects newer format or schema versions', () => {
    expect(validateBackup({ ...valid, formatVersion: 2 }, keys, 6).ok).toBe(
      false,
    )
    expect(validateBackup({ ...valid, schemaVersion: 7 }, keys, 6).ok).toBe(
      false,
    )
  })

  it('rejects malformed records: missing keys, duplicates, bad dates, non-objects', () => {
    const tables = (journalEntries: unknown) => ({
      ...valid,
      tables: { journalEntries },
    })
    expect(validateBackup(tables([{ title: 'no id' }]), keys, 6).ok).toBe(false)
    expect(
      validateBackup(
        tables([
          { id: 'a', localDate: '2026-12-07' },
          { id: 'a', localDate: '2026-12-07' },
        ]),
        keys,
        6,
      ).ok,
    ).toBe(false)
    expect(
      validateBackup(tables([{ id: 'a', localDate: '07/12/2026' }]), keys, 6)
        .ok,
    ).toBe(false)
    expect(validateBackup(tables(['string']), keys, 6).ok).toBe(false)
    expect(validateBackup(tables('not a list'), keys, 6).ok).toBe(false)
  })

  it('ignores unknown tables with a warning', () => {
    const result = validateBackup(
      { ...valid, tables: { ...valid.tables, somethingElse: [] } },
      keys,
      6,
    )
    expect(result.ok && result.warnings).toEqual([
      'Ignoring unknown data "somethingElse".',
    ])
  })

  it('names files by local date', () => {
    expect(backupFilename(new Date(2026, 11, 7, 23, 30))).toBe(
      'clarisca-backup-2026-12-07.json',
    )
  })
})
