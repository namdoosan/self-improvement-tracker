import { createId, nowIso } from '@/lib/id'
import type { XpEvent } from '@/services/gamification/xp'
import { db } from '../db'
import type { XpTransaction } from '../schema'

/*
 * Must be called inside a transaction that includes db.xpTransactions, so the
 * reward commits or rolls back together with the progress it rewards. The
 * check-then-add is safe because IndexedDB serialises read-write transactions;
 * the unique index on eventKey is a second guard.
 */
export async function awardXp(event: XpEvent): Promise<boolean> {
  if (await db.xpTransactions.where('eventKey').equals(event.eventKey).count())
    return false
  await db.xpTransactions.add({ ...event, id: createId(), createdAt: nowIso() })
  return true
}

/** Removes a reward whose completion was undone (e.g. a routine item un-ticked). */
export async function revokeXp(eventKey: string): Promise<void> {
  await db.xpTransactions.where('eventKey').equals(eventKey).delete()
}

export async function totalXp(): Promise<number> {
  let total = 0
  await db.xpTransactions.each((t) => (total += t.amount))
  return total
}

export function listXp(limit: number): Promise<XpTransaction[]> {
  return db.xpTransactions.orderBy('createdAt').reverse().limit(limit).toArray()
}
