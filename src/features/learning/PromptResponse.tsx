import { useState } from 'react'
import { ErrorMessage } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { inputClass } from '@/components/ui/field-props'
import * as lessonRepo from '@/database/repositories/lessonRepository'
import { useAction } from '@/hooks/useAction'
import { countWords } from '@/lib/text'
import { cn } from '@/lib/utils'

interface PromptResponseProps {
  activityId: string
  label: string
  saved?: string
  rows?: number
  /** Show a live word count against a target range (writing practice). */
  wordRange?: { min: number; max: number }
}

/** Free-text answer saved on this device. There is no automated grading. */
export function PromptResponse({
  activityId,
  label,
  saved = '',
  rows = 6,
  wordRange,
}: PromptResponseProps) {
  const [text, setText] = useState(saved)
  const { error, run } = useAction()
  const [status, setStatus] = useState<'idle' | 'saved'>('idle')
  const dirty = text.trim() !== saved.trim()
  const id = `response-${activityId}`
  const words = countWords(text)
  const inRange = wordRange
    ? words >= wordRange.min && words <= wordRange.max
    : true

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setStatus('idle')
        }}
        aria-describedby={wordRange ? `${id}-count` : undefined}
        className={cn(inputClass, 'py-2 leading-relaxed')}
      />
      {wordRange && (
        <p id={`${id}-count`} className="text-sm text-muted-foreground">
          {words} words · target {wordRange.min}–{wordRange.max}
          {words > 0 &&
            !inRange &&
            (words < wordRange.min
              ? ' (below the range)'
              : ' (above the range)')}
        </p>
      )}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          disabled={!dirty}
          onClick={async () => {
            if (
              await run(() => lessonRepo.savePromptResponse(activityId, text))
            )
              setStatus('saved')
          }}
        >
          Save response
        </Button>
        <output className="text-sm text-muted-foreground">
          {status === 'saved'
            ? 'Saved on this device.'
            : dirty
              ? 'Unsaved changes.'
              : ''}
        </output>
      </div>
    </div>
  )
}
