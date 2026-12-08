import { useLiveQuery } from 'dexie-react-hooks'
import { Moon, Sun, Timer, WifiOff } from 'lucide-react'
import { Link } from 'react-router'
import { getActiveFocus } from '@/database/repositories/focusRepository'
import { useTheme } from '@/app/providers/theme-context'
import { BrandMark } from '@/components/shared/BrandMark'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/utils'
import { toLocalDateKey } from '@/lib/date'

function greetingFor(date: Date): string {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function AppHeader() {
  const { resolvedTheme, setPreference } = useTheme()
  const online = useOnlineStatus()
  const now = useNow()
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
  // A running timer lives in settings, so this stays correct across tabs and reloads.
  const focusActive = useLiveQuery(
    async () => Boolean(await getActiveFocus()),
    [],
  )

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-border/70 bg-background/75 px-4 backdrop-blur-md md:px-8">
      <BrandMark className="md:hidden" />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate font-serif text-lg">{greetingFor(now)}</p>
        <p className="truncate text-xs text-muted-foreground">
          <time dateTime={toLocalDateKey(now)}>
            {now.toLocaleDateString(undefined, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </time>
        </p>
      </div>

      {/* Live region is always mounted so the change to offline is announced. */}
      <output aria-live="polite">
        {!online && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium">
            <WifiOff className="size-3.5" aria-hidden="true" />
            Offline
          </span>
        )}
      </output>

      {focusActive && (
        <Link
          to="/journal/focus"
          className="inline-flex items-center gap-1.5 rounded-full border border-sage bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"
        >
          <Timer className="size-3.5" aria-hidden="true" />
          Focus session
        </Link>
      )}

      <Link
        to="/routine"
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'hidden sm:inline-flex',
        )}
      >
        Resume today
      </Link>

      <Button
        variant="ghost"
        size="icon"
        aria-label={`Switch to ${nextTheme} theme`}
        title={`Switch to ${nextTheme} theme`}
        onClick={() => setPreference(nextTheme)}
      >
        {resolvedTheme === 'dark' ? (
          <Sun aria-hidden="true" />
        ) : (
          <Moon aria-hidden="true" />
        )}
      </Button>
    </header>
  )
}
