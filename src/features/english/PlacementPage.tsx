import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { placementTest } from '@/content/english/placement'
import { Markdown } from '@/components/shared/Markdown'
import { PageHeader } from '@/components/shared/PageHeader'
import { ErrorMessage, LoadingState } from '@/components/shared/StateMessages'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import * as englishRepo from '@/database/repositories/englishRepository'
import type { EnglishAssessment } from '@/database/schema'
import { QuestionView } from '@/features/memory/QuestionView'
import { useAction } from '@/hooks/useAction'
import { useToday } from '@/hooks/useToday'
import { addDays, formatLocalDate } from '@/lib/date'
import { cn } from '@/lib/utils'
import {
  cefrStages,
  estimatePlacement,
  RETAKE_AFTER_DAYS,
} from '@/services/english/placement'
import { isAnswered, type QuizAnswers } from '@/services/quiz/scoring'
import { useEnglishState } from './hooks'

const sections = [
  {
    title: 'Grammar and vocabulary',
    filter: (skill: string) => skill === 'grammar' || skill === 'vocabulary',
  },
  { title: 'Practical English', filter: (skill: string) => skill === 'use' },
  { title: 'Reading', filter: (skill: string) => skill === 'reading' },
]

export function PlacementPage() {
  const today = useToday()
  const state = useEnglishState()
  const [answers, setAnswers] = useState<QuizAnswers | null>(null)
  const [result, setResult] = useState<EnglishAssessment | null>(null)
  const [retaking, setRetaking] = useState(false)
  const [confirmIncomplete, setConfirmIncomplete] = useState(false)
  const { error, run } = useAction()

  useEffect(() => {
    void englishRepo
      .getPlacementDraft()
      .then((draft) => setAnswers(draft ?? {}))
  }, [])

  if (!state || !answers) return <LoadingState />

  const latest = result ?? state.assessments[0]
  const retakeFrom = latest
    ? addDays(latest.localDate, RETAKE_AFTER_DAYS)
    : undefined
  const showResult = latest && !retaking
  const questions = placementTest.items.map((i) => i.question)
  const unanswered = questions.filter(
    (q) => !isAnswered(q, answers[q.id]),
  ).length

  function answer(id: string, value: QuizAnswers[string]) {
    const next = { ...answers, [id]: { value: value.value } }
    setAnswers(next)
    setConfirmIncomplete(false)
    void run(() => englishRepo.savePlacementDraft(next))
  }

  async function submit() {
    if (unanswered > 0 && !confirmIncomplete) return setConfirmIncomplete(true)
    const estimate = estimatePlacement(placementTest.items, answers!)
    let saved: EnglishAssessment | undefined
    if (
      await run(
        async () =>
          void (saved = await englishRepo.savePlacement(
            placementTest.id,
            answers!,
            estimate,
            today,
          )),
      )
    ) {
      setResult(saved!)
      setRetaking(false)
      setAnswers({})
      window.scrollTo({ top: 0 })
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link
        to="/english"
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          '-ml-3',
        )}
      >
        <ArrowLeft aria-hidden="true" /> English Lab
      </Link>
      <PageHeader
        title="English placement assessment"
        back={{ to: '/english', label: 'English Lab' }}
        description="An estimated starting point for practice, covering grammar, vocabulary, reading, and practical use. It is not an official CEFR certificate."
      />

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {showResult ? (
        <Card className="space-y-4" aria-live="polite">
          <p className="text-sm text-muted-foreground">
            Result from{' '}
            {formatLocalDate(latest.localDate, {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
          <h2 className="text-2xl">
            Estimated starting stage: {cefrStages[latest.estimatedLevel].title}
          </h2>
          {latest.belowA2 && (
            <p className="text-sm">
              Start at the beginning of A2 and build up; the A2 questions were
              the most challenging part this time.
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            A stage counts as reached when at least 60% of its questions are
            correct and every lower stage is also reached. Treat this as a
            provisional estimate: you can choose a different stage in the
            English Lab.
          </p>
          <table className="w-full text-sm">
            <caption className="sr-only">Correct answers by stage</caption>
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th scope="col" className="py-1 font-medium">
                  Stage
                </th>
                <th scope="col" className="py-1 font-medium">
                  Correct
                </th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(latest.byLevel).map(
                ([level, { correct, total }]) => (
                  <tr key={level} className="border-t border-border-subtle">
                    <th scope="row" className="py-1.5 text-left font-medium">
                      {level}
                    </th>
                    <td className="py-1.5 tabular-nums">
                      {correct} of {total}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
          {retakeFrom && retakeFrom > today ? (
            <p className="text-sm text-muted-foreground">
              Retaking is most useful after some practice. You can retake from{' '}
              {formatLocalDate(retakeFrom)}.
            </p>
          ) : (
            <Button variant="outline" onClick={() => setRetaking(true)}>
              Retake the assessment
            </Button>
          )}
        </Card>
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {questions.length - unanswered} of {questions.length} answered.
            Answers are saved as you go. Answer without a dictionary; it is fine
            to leave questions you do not know.
          </p>
          {sections.map((section) => {
            const items = placementTest.items.filter((i) =>
              section.filter(i.skill),
            )
            return (
              <section
                key={section.title}
                aria-labelledby={`placement-${section.title}`}
                className="space-y-4"
              >
                <h2 id={`placement-${section.title}`} className="text-2xl">
                  {section.title}
                </h2>
                {section.title === 'Reading' && (
                  <Card className="space-y-3">
                    <h3 className="text-lg">{placementTest.passage.title}</h3>
                    <Markdown source={placementTest.passage.text} />
                  </Card>
                )}
                <ol className="space-y-3">
                  {items.map((item) => (
                    <li key={item.question.id}>
                      <Card>
                        <QuestionView
                          question={item.question}
                          number={placementTest.items.indexOf(item) + 1}
                          answer={answers[item.question.id]}
                          onChange={(value) => answer(item.question.id, value)}
                          hideUnsure
                        />
                      </Card>
                    </li>
                  ))}
                </ol>
              </section>
            )
          })}
          {confirmIncomplete && (
            <p role="alert" className="text-sm">
              {unanswered} {unanswered === 1 ? 'question is' : 'questions are'}{' '}
              unanswered and will count as incorrect.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button onClick={submit}>
              {confirmIncomplete ? 'Submit anyway' : 'See my estimated stage'}
            </Button>
            {retaking && (
              <Button variant="ghost" onClick={() => setRetaking(false)}>
                Cancel retake
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
