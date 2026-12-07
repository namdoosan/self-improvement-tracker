import { isLocalDateKey } from '@/lib/date'

export const BACKUP_FORMAT = 'clarisca-backup'
export const BACKUP_FORMAT_VERSION = 1
/** Reject files that are unreasonably large before parsing them. */
export const MAX_BACKUP_BYTES = 50 * 1024 * 1024
const MAX_RECORDS_PER_TABLE = 200_000

export type TableData = Record<string, Array<Record<string, unknown>>>

export interface BackupFile {
  format: typeof BACKUP_FORMAT
  formatVersion: number
  exportedAt: string
  appVersion: string
  /** IndexedDB schema version at export time. */
  schemaVersion: number
  tables: TableData
}

export type ValidationResult =
  | {
      ok: true
      backup: BackupFile
      counts: Record<string, number>
      warnings: string[]
    }
  | { ok: false; errors: string[] }

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' &&
  v !== null &&
  !Array.isArray(v) &&
  Object.getPrototypeOf(v) === Object.prototype

/**
 * Validates an imported backup before anything is written. `tableKeys` maps
 * each known table to its primary-key field. Unknown tables are ignored with
 * a warning; anything malformed is an error, so nothing partial is imported.
 */
export function validateBackup(
  data: unknown,
  tableKeys: Record<string, string>,
  currentSchemaVersion: number,
): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  if (!isPlainObject(data))
    return { ok: false, errors: ['This file is not a Clarisca backup.'] }
  if (data.format !== BACKUP_FORMAT)
    return { ok: false, errors: ['This file is not a Clarisca backup.'] }

  const formatVersion = data.formatVersion
  if (
    typeof formatVersion !== 'number' ||
    !Number.isInteger(formatVersion) ||
    formatVersion < 1
  )
    errors.push('The backup format version is missing or invalid.')
  else if (formatVersion > BACKUP_FORMAT_VERSION)
    errors.push(
      'This backup was made by a newer version of Clarisca. Update the app, then try again.',
    )

  if (
    typeof data.exportedAt !== 'string' ||
    Number.isNaN(Date.parse(data.exportedAt))
  )
    errors.push('The export date is missing or invalid.')
  if (typeof data.appVersion !== 'string')
    errors.push('The app version is missing.')
  if (
    typeof data.schemaVersion !== 'number' ||
    data.schemaVersion > currentSchemaVersion
  )
    errors.push(
      'This backup comes from a newer data format. Update the app, then try again.',
    )

  const counts: Record<string, number> = {}
  const tables: TableData = {}
  if (!isPlainObject(data.tables))
    errors.push('The backup contains no data tables.')
  else {
    for (const [name, rows] of Object.entries(data.tables)) {
      const key = tableKeys[name]
      if (!key) {
        warnings.push(`Ignoring unknown data "${name}".`)
        continue
      }
      if (!Array.isArray(rows)) {
        errors.push(`"${name}" is not a list of records.`)
        continue
      }
      if (rows.length > MAX_RECORDS_PER_TABLE) {
        errors.push(`"${name}" has too many records.`)
        continue
      }
      const seen = new Set<unknown>()
      rows.forEach((row, index) => {
        if (!isPlainObject(row))
          return void errors.push(
            `"${name}" record ${index + 1} is not an object.`,
          )
        const id = row[key]
        if ((typeof id !== 'string' || !id) && typeof id !== 'number')
          return void errors.push(
            `"${name}" record ${index + 1} has no ${key}.`,
          )
        if (seen.has(id))
          return void errors.push(`"${name}" contains the same ${key} twice.`)
        seen.add(id)
        if ('localDate' in row && !isLocalDateKey(row.localDate))
          errors.push(`"${name}" record ${index + 1} has an invalid date.`)
      })
      tables[name] = rows as Array<Record<string, unknown>>
      counts[name] = rows.length
    }
  }

  // Keep the list readable when a file is badly damaged.
  if (errors.length) return { ok: false, errors: errors.slice(0, 10) }
  return {
    ok: true,
    backup: { ...(data as unknown as BackupFile), tables },
    counts,
    warnings,
  }
}

export function backupFilename(exportedAt: Date): string {
  const y = exportedAt.getFullYear()
  const m = String(exportedAt.getMonth() + 1).padStart(2, '0')
  const d = String(exportedAt.getDate()).padStart(2, '0')
  return `clarisca-backup-${y}-${m}-${d}.json`
}
