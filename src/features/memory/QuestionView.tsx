import { Check, CircleAlert, X } from 'lucide-react'
import type { QuizQuestion } from '@/content/types'
import { Markdown } from '@/components/shared/Markdown'
import { cn } from '@/lib/utils'
import { isAnswered, isCorrect, type QuizAnswer } from '@/services/quiz/scoring'

interface QuestionViewProps {
  question: QuizQuestion
  number: number
  answer: QuizAnswer | undefined
  onChange?: (answer: QuizAnswer) => void
  /** After submission: inputs lock, and correctness, feedback, and explanations appear. */
  reviewed?: boolean
  /** Hide the "not sure" toggle where answers are not scheduled (placement). */
  hideUnsure?: boolean
}

const optionClass =
  'flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-border px-4 py-2.5 text-sm has-focus-visible:outline-2 has-focus-visible:outline-ring has-disabled:cursor-default'

export function QuestionView({
  question,
  number,
  answer,
  onChange,
  reviewed = false,
  hideUnsure = false,
}: QuestionViewProps) {
  const name = `q-${question.id}`
  const correct = reviewed && isCorrect(question, answer)
  const answered = isAnswered(question, answer)
  const set = (value: QuizAnswer['value']) => onChange?.({ ...answer, value })

  const options =
    question.type === 'true-false'
      ? [
          { id: 'true', text: 'True', feedback: '' },
          { id: 'false', text: 'False', feedback: '' },
        ]
      : question.options

  const isSelected = (optionId: string) => {
    const value = answer?.value
    if (question.type === 'true-false') return value === (optionId === 'true')
    if (question.type === 'multi-select')
      return Array.isArray(value) && value.includes(optionId)
    return value === optionId
  }
  const isCorrectOption = (optionId: string) => {
    if (question.type === 'true-false')
      return question.correctValue === (optionId === 'true')
    if (question.type === 'multi-select')
      return question.correctOptionIds.includes(optionId)
    return question.correctOptionId === optionId
  }

  function toggle(optionId: string) {
    if (question.type === 'true-false') return set(optionId === 'true')
    if (question.type === 'single-select') return set(optionId)
    const current = Array.isArray(answer?.value) ? answer.value : []
    set(
      current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId],
    )
  }

  return (
    <fieldset className="space-y-3" disabled={reviewed}>
      <legend className="w-full">
        <span className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Question {number}
          {question.type === 'multi-select' && (
            <span className="normal-case">· Select all that apply</span>
          )}
          {question.type === 'true-false' && (
            <span className="normal-case">· True or false</span>
          )}
        </span>
      </legend>
      <div className="font-medium">
        <Markdown
          source={
            question.type === 'true-false'
              ? question.statement
              : question.prompt
          }
        />
      </div>

      {reviewed && (
        <p
          className={cn(
            'inline-flex items-center gap-1.5 text-sm font-semibold',
            correct ? 'text-foreground' : 'text-destructive',
          )}
        >
          {correct ? (
            <Check className="size-4 text-sage" aria-hidden="true" />
          ) : answered ? (
            <X className="size-4" aria-hidden="true" />
          ) : (
            <CircleAlert className="size-4" aria-hidden="true" />
          )}
          {correct ? 'Correct' : answered ? 'Incorrect' : 'Not answered'}
        </p>
      )}

      <div className="space-y-2">
        {options.map((option) => {
          const selected = isSelected(option.id)
          const right = reviewed && isCorrectOption(option.id)
          return (
            <label
              key={option.id}
              className={cn(
                optionClass,
                !reviewed &&
                  'has-checked:border-primary has-checked:bg-secondary',
                reviewed && right && 'border-sage bg-sage/10',
                reviewed &&
                  selected &&
                  !right &&
                  'border-destructive/60 bg-destructive/5',
              )}
            >
              <input
                type={question.type === 'multi-select' ? 'checkbox' : 'radio'}
                name={name}
                checked={selected}
                onChange={() => toggle(option.id)}
                className="mt-0.5 size-4 shrink-0 accent-primary"
              />
              <span className="flex-1 space-y-1">
                <span className="block">{option.text}</span>
                {reviewed && (selected || right) && (
                  <span className="block text-xs">
                    <span className="font-semibold">
                      {[selected && 'Your answer', right && 'Correct answer']
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                    {option.feedback && (
                      <span className="text-muted-foreground">
                        {' '}
                        — {option.feedback}
                      </span>
                    )}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </div>

      {!reviewed && !hideUnsure && onChange && (
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={Boolean(answer?.unsure)}
            onChange={(e) => onChange({ ...answer, unsure: e.target.checked })}
          />
          I’m not sure (this question will come back sooner)
        </label>
      )}

      {reviewed && (
        <p className="rounded-lg bg-muted px-4 py-3 text-sm">
          <span className="font-semibold">Explanation: </span>
          {question.explanation}
        </p>
      )}
    </fieldset>
  )
}
