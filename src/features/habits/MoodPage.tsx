import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { MoodGrid } from '@/components/shared/MoodGrid'
import { PageHeader } from '@/components/shared/PageHeader'
import {
  EmptyState,
  ErrorMessage,
  LoadingState,
} from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { fieldProps, inputClass } from '@/components/ui/field-props'
import * as journalRepo from '@/database/repositories/journalRepository'
import type { CheckInMood, MoodLog } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { addDays, formatLocalDate } from '@/lib/date'
import { cn } from '@/lib/utils'
import { useMoods } from './hooks'
import { CHECK_IN_MOODS, moodMeta } from './labels'

const options = CHECK_IN_MOODS.map((value) => ({ value, ...moodMeta[value] }))

export function MoodPage() {
  const today = useToday()
  const moods = useMoods(addDays(today, -29), today)
  const todayLog = moods?.filter((m) => m.localDate === today).at(-1)

  return (
    <>
      <PageHeader
        title="How are you today?"
        documentTitle="Mood check-in"
        description="Pick the one that fits best. You can change it later."
        mascot="encourage"
        back={{ to: '/habits', label: 'My Habit Tracker' }}
      />
      {!moods ? (
        <LoadingState />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
          {/* Mounted after loading, so it starts from today's saved check-in; a new day remounts. */}
          <CheckInForm key={today} today={today} saved={todayLog} />
          <MoodHistory moods={moods} />
        </div>
      )}
    </>
  )
}

function CheckInForm({ today, saved }: { today: string; saved?: MoodLog }) {
  const { error, run } = useAction()
  const savedMood =
    saved && CHECK_IN_MOODS.includes(saved.mood as CheckInMood)
      ? (saved.mood as CheckInMood)
      : null
  const [mood, setMood] = useState<CheckInMood | null>(savedMood)
  const [note, setNote] = useState(saved?.note ?? '')
  const [status, setStatus] = useState<string | null>(null)
  const unchanged = mood === savedMood && note === (saved?.note ?? '')

  return (
    <Card>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!mood) return
          if (await run(() => journalRepo.saveDailyMood(today, mood, note)))
            setStatus(
              `Saved: ${moodMeta[mood].label}. Thank you for checking in.`,
            )
        }}
      >
        <MoodGrid
          options={options}
          value={mood}
          onChange={(value) => {
            setMood(value)
            setStatus(null)
          }}
          name="mood"
          legend="Today's mood"
        />
        <Field label="Note" htmlFor="mood-note" optional>
          <textarea
            {...fieldProps('mood-note')}
            rows={3}
            maxLength={500}
            value={note}
            onChange={(e) => {
              setNote(e.target.value)
              setStatus(null)
            }}
            placeholder="What’s on your mind?"
            className={cn(inputClass, 'min-h-28 py-3')}
          />
        </Field>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <Button
          type="submit"
          className="w-full"
          disabled={!mood || (saved !== undefined && unchanged)}
        >
          {saved ? 'Update mood' : 'Save mood'}
        </Button>
        <output
          aria-live="polite"
          className="block text-center text-sm font-bold text-sage"
        >
          {status}
        </output>
        <p className="text-center text-[13px] text-muted-foreground">
          Check-ins are just for you and stay on this device. They are not a
          health assessment.
        </p>
      </form>
    </Card>
  )
}

function MoodHistory({ moods }: { moods: MoodLog[] }) {
  const { error, run } = useAction()
  const recent = [...moods].reverse()
  return (
    <Card className="space-y-3">
      <h2 className="text-lg font-bold">Last 30 days</h2>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {recent.length === 0 ? (
        <EmptyState title="No check-ins yet" className="shadow-none">
          Your check-ins will appear here.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {recent.map((log) => (
            <li key={log.id} className="flex min-h-16 items-center gap-3 py-2">
              <span aria-hidden="true" className="text-2xl">
                {moodMeta[log.mood].emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">
                  {moodMeta[log.mood].label}
                </span>
                <span className="block text-[13px] text-muted-foreground">
                  {formatLocalDate(log.localDate, {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}
                  {log.note && ` · ${log.note}`}
                </span>
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete check-in from ${formatLocalDate(log.localDate)}`}
                onClick={() => run(() => journalRepo.deleteMood(log.id))}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
