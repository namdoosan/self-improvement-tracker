import { db } from './db'
import { ensureSeeded } from './seed'

export async function openDatabase(): Promise<void> {
  await db.open()
  await ensureSeeded()
}

/** Plain-language explanation for a database failure. */
export function describeDatabaseError(error: unknown): string {
  const name = error instanceof Error ? error.name : ''
  switch (name) {
    case 'MissingAPIError':
    case 'InvalidStateError':
      return 'This browser is not allowing Clarisca to store data. Private or incognito windows and some strict privacy settings block local storage. Try a normal browser window.'
    case 'VersionError':
      return 'Your saved data was created by a newer version of Clarisca. Reload the page to get the latest version.'
    case 'QuotaExceededError':
      return 'Your device is out of storage space for this site. Free up some space, then reload.'
    default:
      return error instanceof Error
        ? error.message
        : 'The local database could not be opened.'
  }
}
