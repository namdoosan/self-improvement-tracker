import { useLiveQuery } from 'dexie-react-hooks'
import { CheckCircle2, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import {
  EmptyState,
  ErrorMessage,
  LoadingState,
} from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { inputClass } from '@/components/ui/field-props'
import * as focusRepo from '@/database/repositories/focusRepository'
import type { FocusSession } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { addDays, formatLocalDate } from '@/lib/date'
import { cn } from '@/lib/utils'
import {
  formatDuration,
  isFinished,
  pause,
  remainingMs,
  resume,
  type ActiveFocus,
} from '@/services/focus/timer'

const PRESETS = [25, 50]

export function FocusView() {
  const today = useToday()
  const weekStart = addDays(today, -6)
  const active = useLiveQuery(
    async () => (await focusRepo.getActiveFocus()) ?? null,
    [],
  )
  const sessions = useLiveQuery(
    () => focusRepo.listFocusSessionsBetween(weekStart, today),
    [weekStart, today],
  )
  const [finished, setFinished] = useState<FocusSession | null>(null)
  const { error, run } = useAction()

  if (active === undefined || !sessions) return <LoadingState />
  const minutes = (list: FocusSession[]) =>
    Math.round(list.reduce((sum, s) => sum + s.durationSeconds, 0) / 60)

  return (
    <div className="space-y-6">
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {finished && !active && (
        <output className="flex items-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm text-accent-foreground">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Session saved: {Math.round(finished.durationSeconds / 60)} focused
          minutes
          {finished.taskLabel ? ` on “${finished.taskLabel}”` : ''}.
        </output>
      )}

      {active ? (
        <RunningTimer state={active} onFinished={setFinished} run={run} />
      ) : (
        <StartForm
          onStart={(mins, label) =>
            run(() => focusRepo.startFocus(mins, label, Date.now()))
          }
        />
      )}

      <section aria-labelledby="focus-history" className="space-y-3">
        <h2 id="focus-history" className="text-xl">
          Recent sessions
        </h2>
        <p className="text-sm text-muted-foreground">
          Today: {minutes(sessions.filter((s) => s.localDate === today))}{' '}
          focused minutes · last 7 days: {minutes(sessions)} minutes
        </p>
        {sessions.length === 0 ? (
          <EmptyState title="No focus sessions in the last 7 days" />
        ) : (
          <ul className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-card">
            {sessions.map((s) => (
              <li
                key={s.id}
                className="flex items-center gap-3 px-4 py-2.5 text-sm"
              >
                <span className="w-28 shrink-0 text-muted-foreground">
                  {formatLocalDate(s.localDate, {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
                <span className="min-w-0 flex-1 truncate">
                  {Math.round(s.durationSeconds / 60)} min
                  {s.taskLabel ? ` · ${s.taskLabel}` : ''}
                  {s.status === 'ended-early' && (
                    <span className="text-muted-foreground">
                      {' '}
                      · ended early
                    </span>
                  )}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9"
                  aria-label="Delete this session"
                  onClick={() => run(() => focusRepo.deleteFocusSession(s.id))}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function StartForm({
  onStart,
}: {
  onStart: (minutes: number, label: string) => Promise<boolean>
}) {
  const [minutes, setMinutes] = useState('25')
  const [label, setLabel] = useState('')
  const value = Number(minutes)
  const valid = Number.isInteger(value) && value >= 1 && value <= 180

  return (
    <Card className="space-y-4">
      <h2 className="text-xl">Start a focus session</h2>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Length</legend>
        <div className="flex flex-wrap items-end gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p}
              variant={value === p ? 'default' : 'outline'}
              aria-pressed={value === p}
              onClick={() => setMinutes(String(p))}
            >
              {p} min
            </Button>
          ))}
          <div className="space-y-1">
            <label
              htmlFor="focus-minutes"
              className="block text-xs font-medium"
            >
              Custom minutes
            </label>
            <input
              id="focus-minutes"
              type="number"
              inputMode="numeric"
              min={1}
              max={180}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              aria-invalid={!valid || undefined}
              aria-describedby="focus-minutes-hint"
              className={cn(inputClass, 'h-12 w-28')}
            />
          </div>
        </div>
        <p
          id="focus-minutes-hint"
          className={cn(
            'mt-1 text-xs',
            valid ? 'text-muted-foreground' : 'text-destructive',
          )}
        >
          Whole minutes from 1 to 180.
        </p>
      </fieldset>
      <div className="space-y-1.5">
        <label htmlFor="focus-label" className="block text-sm font-medium">
          What are you working on?{' '}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input
          id="focus-label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className={cn(inputClass, 'h-12')}
        />
      </div>
      <Button disabled={!valid} onClick={() => onStart(value, label)}>
        Start focusing
      </Button>
    </Card>
  )
}

function RunningTimer({
  state,
  onFinished,
  run,
}: {
  state: ActiveFocus
  onFinished: (s: FocusSession) => void
  run: (action: () => Promise<unknown>) => Promise<boolean>
}) {
  const [now, setNow] = useState(() => Date.now())
  const [confirmCancel, setConfirmCancel] = useState(false)
  const paused = state.pausedAt !== undefined

  // The interval only refreshes the display; time is always derived from the stored timestamps.
  // When the planned time is reached (also after a refresh or reopening), record the session.
  useEffect(() => {
    let done = false
    const tick = () => {
      const t = Date.now()
      setNow(t)
      if (!done && isFinished(state, t)) {
        done = true
        void run(async () => onFinished(await focusRepo.finishFocus(state, t)))
      }
    }
    tick()
    const id = setInterval(tick, 500)
    return () => clearInterval(id)
  }, [state, onFinished, run])

  const left = remainingMs(state, now)

  return (
    <Card className="space-y-5 text-center">
      <p className="text-sm font-medium" aria-live="polite">
        {paused ? 'Paused' : 'Focusing'}
        {state.taskLabel ? ` · ${state.taskLabel}` : ''}
      </p>
      <p
        className="font-mono text-6xl tabular-nums"
        role="timer"
        aria-label={`${formatDuration(left)} remaining`}
      >
        {formatDuration(left)}
      </p>
      <p className="text-xs text-muted-foreground">
        The timer keeps correct time if you switch tabs, refresh, or close the
        browser.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {paused ? (
          <Button
            onClick={() =>
              run(() => focusRepo.saveActiveFocus(resume(state, Date.now())))
            }
          >
            Resume
          </Button>
        ) : (
          <Button
            variant="outline"
            onClick={() =>
              run(() => focusRepo.saveActiveFocus(pause(state, Date.now())))
            }
          >
            Pause
          </Button>
        )}
        <Button
          variant="outline"
          onClick={() =>
            run(async () =>
              onFinished(await focusRepo.finishFocus(state, Date.now())),
            )
          }
        >
          Finish now
        </Button>
        <Button variant="ghost" onClick={() => setConfirmCancel(true)}>
          Cancel
        </Button>
      </div>
      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this session?"
        description="The session will not be recorded. Use “Finish now” to keep the time you have focused."
        confirmLabel="Cancel session"
        onConfirm={() => focusRepo.cancelFocus()}
        onClose={() => setConfirmCancel(false)}
      />
    </Card>
  )
}
