import { useState } from 'react'
import { ErrorMessage } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { inputClass } from '@/components/ui/field-props'
import * as lessonRepo from '@/database/repositories/lessonRepository'
import { useAction } from '@/hooks/useAction'
import { cn } from '@/lib/utils'

interface PromptResponseProps {
  activityId: string
  label: string
  saved?: string
}

/** Free-text answer saved on this device. There is no automated grading. */
export function PromptResponse({
  activityId,
  label,
  saved = '',
}: PromptResponseProps) {
  const [text, setText] = useState(saved)
  const { error, run } = useAction()
  const [status, setStatus] = useState<'idle' | 'saved'>('idle')
  const dirty = text.trim() !== saved.trim()
  const id = `response-${activityId}`

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <textarea
        id={id}
        rows={6}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setStatus('idle')
        }}
        className={cn(inputClass, 'py-2 leading-relaxed')}
      />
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
