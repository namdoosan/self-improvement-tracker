import { nowIso } from '@/lib/id'
import {
  BACKUP_FORMAT,
  BACKUP_FORMAT_VERSION,
  type BackupFile,
  type TableData,
} from '@/services/backup/backup'
import { db } from './db'

export const LAST_BACKUP_KEY = 'lastBackupAt'

/** Primary-key field of every table, read from the live schema so new tables are included. */
export function tableKeys(): Record<string, string> {
  return Object.fromEntries(
    db.tables.map((t) => [t.name, String(t.schema.primKey.keyPath)]),
  )
}

export async function countRecords(): Promise<Record<string, number>> {
  const entries = await Promise.all(
    db.tables.map(async (t) => [t.name, await t.count()] as const),
  )
  return Object.fromEntries(entries)
}

/** Every user-owned record, with format and app versions and the export time. */
export async function exportAll(): Promise<BackupFile> {
  return db.transaction('r', db.tables, async () => {
    const tables: TableData = {}
    for (const table of db.tables) tables[table.name] = await table.toArray()
    return {
      format: BACKUP_FORMAT,
      formatVersion: BACKUP_FORMAT_VERSION,
      exportedAt: nowIso(),
      appVersion: __APP_VERSION__,
      schemaVersion: db.verno,
      tables,
    }
  })
}

export async function markBackedUp() {
  await db.settings.put({
    key: LAST_BACKUP_KEY,
    value: nowIso(),
    updatedAt: nowIso(),
  })
}

export interface ImportResult {
  added: number
  skipped: number
}

/**
 * Restores a validated backup in one transaction: if anything fails, nothing
 * changes. "merge" only adds records whose keys do not exist yet (local records
 * are never overwritten); "replace" clears all data first.
 */
export async function importBackup(
  backup: BackupFile,
  strategy: 'merge' | 'replace',
): Promise<ImportResult> {
  const keys = tableKeys()
  let added = 0
  let skipped = 0
  await db.transaction('rw', db.tables, async () => {
    if (strategy === 'replace')
      for (const table of db.tables) await table.clear()
    for (const [name, rows] of Object.entries(backup.tables)) {
      const table = db.table(name)
      let incoming = rows
      if (strategy === 'merge') {
        const existing = await table.bulkGet(
          rows.map((r) => r[keys[name]] as string),
        )
        incoming = rows.filter((_, i) => existing[i] === undefined)
        if (name === 'xpTransactions') {
          // A reward already earned locally under another ID must not be added twice.
          const localKeys = new Set(
            await db.xpTransactions.orderBy('eventKey').keys(),
          )
          incoming = incoming.filter(
            (r) => !localKeys.has(r.eventKey as string),
          )
        }
      }
      skipped += rows.length - incoming.length
      added += incoming.length
      await table.bulkAdd(incoming)
    }
  })
  return { added, skipped }
}

/** Removes every record. Defaults (routine, habits) are re-created on the next start. */
export async function deleteAllData() {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) await table.clear()
  })
}
