import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { LAST_BACKUP_KEY } from '@/database/backup'
import { db } from '@/database/db'
import {
  getSetting,
  setSetting,
} from '@/database/repositories/settingsRepository'
import { useToday } from '@/hooks/useToday'
import { addDays, daysBetween, toLocalDateKey } from '@/lib/date'
import { inBackground } from '@/lib/background'

const SNOOZE_KEY = 'backupReminderSnoozedUntil'
const REMIND_AFTER_DAYS = 14

/** Shown only when there is real data and no export in the last two weeks. */
export function BackupReminder() {
  const today = useToday()
  const show = useLiveQuery(async () => {
    const [last, snoozed, xp, notes, journal] = await Promise.all([
      getSetting<string>(LAST_BACKUP_KEY),
      getSetting<string>(SNOOZE_KEY),
      db.xpTransactions.count(),
      db.savedNotes.count(),
      db.journalEntries.count(),
    ])
    if (xp + notes + journal === 0) return false
    if (snoozed && snoozed > today) return false
    return (
      !last ||
      daysBetween(toLocalDateKey(new Date(last)), today) >= REMIND_AFTER_DAYS
    )
  }, [today])

  if (!show) return null
  return (
    <aside
      aria-label="Backup reminder"
      className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-border-subtle bg-secondary px-4 py-3 text-sm text-secondary-foreground"
    >
      <p className="min-w-0 flex-1">
        Your data lives only in this browser. Export a backup now and then so
        you do not lose it.
      </p>
      <Link
        to="/settings"
        className={buttonVariants({ size: 'sm', variant: 'outline' })}
      >
        Back up now
      </Link>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => inBackground(setSetting(SNOOZE_KEY, addDays(today, 7)))}
      >
        Remind me next week
      </Button>
    </aside>
  )
}
