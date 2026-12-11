import { useLiveQuery } from 'dexie-react-hooks'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
  EmptyState,
  ErrorMessage,
  LoadingState,
} from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { inputClass } from '@/components/ui/field-props'
import * as journalRepo from '@/database/repositories/journalRepository'
import type { Mood } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { addDays, formatLocalDate } from '@/lib/date'
import { cn } from '@/lib/utils'
import { MOODS, moodLabels } from './labels'

export function MoodView() {
  const today = useToday()
  const from = addDays(today, -29)
  const moods = useLiveQuery(
    () => journalRepo.listMoodsBetween(from, today),
    [from, today],
  )
  const [mood, setMood] = useState<Mood | null>(null)
  const [note, setNote] = useState('')
  const [skipped, setSkipped] = useState(false)
  const { error, run } = useAction()

  if (!moods) return <LoadingState />
  const todays = moods.filter((m) => m.localDate === today)
  const counts = MOODS.map((m) => ({
    mood: m,
    count: moods.filter((log) => log.mood === m).length,
  }))
  const recent = [...moods].reverse().slice(0, 14)

  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-sm text-muted-foreground">
        An optional check-in. It is never required, and the summary below only
        counts what you recorded. It is not a health assessment and does not
        interpret your mood.
      </p>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {!skipped && (
        <Card className="space-y-4">
          <h2 className="text-xl">
            {todays.length
              ? 'Check in again today'
              : 'How are you feeling today?'}
          </h2>
          {todays.length > 0 && (
            <p className="text-sm text-muted-foreground">
              Today you recorded:{' '}
              {todays.map((t) => moodLabels[t.mood]).join(', ')}.
            </p>
          )}
          <fieldset>
            <legend className="sr-only">Mood</legend>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <label
                  key={m}
                  className="flex h-11 cursor-pointer items-center rounded-full border border-border px-4 text-sm has-checked:border-primary has-checked:bg-secondary has-checked:font-semibold has-checked:text-secondary-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    name="mood"
                    className="sr-only"
                    checked={mood === m}
                    onChange={() => setMood(m)}
                  />
                  {moodLabels[m]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="space-y-1.5">
            <label htmlFor="mood-note" className="block text-sm font-medium">
              Note{' '}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <input
              id="mood-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={cn(inputClass, 'h-12')}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={!mood}
              onClick={async () => {
                if (
                  mood &&
                  (await run(() => journalRepo.addMood(today, mood, note)))
                ) {
                  setMood(null)
                  setNote('')
                }
              }}
            >
              Save check-in
            </Button>
            <Button variant="ghost" onClick={() => setSkipped(true)}>
              Skip
            </Button>
          </div>
        </Card>
      )}

      <section aria-labelledby="mood-summary" className="space-y-3">
        <h2 id="mood-summary" className="text-xl">
          Last 30 days
        </h2>
        {moods.length === 0 ? (
          <EmptyState title="No check-ins yet">
            Check-ins you choose to record will be counted here.
          </EmptyState>
        ) : (
          <>
            <table className="w-full max-w-md text-sm">
              <caption className="sr-only">
                Number of check-ins per mood in the last 30 days
              </caption>
              <tbody>
                {counts.map(({ mood: m, count }) => (
                  <tr key={m} className="border-b border-border-subtle">
                    <th scope="row" className="py-2 text-left font-medium">
                      {moodLabels[m]}
                    </th>
                    <td className="py-2 text-right tabular-nums">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3 className="font-sans text-sm font-semibold">
              Recent check-ins
            </h3>
            <ul className="space-y-1">
              {recent.map((log) => (
                <li key={log.id} className="flex items-center gap-3 text-sm">
                  <span className="w-32 text-muted-foreground">
                    {formatLocalDate(log.localDate, {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                  <span className="font-medium">{moodLabels[log.mood]}</span>
                  {log.note && (
                    <span className="truncate text-muted-foreground">
                      — {log.note}
                    </span>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="ml-auto size-9"
                    aria-label={`Delete check-in from ${formatLocalDate(log.localDate)}`}
                    onClick={() => run(() => journalRepo.deleteMood(log.id))}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  )
}
