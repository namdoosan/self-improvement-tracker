import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

type Phase =
  | { name: 'idle' }
  | { name: 'planning' | 'speaking'; endsAt: number }
  | { name: 'done' }

const format = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

/**
 * Plan-then-speak timer. Remaining time is computed from an end timestamp, so it
 * stays correct if the tab is throttled in the background; the interval only
 * refreshes the display.
 */
export function SpeakingTimer({
  planningSeconds,
  speakingSeconds,
}: {
  planningSeconds: number
  speakingSeconds: number
}) {
  const [phase, setPhase] = useState<Phase>({ name: 'idle' })
  const [now, setNow] = useState(() => Date.now())
  const running = phase.name === 'planning' || phase.name === 'speaking'

  // Ticks refresh the display and advance the phase when its end time passes.
  useEffect(() => {
    if (phase.name !== 'planning' && phase.name !== 'speaking') return
    const { name, endsAt } = phase
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t < endsAt) return
      setPhase(
        name === 'planning'
          ? { name: 'speaking', endsAt: t + speakingSeconds * 1000 }
          : { name: 'done' },
      )
    }, 250)
    return () => clearInterval(id)
  }, [phase, speakingSeconds])

  const remaining = running ? phase.endsAt - now : 0

  const start = (name: 'planning' | 'speaking', seconds: number) => {
    setNow(Date.now())
    setPhase({ name, endsAt: Date.now() + seconds * 1000 })
  }

  const label =
    phase.name === 'planning'
      ? 'Planning: make notes, keywords only'
      : phase.name === 'speaking'
        ? 'Speaking: talk out loud now'
        : phase.name === 'done'
          ? 'Time is up. Review yourself with the checklist below.'
          : `Plan for ${planningSeconds} seconds, then speak for ${speakingSeconds} seconds.`

  return (
    <div className="space-y-4 rounded-xl border border-border-subtle bg-card p-5 text-center">
      <p className="text-sm font-medium" aria-live="polite">
        {label}
      </p>
      {running && (
        <p
          className="font-mono text-5xl tabular-nums"
          role="timer"
          aria-label={`${format(remaining)} remaining`}
        >
          {format(remaining)}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        {!running && (
          <Button onClick={() => start('planning', planningSeconds)}>
            {phase.name === 'done' ? 'Start again' : 'Start planning'}
          </Button>
        )}
        {phase.name === 'planning' && (
          <Button
            variant="outline"
            onClick={() => start('speaking', speakingSeconds)}
          >
            Start speaking now
          </Button>
        )}
        {running && (
          <Button variant="ghost" onClick={() => setPhase({ name: 'done' })}>
            Stop
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Nothing is recorded. Speak aloud on your own; audio recording is not
        part of this version.
      </p>
    </div>
  )
}
