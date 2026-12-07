import { useEffect, useState, type ReactNode } from 'react'
import { getQuestion } from '@/content'
import type { QuizQuestion } from '@/content/types'
import { ErrorMessage, LoadingState } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import * as quizRepo from '@/database/repositories/quizRepository'
import type { QuizKind } from '@/database/schema'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { nowIso } from '@/lib/id'
import {
  isAnswered,
  scoreQuiz,
  type QuizAnswer,
  type QuizScore,
} from '@/services/quiz/scoring'
import { QuestionView } from './QuestionView'
import { QuizResult } from './QuizResult'

interface QuizRunnerProps {
  quizId: string
  kind: QuizKind
  lessonId?: string
  buildQuestionIds: () => Promise<string[]>
  /** Daily drafts expire at local midnight; lesson drafts persist until submitted. */
  expiresDaily?: boolean
  empty: ReactNode
}

type State =
  | { status: 'loading' }
  | { status: 'empty' }
  | { status: 'active'; draft: quizRepo.QuizDraft }
  | { status: 'submitted'; draft: quizRepo.QuizDraft; result: QuizScore }

const resolve = (ids: string[]) =>
  ids.map(getQuestion).filter((q): q is QuizQuestion => q !== undefined)

export function QuizRunner({
  quizId,
  kind,
  lessonId,
  buildQuestionIds,
  expiresDaily = false,
  empty,
}: QuizRunnerProps) {
  const today = useToday()
  const [state, setState] = useState<State>({ status: 'loading' })
  const [confirmIncomplete, setConfirmIncomplete] = useState(false)
  const { error, run } = useAction()

  async function startNew() {
    const questionIds = await buildQuestionIds()
    if (questionIds.length === 0) return setState({ status: 'empty' })
    const draft: quizRepo.QuizDraft = {
      quizId,
      questionIds,
      answers: {},
      startedAt: nowIso(),
      localDate: today,
    }
    await quizRepo.saveDraft(draft)
    setState({ status: 'active', draft })
  }

  // Resume an unfinished draft (answers survive refresh), otherwise start fresh.
  useEffect(() => {
    let active = true
    void run(async () => {
      const draft = await quizRepo.getDraft(quizId)
      if (!active) return
      const usable =
        draft &&
        resolve(draft.questionIds).length > 0 &&
        (!expiresDaily || draft.localDate === today)
      if (usable) setState({ status: 'active', draft })
      else await startNew()
    })
    return () => {
      active = false
    }
    // Re-run only when the quiz identity or day changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId, today])

  if (error) return <ErrorMessage>{error}</ErrorMessage>
  if (state.status === 'loading') return <LoadingState />
  if (state.status === 'empty') return <>{empty}</>

  const { draft } = state
  const questions = resolve(draft.questionIds)
  const unanswered = questions.filter(
    (q) => !isAnswered(q, draft.answers[q.id]),
  ).length
  const submitted = state.status === 'submitted'

  function answer(questionId: string, value: QuizAnswer) {
    if (state.status !== 'active') return
    const next = {
      ...draft,
      answers: { ...draft.answers, [questionId]: value },
    }
    setState({ status: 'active', draft: next })
    setConfirmIncomplete(false)
    void run(() => quizRepo.saveDraft(next))
  }

  async function submit() {
    if (unanswered > 0 && !confirmIncomplete) return setConfirmIncomplete(true)
    const result = scoreQuiz(questions, draft.answers)
    const ok = await run(() =>
      quizRepo.submitAttempt({ draft, kind, lessonId, result, today }),
    )
    if (ok) {
      setState({ status: 'submitted', draft, result })
      window.scrollTo({ top: 0 })
    }
  }

  return (
    <div className="space-y-6">
      {submitted && <QuizResult result={state.result} />}
      {!submitted && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {questions.length - unanswered} of {questions.length} answered. Your
          answers are saved as you go.
        </p>
      )}
      <ol className="space-y-4">
        {questions.map((question, index) => (
          <li key={question.id}>
            <Card>
              <QuestionView
                question={question}
                number={index + 1}
                answer={draft.answers[question.id]}
                onChange={
                  submitted ? undefined : (value) => answer(question.id, value)
                }
                reviewed={submitted}
              />
            </Card>
          </li>
        ))}
      </ol>
      {!submitted ? (
        <div className="space-y-3">
          {confirmIncomplete && (
            <p role="alert" className="text-sm">
              {unanswered} {unanswered === 1 ? 'question is' : 'questions are'}{' '}
              unanswered and will count as incorrect. Select “Submit anyway” to
              continue, or answer them first.
            </p>
          )}
          <Button onClick={submit}>
            {confirmIncomplete ? 'Submit anyway' : 'Submit answers'}
          </Button>
        </div>
      ) : (
        <Button variant="outline" onClick={() => run(startNew)}>
          Start a new set
        </Button>
      )}
    </div>
  )
}
