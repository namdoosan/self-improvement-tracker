import { beforeEach, describe, expect, it } from 'vitest'
import { validateBackup } from '@/services/backup/backup'
import {
  countRecords,
  deleteAllData,
  exportAll,
  importBackup,
  tableKeys,
} from './backup'
import { db } from './db'
import { completeLesson } from './repositories/lessonRepository'
import { createEntry } from './repositories/journalRepository'
import { ensureSeeded } from './seed'

beforeEach(async () => {
  await db.delete({ disableAutoOpen: false })
})

const roundTrip = async () => {
  const exported = JSON.parse(JSON.stringify(await exportAll()))
  const result = validateBackup(exported, tableKeys(), db.verno)
  if (!result.ok) throw new Error(result.errors.join('; '))
  return result.backup
}

describe('backup and restore', () => {
  it('exports every table with format version, app version, and timestamp, and validates its own output', async () => {
    await ensureSeeded()
    await createEntry({ localDate: '2026-12-07', title: 't', content: 'c' })
    const backup = await roundTrip()
    expect(backup).toMatchObject({
      format: 'clarisca-backup',
      formatVersion: 1,
      schemaVersion: db.verno,
    })
    expect(typeof backup.appVersion).toBe('string')
    expect(Object.keys(backup.tables).sort()).toEqual(
      db.tables.map((t) => t.name).sort(),
    )
    expect(backup.tables.journalEntries).toHaveLength(1)
  })

  it('replace restores exactly the backup', async () => {
    await createEntry({
      localDate: '2026-12-07',
      title: 'kept in backup',
      content: 'c',
    })
    const backup = await roundTrip()
    await deleteAllData()
    await createEntry({
      localDate: '2026-12-08',
      title: 'local only',
      content: 'c',
    })

    await importBackup(backup, 'replace')
    const titles = (await db.journalEntries.toArray()).map((e) => e.title)
    expect(titles).toEqual(['kept in backup'])
  })

  it('merge adds new records and never overwrites local ones, including earned XP', async () => {
    await completeLesson('l1', 'high', '2026-12-07')
    await createEntry({
      localDate: '2026-12-07',
      title: 'original',
      content: 'c',
    })
    const backup = await roundTrip()

    await db.journalEntries.toCollection().modify({ title: 'edited locally' })
    await deleteAllData()
    await completeLesson('l1', 'high', '2026-12-07') // same reward, new transaction ID
    await createEntry({
      localDate: '2026-12-09',
      title: 'newer local',
      content: 'c',
    })

    const result = await importBackup(backup, 'merge')
    expect(result.added).toBeGreaterThan(0)
    expect(
      await db.xpTransactions.where('eventKey').equals('lesson:l1').count(),
    ).toBe(1)
    expect(
      (await db.journalEntries.toArray()).map((e) => e.title).sort(),
    ).toEqual(['newer local', 'original'])
  })

  it('rolls back completely if any record fails to import', async () => {
    await createEntry({ localDate: '2026-12-07', title: 'local', content: 'c' })
    const before = await countRecords()
    const backup = await roundTrip()
    // Two XP rows with the same eventKey violate the unique index mid-import.
    backup.tables.xpTransactions = [
      {
        id: 'x1',
        eventKey: 'dup',
        sourceType: 'lesson',
        sourceId: 's',
        amount: 1,
        localDate: '2026-12-07',
        createdAt: '',
      },
      {
        id: 'x2',
        eventKey: 'dup',
        sourceType: 'lesson',
        sourceId: 's',
        amount: 1,
        localDate: '2026-12-07',
        createdAt: '',
      },
    ]
    await expect(importBackup(backup, 'replace')).rejects.toThrow()
    expect(await countRecords()).toEqual(before)
    expect((await db.journalEntries.toArray())[0].title).toBe('local')
  })

  it('deletes all data', async () => {
    await ensureSeeded()
    await createEntry({ localDate: '2026-12-07', title: 't', content: 'c' })
    await deleteAllData()
    expect(Object.values(await countRecords()).every((n) => n === 0)).toBe(true)
  })
})
